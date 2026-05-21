from __future__ import annotations

import logging

from flask import Blueprint, jsonify, request
from marshmallow import ValidationError

from exceptions import AppError
from models import School, db
from schemas import (
    SchoolRevenueSchema,
    SchoolResponseSchema,
    CreateSchoolSchema,
)
from services.payment_service import get_school_revenue

logger = logging.getLogger(__name__)

schools_bp = Blueprint("schools", __name__, url_prefix="/schools")
school_response_schema = SchoolResponseSchema(many=True)
school_revenue_schema = SchoolRevenueSchema()
create_school_schema = CreateSchoolSchema()


@schools_bp.route("", methods=["GET"])
def handle_list_schools():
    schools = db.session.query(School).order_by(School.name).all()
    result = []
    for s in schools:
        d = s.to_dict()
        d["student_count"] = len(s.students)
        d["payment_count"] = len(s.payments)
        d["total_revenue"] = round(sum(p.school_amount for p in s.payments), 2)
        result.append(d)
    return jsonify(school_response_schema.dump(result))


@schools_bp.route("/<int:school_id>", methods=["GET"])
def handle_get_school(school_id: int):
    school = db.session.get(School, school_id)
    if not school:
        return jsonify({"error": "School not found"}), 404
    d = school.to_dict()
    d["student_count"] = len(school.students)
    d["payment_count"] = len(school.payments)
    d["total_revenue"] = round(sum(p.school_amount for p in school.payments), 2)
    return jsonify(SchoolResponseSchema().dump(d))


@schools_bp.route("", methods=["POST"])
def handle_create_school():
    try:
        data = create_school_schema.load(request.get_json(force=True) or {})
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    school = School(
        name=data["name"],
        bank_account=data.get("bank_account"),
        emis_number=data.get("emis_number"),
        registration_number=data.get("registration_number"),
        school_type=data.get("school_type", "public"),
        gender=data.get("gender", "co_ed"),
        boarding=data.get("boarding", "day"),
        phase=data.get("phase", "combined"),
        province=data.get("province", "Gauteng"),
        email=data.get("email"),
        phone=data.get("phone"),
        address=data.get("address"),
        postal_code=data.get("postal_code"),
        principal_name=data.get("principal_name"),
    )
    db.session.add(school)
    db.session.commit()
    logger.info("School created: %s (%s, %s)", school.name, school.gender, school.phase)
    d = school.to_dict()
    d["student_count"] = 0
    d["payment_count"] = 0
    d["total_revenue"] = 0.0
    return jsonify(SchoolResponseSchema().dump(d)), 201


@schools_bp.route("/<int:school_id>", methods=["DELETE"])
def handle_delete_school(school_id: int):
    school = db.session.get(School, school_id)
    if not school:
        return jsonify({"error": "School not found"}), 404

    db.session.delete(school)
    db.session.commit()
    logger.info("School deleted: %s", school.name)
    return jsonify({"message": "School deleted"}), 200


@schools_bp.route("/<int:school_id>/revenue", methods=["GET"])
def handle_school_revenue(school_id: int):
    try:
        revenue = get_school_revenue(school_id)
        return jsonify(school_revenue_schema.dump(revenue))
    except AppError as err:
        logger.warning("Revenue fetch failed: %s", err.message)
        return jsonify({"error": err.message}), err.status_code
