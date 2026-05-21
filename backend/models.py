from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING, List, Optional

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

if TYPE_CHECKING:
    pass

db = SQLAlchemy()


class School(db.Model):
    __tablename__ = "school"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    bank_account: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    emis_number: Mapped[Optional[str]] = mapped_column(String(20), nullable=True, unique=True)
    registration_number: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    school_type: Mapped[str] = mapped_column(
        String(20), nullable=False, default="public"
    )
    gender: Mapped[str] = mapped_column(
        String(10), nullable=False, default="co_ed"
    )
    boarding: Mapped[str] = mapped_column(
        String(10), nullable=False, default="day"
    )
    phase: Mapped[str] = mapped_column(
        String(20), nullable=False, default="combined"
    )
    province: Mapped[str] = mapped_column(
        String(30), nullable=False, default="Gauteng"
    )

    email: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    postal_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    principal_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    students: Mapped[List["Student"]] = relationship("Student", back_populates="school")
    payments: Mapped[List["Payment"]] = relationship("Payment", back_populates="school")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "bank_account": self.bank_account,
            "emis_number": self.emis_number,
            "registration_number": self.registration_number,
            "school_type": self.school_type,
            "gender": self.gender,
            "boarding": self.boarding,
            "phase": self.phase,
            "province": self.province,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "postal_code": self.postal_code,
            "principal_name": self.principal_name,
        }


class Student(db.Model):
    __tablename__ = "student"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    school_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school.id"), nullable=False
    )
    gender: Mapped[str] = mapped_column(
        String(20), nullable=False, default="other"
    )
    grade: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    date_of_birth: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    school: Mapped["School"] = relationship("School", back_populates="students")
    payments: Mapped[List["Payment"]] = relationship("Payment", back_populates="student")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "school_id": self.school_id,
            "gender": self.gender,
            "grade": self.grade,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else None,
        }


class Payment(db.Model):
    __tablename__ = "payment"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("student.id"), nullable=False
    )
    school_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school.id"), nullable=False
    )
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    knit_fee: Mapped[float] = mapped_column(Float, nullable=False)
    school_amount: Mapped[float] = mapped_column(Float, nullable=False)
    reference: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="SUCCESS")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    student: Mapped["Student"] = relationship("Student", back_populates="payments")
    school: Mapped["School"] = relationship("School", back_populates="payments")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_id": self.student_id,
            "school_id": self.school_id,
            "amount": self.amount,
            "knit_fee": self.knit_fee,
            "school_amount": self.school_amount,
            "reference": self.reference,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
