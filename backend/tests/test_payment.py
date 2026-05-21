from __future__ import annotations

from models import Payment


class TestCreatePayment:
    def test_successful_payment(self, client, student):
        response = client.post("/payments", json={
            "student_id": student.id,
            "amount": 1000,
            "reference": "INV-TEST-1",
        })
        assert response.status_code == 201
        data = response.get_json()
        assert data["knit_fee"] == 20.0
        assert data["school_amount"] == 980.0
        assert data["status"] == "SUCCESS"

    def test_idempotent_reference(self, client, student):
        payload = {
            "student_id": student.id,
            "amount": 500,
            "reference": "DUP-REF",
        }
        r1 = client.post("/payments", json=payload)
        assert r1.status_code == 201

        r2 = client.post("/payments", json=payload)
        assert r2.status_code == 200
        assert r2.get_json()["message"] == "Payment already exists"

    def test_missing_student_id(self, client):
        response = client.post("/payments", json={"amount": 100, "reference": "NO-ID"})
        assert response.status_code == 400
        assert "student_id" in str(response.get_json()["details"])

    def test_missing_reference(self, client, student):
        response = client.post("/payments", json={"student_id": student.id, "amount": 100})
        assert response.status_code == 400
        assert "reference" in str(response.get_json()["details"])

    def test_invalid_amount_zero(self, client, student):
        response = client.post("/payments", json={
            "student_id": student.id,
            "amount": 0,
            "reference": "ZERO-AMT",
        })
        assert response.status_code == 400

    def test_student_not_found(self, client):
        response = client.post("/payments", json={
            "student_id": 9999,
            "amount": 100,
            "reference": "NO-STUDENT",
        })
        assert response.status_code == 404

    def test_small_amount(self, client, student):
        response = client.post("/payments", json={
            "student_id": student.id,
            "amount": 0.01,
            "reference": "SMALL-AMT",
        })
        assert response.status_code == 201
        data = response.get_json()
        assert data["knit_fee"] == 0.0
        assert data["school_amount"] == 0.01


class TestListStudentPayments:
    def test_empty_list(self, client, student):
        response = client.get(f"/students/{student.id}/payments")
        assert response.status_code == 200
        assert response.get_json() == []

    def test_with_payments(self, client, student):
        client.post("/payments", json={
            "student_id": student.id,
            "amount": 200,
            "reference": "STU-PMT-1",
        })
        response = client.get(f"/students/{student.id}/payments")
        data = response.get_json()
        assert len(data) == 1
        assert data[0]["reference"] == "STU-PMT-1"

    def test_student_not_found(self, client):
        response = client.get("/students/9999/payments")
        assert response.status_code == 404


class TestSchoolRevenue:
    def test_zero_revenue(self, client, school):
        response = client.get(f"/schools/{school.id}/revenue")
        assert response.status_code == 200
        data = response.get_json()
        assert data["total_collected"] == 0.0

    def test_with_revenue(self, client, school, student):
        client.post("/payments", json={
            "student_id": student.id,
            "amount": 1000,
            "reference": "SCH-REV-1",
        })
        response = client.get(f"/schools/{school.id}/revenue")
        data = response.get_json()
        assert data["school"] == school.name
        assert data["total_collected"] == 1000.0
        assert data["total_knit_fees"] == 20.0
        assert data["total_paid_to_school"] == 980.0

    def test_school_not_found(self, client):
        response = client.get("/schools/9999/revenue")
        assert response.status_code == 404


class TestListSchools:
    def test_list_schools(self, client, school):
        response = client.get("/schools")
        assert response.status_code == 200
        data = response.get_json()
        assert len(data) >= 1
        assert data[0]["name"] == school.name


class TestCreateStudent:
    def test_create_student_basic(self, client, school):
        response = client.post("/students", json={
            "name": "New Student",
            "school_id": school.id,
        })
        assert response.status_code == 201
        data = response.get_json()
        assert data["name"] == "New Student"
        assert data["gender"] == "other"
        assert data["grade"] is None

    def test_create_student_with_fields(self, client, school):
        response = client.post("/students", json={
            "name": "Full Student",
            "school_id": school.id,
            "gender": "female",
            "grade": "12",
            "date_of_birth": "2006-03-15",
        })
        assert response.status_code == 201
        data = response.get_json()
        assert data["name"] == "Full Student"
        assert data["gender"] == "female"
        assert data["grade"] == "12"
        assert data["date_of_birth"] is not None

    def test_create_student_invalid_gender(self, client, school):
        response = client.post("/students", json={
            "name": "Bad Gender",
            "school_id": school.id,
            "gender": "alien",
        })
        assert response.status_code == 400

    def test_create_student_invalid_dob_format(self, client, school):
        response = client.post("/students", json={
            "name": "Bad DOB",
            "school_id": school.id,
            "date_of_birth": "not-a-date",
        })
        assert response.status_code == 400


class TestListStudents:
    def test_list_students(self, client, student):
        response = client.get("/students")
        assert response.status_code == 200
        data = response.get_json()
        assert len(data) == 1
        assert data[0]["name"] == student.name
        assert "gender" in data[0]
