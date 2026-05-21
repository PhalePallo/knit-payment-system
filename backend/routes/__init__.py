from flask import Blueprint

from routes.payments import payments_bp
from routes.schools import schools_bp
from routes.students import students_bp


def register_routes(bp: Blueprint) -> None:
    bp.register_blueprint(payments_bp)
    bp.register_blueprint(schools_bp)
    bp.register_blueprint(students_bp)
