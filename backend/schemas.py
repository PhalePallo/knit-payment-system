from __future__ import annotations

from marshmallow import Schema, fields, validate, validates_schema, ValidationError

SCHOOL_TYPES = ["public", "private", "independent"]
GENDER_TYPES = ["boys", "girls", "co_ed"]
BOARDING_TYPES = ["day", "boarding", "both"]
PHASE_TYPES = [
    "primary",
    "secondary",
    "combined",
    "intermediate",
    "special_needs",
    "technical",
]
STUDENT_GENDER_TYPES = ["male", "female", "other"]
SA_PROVINCES = [
    "Eastern Cape",
    "Free State",
    "Gauteng",
    "KwaZulu-Natal",
    "Limpopo",
    "Mpumalanga",
    "Northern Cape",
    "North West",
    "Western Cape",
]


class CreatePaymentSchema(Schema):
    student_id = fields.Integer(
        required=True, strict=True, validate=validate.Range(min=1)
    )
    amount = fields.Float(required=True, validate=validate.Range(min=0.01))
    reference = fields.String(required=True, validate=validate.Length(min=1, max=120))

    @validates_schema
    def validate_amount_precision(self, data: dict, **kwargs: dict) -> None:
        amount = data.get("amount")
        if amount is not None and round(amount, 2) != amount:
            raise ValidationError(
                "amount must have at most 2 decimal places", "amount"
            )


class PaymentResponseSchema(Schema):
    id = fields.Integer(dump_only=True)
    student_id = fields.Integer()
    school_id = fields.Integer()
    student_name = fields.String(dump_only=True)
    school_name = fields.String(dump_only=True)
    amount = fields.Float()
    knit_fee = fields.Float()
    school_amount = fields.Float()
    reference = fields.String()
    status = fields.String()
    created_at = fields.String(dump_only=True)
    message = fields.String(dump_only=True)


class PaymentListSchema(Schema):
    payments = fields.List(fields.Nested(PaymentResponseSchema))
    total = fields.Integer()
    page = fields.Integer()
    per_page = fields.Integer()
    pages = fields.Integer()


class SchoolResponseSchema(Schema):
    id = fields.Integer(dump_only=True)
    name = fields.String()
    bank_account = fields.String()
    emis_number = fields.String()
    registration_number = fields.String()
    school_type = fields.String()
    gender = fields.String()
    boarding = fields.String()
    phase = fields.String()
    province = fields.String()
    email = fields.String()
    phone = fields.String()
    address = fields.String()
    postal_code = fields.String()
    principal_name = fields.String()
    student_count = fields.Integer(dump_only=True)
    payment_count = fields.Integer(dump_only=True)
    total_revenue = fields.Float(dump_only=True)


class CreateSchoolSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1, max=200))
    bank_account = fields.String(validate=validate.Length(max=50))
    emis_number = fields.String(validate=validate.Length(max=20))
    registration_number = fields.String(validate=validate.Length(max=50))
    school_type = fields.String(
        validate=validate.OneOf(SCHOOL_TYPES), load_default="public"
    )
    gender = fields.String(
        validate=validate.OneOf(GENDER_TYPES), load_default="co_ed"
    )
    boarding = fields.String(
        validate=validate.OneOf(BOARDING_TYPES), load_default="day"
    )
    phase = fields.String(
        validate=validate.OneOf(PHASE_TYPES), load_default="combined"
    )
    province = fields.String(
        validate=validate.OneOf(SA_PROVINCES), load_default="Gauteng"
    )
    email = fields.String(validate=validate.Email(), allow_none=True)
    phone = fields.String(validate=validate.Length(max=20))
    address = fields.String(validate=validate.Length(max=500))
    postal_code = fields.String(validate=validate.Length(max=10))
    principal_name = fields.String(validate=validate.Length(max=120))


class SchoolRevenueSchema(Schema):
    school = fields.String()
    total_collected = fields.Float()
    total_knit_fees = fields.Float()
    total_paid_to_school = fields.Float()
    payment_count = fields.Integer()


class StudentResponseSchema(Schema):
    id = fields.Integer(dump_only=True)
    name = fields.String()
    school_id = fields.Integer()
    gender = fields.String()
    grade = fields.String()
    date_of_birth = fields.String()
    school_name = fields.String(dump_only=True)
    school_type = fields.String(dump_only=True)
    school_province = fields.String(dump_only=True)
    payment_count = fields.Integer(dump_only=True)
    total_paid = fields.Float(dump_only=True)
    last_payment_date = fields.String(dump_only=True)
    last_payment_amount = fields.Float(dump_only=True)
    last_payment_school = fields.String(dump_only=True)
    payments = fields.List(fields.Nested(PaymentResponseSchema), dump_only=True)


class CreateStudentSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1, max=120))
    school_id = fields.Integer(
        required=True, strict=True, validate=validate.Range(min=1)
    )
    gender = fields.String(
        validate=validate.OneOf(STUDENT_GENDER_TYPES), load_default="other"
    )
    grade = fields.String(validate=validate.Length(max=20), allow_none=True)
    date_of_birth = fields.String(validate=validate.Length(max=10), allow_none=True)


class DashboardStatsSchema(Schema):
    total_schools = fields.Integer()
    total_students = fields.Integer()
    total_payments = fields.Integer()
    total_revenue = fields.Float()
    total_knit_fees = fields.Float()
    total_paid_to_schools = fields.Float()
    recent_payments = fields.List(fields.Nested(PaymentResponseSchema))


class ErrorResponseSchema(Schema):
    error = fields.String()
    details = fields.Raw(load_default=None)
