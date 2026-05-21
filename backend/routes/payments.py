from __future__ import annotations

import logging

from flask import Blueprint, jsonify, request
from marshmallow import ValidationError

from exceptions import AppError
from schemas import CreatePaymentSchema, PaymentResponseSchema, PaymentListSchema
from services.payment_service import create_payment, list_payments

logger = logging.getLogger(__name__)

payments_bp = Blueprint("payments", __name__, url_prefix="/payments")
create_payment_schema = CreatePaymentSchema()
payment_response_schema = PaymentResponseSchema()
payment_list_schema = PaymentListSchema()


@payments_bp.route("", methods=["GET"])
def handle_list_payments():
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    search = request.args.get("search", "", type=str)
    sort_by = request.args.get("sort_by", "created_at", type=str)
    sort_dir = request.args.get("sort_dir", "desc", type=str)

    per_page = min(max(per_page, 1), 100)
    page = max(page, 1)

    result = list_payments(
        page=page, per_page=per_page, search=search, sort_by=sort_by, sort_dir=sort_dir
    )
    return jsonify(payment_list_schema.dump(result))


@payments_bp.route("/<int:payment_id>", methods=["GET"])
def handle_get_payment(payment_id: int):
    from models import Payment, db
    from sqlalchemy.orm import joinedload

    payment = (
        db.session.query(Payment)
        .options(joinedload(Payment.student), joinedload(Payment.school))
        .filter_by(id=payment_id)
        .first()
    )
    if not payment:
        return jsonify({"error": "Payment not found"}), 404

    d = payment.to_dict()
    d["student_name"] = payment.student.name if payment.student else None
    d["school_name"] = payment.school.name if payment.school else None
    return jsonify(payment_response_schema.dump(d))


@payments_bp.route("", methods=["POST"])
def handle_create_payment():
    try:
        data = create_payment_schema.load(request.get_json(force=True) or {})
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    try:
        result = create_payment(
            student_id=data["student_id"],
            amount=data["amount"],
            reference=data["reference"],
        )
        status_code = 201 if not result.message else 200
        return jsonify(
            payment_response_schema.dump(
                {**result.__dict__, "message": result.message}
            )
        ), status_code
    except AppError as err:
        logger.warning("Payment creation failed: %s", err.message)
        return jsonify({"error": err.message}), err.status_code
