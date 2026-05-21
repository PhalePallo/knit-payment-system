from __future__ import annotations

import uuid
from dataclasses import dataclass
from decimal import Decimal
from typing import Optional

from flask import request
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import joinedload

from exceptions import ConflictError, NotFoundError
from models import Payment, School, Student, db

KNIT_FEE_RATE = Decimal("0.02")


@dataclass
class PaymentResult:
    id: int
    amount: float
    knit_fee: float
    school_amount: float
    status: str
    reference: str
    message: Optional[str] = None


def _compute_fees(amount: float) -> tuple[float, float]:
    amount_dec = Decimal(str(amount))
    knit_fee = float(amount_dec * KNIT_FEE_RATE)
    school_amount = float(amount_dec - Decimal(str(knit_fee)))
    return round(knit_fee, 2), round(school_amount, 2)


def generate_reference() -> str:
    return f"KNT-{uuid.uuid4().hex[:12].upper()}"


def _enrich_payment(p: Payment) -> dict:
    d = p.to_dict()
    d["student_name"] = p.student.name if p.student else None
    d["school_name"] = p.school.name if p.school else None
    return d


def create_payment(
    student_id: int,
    amount: float,
    reference: str,
) -> PaymentResult:
    student = db.session.get(Student, student_id)
    if not student:
        raise NotFoundError(f"Student with id {student_id} not found")

    existing = db.session.query(Payment).filter_by(reference=reference).first()
    if existing:
        return PaymentResult(
            id=existing.id,
            amount=existing.amount,
            knit_fee=existing.knit_fee,
            school_amount=existing.school_amount,
            status=existing.status,
            reference=existing.reference,
            message="Payment already exists",
        )

    knit_fee, school_amount = _compute_fees(amount)

    payment = Payment(
        student_id=student.id,
        school_id=student.school_id,
        amount=amount,
        knit_fee=knit_fee,
        school_amount=school_amount,
        reference=reference,
        status="SUCCESS",
    )

    db.session.add(payment)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise ConflictError("Duplicate reference detected")

    return PaymentResult(
        id=payment.id,
        amount=payment.amount,
        knit_fee=payment.knit_fee,
        school_amount=payment.school_amount,
        status=payment.status,
        reference=payment.reference,
    )


def list_payments(
    page: int = 1,
    per_page: int = 20,
    search: str = "",
    sort_by: str = "created_at",
    sort_dir: str = "desc",
) -> dict:
    query = db.session.query(Payment).options(
        joinedload(Payment.student), joinedload(Payment.school)
    )

    if search:
        like = f"%{search}%"
        query = query.join(Student).filter(
            db.or_(
                Payment.reference.ilike(like),
                Student.name.ilike(like),
                Payment.amount.cast(db.String).ilike(like),
            )
        )

    sort_col = getattr(Payment, sort_by, Payment.created_at)
    if sort_dir == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    total = query.count()
    pages = max(1, (total + per_page - 1) // per_page)
    payments = query.offset((page - 1) * per_page).limit(per_page).all()

    return {
        "payments": [_enrich_payment(p) for p in payments],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": pages,
    }


def get_student_payments(student_id: int) -> list[dict]:
    student = db.session.get(Student, student_id)
    if not student:
        raise NotFoundError(f"Student with id {student_id} not found")

    payments = (
        db.session.query(Payment)
        .options(joinedload(Payment.school))
        .filter_by(student_id=student_id)
        .order_by(Payment.created_at.desc())
        .all()
    )
    return [_enrich_payment(p) for p in payments]


def get_school_revenue(school_id: int) -> dict:
    school = db.session.get(School, school_id)
    if not school:
        raise NotFoundError(f"School with id {school_id} not found")

    payments = db.session.query(Payment).filter_by(school_id=school_id).all()
    total_collected = sum(p.amount for p in payments)
    total_knit_fees = sum(p.knit_fee for p in payments)
    total_paid_to_school = sum(p.school_amount for p in payments)

    return {
        "school": school.name,
        "total_collected": round(total_collected, 2),
        "total_knit_fees": round(total_knit_fees, 2),
        "total_paid_to_school": round(total_paid_to_school, 2),
        "payment_count": len(payments),
    }


def get_dashboard_stats() -> dict:
    total_schools = db.session.query(func.count(School.id)).scalar() or 0
    total_students = db.session.query(func.count(Student.id)).scalar() or 0
    total_payments = db.session.query(func.count(Payment.id)).scalar() or 0

    revenue_row = db.session.query(
        func.coalesce(func.sum(Payment.amount), 0),
        func.coalesce(func.sum(Payment.knit_fee), 0),
        func.coalesce(func.sum(Payment.school_amount), 0),
    ).first()

    total_revenue = round(float(revenue_row[0]), 2) if revenue_row else 0.0
    total_knit_fees = round(float(revenue_row[1]), 2) if revenue_row else 0.0
    total_paid_to_schools = round(float(revenue_row[2]), 2) if revenue_row else 0.0

    recent = (
        db.session.query(Payment)
        .options(joinedload(Payment.student), joinedload(Payment.school))
        .order_by(Payment.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "total_schools": total_schools,
        "total_students": total_students,
        "total_payments": total_payments,
        "total_revenue": total_revenue,
        "total_knit_fees": total_knit_fees,
        "total_paid_to_schools": total_paid_to_schools,
        "recent_payments": [_enrich_payment(p) for p in recent],
    }
