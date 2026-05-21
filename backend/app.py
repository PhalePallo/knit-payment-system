from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask
from flask_cors import CORS
from flask_migrate import Migrate

from config import load_config
from error_handler import register_error_handlers
from models import db, School, Student, Payment
from routes.payments import payments_bp
from routes.schools import schools_bp
from routes.students import students_bp
from routes.dashboard import dashboard_bp

logger = logging.getLogger(__name__)


def create_app(config_override: dict | None = None) -> Flask:
    app = Flask(__name__)

    cfg = load_config()
    app.config["DEBUG"] = cfg.debug
    app.config["SECRET_KEY"] = cfg.secret_key
    app.config["SQLALCHEMY_DATABASE_URI"] = cfg.sqlalchemy_database_uri
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = cfg.sqlalchemy_track_modifications

    if config_override:
        app.config.update(config_override)

    CORS(app, origins=cfg.cors_origins.split(","), supports_credentials=True)

    db.init_app(app)
    Migrate(app, db)

    register_error_handlers(app)

    app.register_blueprint(payments_bp)
    app.register_blueprint(schools_bp)
    app.register_blueprint(students_bp)
    app.register_blueprint(dashboard_bp)

    with app.app_context():
        db.create_all()

    return app


def seed_data(app: Flask) -> None:
    with app.app_context():
        if db.session.query(School).first():
            logger.info("Data already exists, skipping seeding.")
            return

        s1 = School(
            name="Greenwood High",
            bank_account="111111",
            school_type="public",
            gender="boys",
            boarding="day",
            phase="secondary",
            province="Gauteng",
            email="info@greenwood.edu.za",
            phone="011-555-0101",
            address="123 School Rd, Sandton",
            postal_code="2196",
            principal_name="Dr. T. Mokoena",
        )
        s2 = School(
            name="Sunrise Academy",
            bank_account="222222",
            school_type="private",
            gender="co_ed",
            boarding="boarding",
            phase="combined",
            province="Western Cape",
            email="admin@sunriseacademy.co.za",
            phone="021-555-0202",
            address="45 College Ave, Cape Town",
            postal_code="8001",
            principal_name="Mrs. S. Davids",
        )
        s3 = School(
            name="Lakeside International",
            bank_account="333333",
            school_type="independent",
            gender="girls",
            boarding="both",
            phase="primary",
            province="KwaZulu-Natal",
            email="contact@lakesideint.co.za",
            phone="031-555-0303",
            address="88 Lake Blvd, Durban",
            postal_code="4001",
            principal_name="Ms. L. Naidoo",
        )
        db.session.add_all([s1, s2, s3])
        db.session.commit()

        st1 = Student(
            name="Alice Johnson", school_id=s1.id, gender="female",
            grade="12", date_of_birth=datetime(2006, 3, 15, tzinfo=timezone.utc),
        )
        st2 = Student(
            name="Bob Smith", school_id=s2.id, gender="male",
            grade="10", date_of_birth=datetime(2008, 7, 22, tzinfo=timezone.utc),
        )
        st3 = Student(
            name="Charlie Brown", school_id=s1.id, gender="male",
            grade="11", date_of_birth=datetime(2007, 11, 2, tzinfo=timezone.utc),
        )
        st4 = Student(
            name="Diana Ross", school_id=s3.id, gender="female",
            grade="7", date_of_birth=datetime(2011, 1, 30, tzinfo=timezone.utc),
        )
        st5 = Student(
            name="Edward Kim", school_id=s2.id, gender="male",
            grade="9", date_of_birth=datetime(2009, 9, 12, tzinfo=timezone.utc),
        )
        st6 = Student(
            name="Fiona Chen", school_id=s3.id, gender="female",
            grade="5", date_of_birth=datetime(2013, 5, 8, tzinfo=timezone.utc),
        )
        db.session.add_all([st1, st2, st3, st4, st5, st6])
        db.session.commit()

        payments_data = [
            (st1, 500.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st1, 250.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st2, 1000.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st3, 750.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st4, 1200.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st5, 300.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st6, 850.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st2, 600.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st4, 400.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
            (st6, 1100.00, f"INV-{uuid.uuid4().hex[:8].upper()}"),
        ]

        for student, amount, ref in payments_data:
            knit_fee = round(amount * 0.02, 2)
            school_amount = round(amount * 0.98, 2)
            payment = Payment(
                student_id=student.id,
                school_id=student.school_id,
                amount=amount,
                knit_fee=knit_fee,
                school_amount=school_amount,
                reference=ref,
                status="SUCCESS",
            )
            db.session.add(payment)

        db.session.commit()
        logger.info(
            "Seeded %d schools, %d students, %d payments!", 3, 6, 10
        )


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )
    app = create_app()
    seed_data(app)
    app.run(debug=app.config["DEBUG"])
