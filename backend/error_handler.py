from __future__ import annotations

from flask import Flask, jsonify
from marshmallow import ValidationError as MarshmallowValidationError

from exceptions import AppError


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(AppError)
    def handle_app_error(error: AppError) -> tuple:
        body = {"error": error.message}
        if hasattr(error, "_details") and error._details:
            body["details"] = error._details
        return jsonify(body), error.status_code

    @app.errorhandler(MarshmallowValidationError)
    def handle_validation_error(error: MarshmallowValidationError) -> tuple:
        return jsonify({"error": "Validation failed", "details": error.messages}), 400

    @app.errorhandler(404)
    def handle_not_found(_error: Exception) -> tuple:
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_error: Exception) -> tuple:
        return jsonify({"error": "Method not allowed"}), 405

    @app.errorhandler(500)
    def handle_internal_error(_error: Exception) -> tuple:
        return jsonify({"error": "Internal server error"}), 500
