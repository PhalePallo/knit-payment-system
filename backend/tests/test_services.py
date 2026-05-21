from __future__ import annotations

import pytest

from exceptions import NotFoundError, ConflictError
from services.payment_service import create_payment, get_student_payments, get_school_revenue


class TestCreatePaymentService:
    def test_creates_payment(self, db, student):
        result = create_payment(student.id, 1000, "SVC-REF-1")
        assert result.amount == 1000
        assert result.knit_fee == 20.0
        assert result.school_amount == 980.0

    def test_idempotent(self, db, student):
        create_payment(student.id, 500, "SVC-DUP")
        result = create_payment(student.id, 500, "SVC-DUP")
        assert result.message == "Payment already exists"

    def test_student_not_found(self, db):
        with pytest.raises(NotFoundError):
            create_payment(9999, 100, "NO-STU")


class TestGetStudentPayments:
    def test_returns_payments(self, db, student):
        create_payment(student.id, 100, "SVC-LIST-1")
        payments = get_student_payments(student.id)
        assert len(payments) == 1

    def test_student_not_found(self, db):
        with pytest.raises(NotFoundError):
            get_student_payments(9999)


class TestGetSchoolRevenue:
    def test_returns_revenue(self, db, school, student):
        create_payment(student.id, 1000, "SVC-REV-1")
        revenue = get_school_revenue(school.id)
        assert revenue["total_collected"] == 1000.0

    def test_school_not_found(self, db):
        with pytest.raises(NotFoundError):
            get_school_revenue(9999)
