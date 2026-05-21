from __future__ import annotations

import logging

from flask import Blueprint, jsonify

from schemas import DashboardStatsSchema
from services.payment_service import get_dashboard_stats

logger = logging.getLogger(__name__)

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/dashboard")
dashboard_stats_schema = DashboardStatsSchema()


@dashboard_bp.route("/stats", methods=["GET"])
def handle_dashboard_stats():
    stats = get_dashboard_stats()
    return jsonify(dashboard_stats_schema.dump(stats))
