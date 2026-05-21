from __future__ import annotations

from models import School, Student


class TestSchoolModel:
    def test_create_school(self, db):
        s = School(name="Test", bank_account="99999")
        db.session.add(s)
        db.session.commit()
        assert s.id is not None
        assert s.name == "Test"

    def test_to_dict(self, db):
        s = School(name="Acme", bank_account="111")
        db.session.add(s)
        db.session.commit()
        d = s.to_dict()
        assert d["id"] == s.id
        assert d["name"] == "Acme"


class TestStudentModel:
    def test_create_student_defaults(self, db, school):
        s = Student(name="Jane", school_id=school.id)
        db.session.add(s)
        db.session.commit()
        assert s.id is not None
        assert s.gender == "other"
        assert s.grade is None
        assert s.date_of_birth is None

    def test_create_student_with_fields(self, db, school):
        from datetime import datetime, timezone
        dob = datetime(2007, 5, 15, tzinfo=timezone.utc)
        s = Student(name="John", school_id=school.id, gender="male", grade="11", date_of_birth=dob)
        db.session.add(s)
        db.session.commit()
        assert s.gender == "male"
        assert s.grade == "11"
        assert s.date_of_birth is not None
        assert s.date_of_birth.day == 15
        assert s.date_of_birth.month == 5
        assert s.date_of_birth.year == 2007

    def test_to_dict(self, db, school):
        s = Student(name="Jane", school_id=school.id)
        db.session.add(s)
        db.session.commit()
        d = s.to_dict()
        assert d["name"] == "Jane"
        assert d["school_id"] == school.id
        assert "gender" in d
        assert "grade" in d
        assert "date_of_birth" in d
