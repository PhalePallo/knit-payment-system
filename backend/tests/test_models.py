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
    def test_create_student(self, db, school):
        s = Student(name="Jane", school_id=school.id)
        db.session.add(s)
        db.session.commit()
        assert s.id is not None

    def test_to_dict(self, db, school):
        s = Student(name="Jane", school_id=school.id)
        db.session.add(s)
        db.session.commit()
        d = s.to_dict()
        assert d["name"] == "Jane"
        assert d["school_id"] == school.id
