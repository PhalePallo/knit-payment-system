from __future__ import annotations

import pytest
from app import create_app, db as _db
from models import School, Student


@pytest.fixture(autouse=True)
def _clear_db(db):
    _db.drop_all()
    _db.create_all()


@pytest.fixture
def app():
    app = create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
    })
    with app.app_context():
        _db.create_all()
    yield app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def db(app):
    with app.app_context():
        yield _db


@pytest.fixture
def school(db):
    s = School(name="Test School", bank_account="12345")
    db.session.add(s)
    db.session.commit()
    return s


@pytest.fixture
def student(db, school):
    s = Student(name="John Doe", school_id=school.id, gender="male", grade="11")
    db.session.add(s)
    db.session.commit()
    return s
