from __future__ import annotations

import logging
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from marshmallow import ValidationError
from sqlalchemy import func

from exceptions import AppError
from models import Payment, School, Student, db
from schemas import StudentResponseSchema, CreateStudentSchema, PaymentResponseSchema
from services.payment_service import get_student_payments

logger = logging.getLogger(__name__)

students_bp = Blueprint("students", __name__, url_prefix="/students")
student_response_schema = StudentResponseSchema(many=True)
create_student_schema = CreateStudentSchema()


def _enrich_student(s: Student) -> dict:
    d = s.to_dict()
    d["school_name"] = s.school.name if s.school else None
    d["school_type"] = s.school.school_type if s.school else None
    d["school_province"] = s.school.province if s.school else None
    d["payment_count"] = len(s.payments)
    d["total_paid"] = round(sum(p.amount for p in s.payments), 2)

    last_payment = (
        db.session.query(Payment)
        .filter_by(student_id=s.id)
        .order_by(Payment.created_at.desc())
        .first()
    )
    d["last_payment_date"] = (
        last_payment.created_at.isoformat() if last_payment else None
    )
    d["last_payment_amount"] = last_payment.amount if last_payment else None
    d["last_payment_school"] = (
        last_payment.school.name if last_payment and last_payment.school else None
    )
    return d


@students_bp.route("", methods=["GET"])
def handle_list_students():
    students = db.session.query(Student).order_by(Student.name).all()
    result = [_enrich_student(s) for s in students]
    return jsonify(student_response_schema.dump(result))


@students_bp.route("/<int:student_id>", methods=["GET"])
def handle_get_student(student_id: int):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    d = _enrich_student(student)

    payments = (
        db.session.query(Payment)
        .filter_by(student_id=student_id)
        .order_by(Payment.created_at.desc())
        .all()
    )

    payment_list = []
    for p in payments:
        pd = p.to_dict()
        pd["school_name"] = p.school.name if p.school else None
        payment_list.append(pd)

    d["payments"] = payment_list
    return jsonify(StudentResponseSchema().dump(d))


@students_bp.route("", methods=["POST"])
def handle_create_student():
    try:
        data = create_student_schema.load(request.get_json(force=True) or {})
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    school = db.session.get(School, data["school_id"])
    if not school:
        return jsonify({"error": "School not found"}), 404

    dob = None
    if data.get("date_of_birth"):
        try:
            dob = datetime.strptime(data["date_of_birth"], "%Y-%m-%d").replace(tzinfo=timezone.utc)
        except ValueError:
            return jsonify({"error": "Invalid date_of_birth format, expected YYYY-MM-DD"}), 400

    student = Student(
        name=data["name"],
        school_id=data["school_id"],
        gender=data.get("gender", "other"),
        grade=data.get("grade"),
        date_of_birth=dob,
    )
    db.session.add(student)
    db.session.commit()
    logger.info("Student created: %s at %s", student.name, school.name)

    d = _enrich_student(student)
    return jsonify(StudentResponseSchema().dump(d)), 201


@students_bp.route("/<int:student_id>", methods=["DELETE"])
def handle_delete_student(student_id: int):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()
    logger.info("Student deleted: %s", student.name)
    return jsonify({"message": "Student deleted"}), 200


@students_bp.route("/<int:student_id>/payments", methods=["GET"])
def handle_student_payments(student_id: int):
    try:
        payments = get_student_payments(student_id)
        return jsonify(payments)
    except AppError as err:
        logger.warning("Student payments fetch failed: %s", err.message)
        return jsonify({"error": err.message}), err.status_code
