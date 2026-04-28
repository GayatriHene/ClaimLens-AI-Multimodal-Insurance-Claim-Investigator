"""Initial migration - Create all tables.

Revision ID: 001
Revises:
Create Date: 2026-02-03 00:00:00.000000

"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Create initial tables."""

    # Create insurance_companies table
    op.create_table(
        "insurance_companies",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )

    # Create customers table
    op.create_table(
        "customers",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("full_name", sa.String(255), nullable=False),
        sa.Column("date_of_birth", sa.String(10), nullable=True),
        sa.Column("address", sa.Text(), nullable=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("phone_number", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
        sa.UniqueConstraint("phone_number"),
    )

    # Create investigators table
    op.create_table(
        "investigators",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("investigator_id", sa.String(50), nullable=False),
        sa.Column("full_name", sa.String(255), nullable=False),
        sa.Column("email", sa.String(255), nullable=True),
        sa.Column("phone_number", sa.String(20), nullable=False),
        sa.Column("company_name", sa.String(255), nullable=False),
        sa.Column("rating", sa.Float(), nullable=False),
        sa.Column("review_count", sa.Integer(), nullable=False),
        sa.Column("years_experience", sa.Integer(), nullable=False),
        sa.Column("daily_capacity", sa.Integer(), nullable=False),
        sa.Column(
            "availability_status",
            sa.Enum("available", "busy", "offline", name="availabilitystatus"),
            nullable=False,
        ),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
        sa.UniqueConstraint("investigator_id"),
        sa.UniqueConstraint("phone_number"),
    )

    # Create policies table
    op.create_table(
        "policies",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("customer_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "insurance_company_id", postgresql.UUID(as_uuid=True), nullable=False
        ),
        sa.Column("policy_number", sa.String(100), nullable=False),
        sa.Column("policy_start_date", sa.String(10), nullable=False),
        sa.Column("policy_end_date", sa.String(10), nullable=False),
        sa.Column("deductible_amount", sa.Float(), nullable=False),
        sa.Column("max_claims_per_year", sa.Integer(), nullable=False),
        sa.Column(
            "coverage_type",
            sa.Enum(
                "comprehensive",
                "third_party",
                "other",
                name="coveragetype",
            ),
            nullable=False,
        ),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(["customer_id"], ["customers.id"]),
        sa.ForeignKeyConstraint(["insurance_company_id"], ["insurance_companies.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_number", "insurance_company_id"),
    )

    # Create claims table
    op.create_table(
        "claims",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("claim_number", sa.String(50), nullable=False),
        sa.Column("customer_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("policy_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "assigned_investigator_id",
            postgresql.UUID(as_uuid=True),
            nullable=True,
        ),
        sa.Column(
            "status",
            sa.Enum(
                "draft",
                "submitted",
                "processing",
                "in_review",
                "need_more_info",
                "approved",
                "rejected",
                "fraud_flagged",
                name="claimstatus",
            ),
            nullable=False,
        ),
        sa.Column(
            "claim_type",
            sa.Enum(
                "accident",
                "theft",
                "vandalism",
                "natural_disaster",
                "other",
                name="claimtype",
            ),
            nullable=False,
        ),
        sa.Column("incident_datetime", sa.String(20), nullable=False),
        sa.Column("incident_location_lat", sa.Float(), nullable=True),
        sa.Column("incident_location_lng", sa.Float(), nullable=True),
        sa.Column("incident_location_address", sa.Text(), nullable=True),
        sa.Column(
            "incident_location_method",
            sa.Enum("live_location", "manual_pin", name="incidentlocationmethod"),
            nullable=True,
        ),
        sa.Column("incident_description", sa.Text(), nullable=False),
        sa.Column("decision_reason", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["assigned_investigator_id"], ["investigators.id"]),
        sa.ForeignKeyConstraint(["customer_id"], ["customers.id"]),
        sa.ForeignKeyConstraint(["policy_id"], ["policies.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("claim_number"),
    )

    # Create indexes for claims
    op.create_index("idx_claim_customer_id", "claims", ["customer_id"])
    op.create_index(
        "idx_claim_investigator_id", "claims", ["assigned_investigator_id"]
    )
    op.create_index("idx_claim_status", "claims", ["status"])

    # Create evidence_files table
    op.create_table(
        "evidence_files",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("claim_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("customer_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "uploaded_by",
            sa.Enum("customer", "investigator", "system", name="uploadedby"),
            nullable=False,
        ),
        sa.Column(
            "evidence_type",
            sa.Enum(
                "photo",
                "video",
                "invoice",
                "police_report",
                "other",
                name="evidencetype",
            ),
            nullable=False,
        ),
        sa.Column("file_name", sa.String(255), nullable=False),
        sa.Column("file_extension", sa.String(10), nullable=False),
        sa.Column("file_mime_type", sa.String(100), nullable=False),
        sa.Column("file_size_bytes", sa.Integer(), nullable=False),
        sa.Column(
            "storage_provider",
            sa.Enum("s3", "r2", "minio", name="storageprovider"),
            nullable=False,
        ),
        sa.Column("storage_bucket", sa.String(255), nullable=False),
        sa.Column("storage_key", sa.String(500), nullable=False),
        sa.Column("file_url", sa.String(1024), nullable=True),
        sa.Column("checksum_sha256", sa.String(64), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["claim_id"], ["claims.id"]),
        sa.ForeignKeyConstraint(["customer_id"], ["customers.id"]),
        sa.PrimaryKeyConstraint("id"),
    )

    # Create indexes for evidence_files
    op.create_index("idx_evidence_claim_id", "evidence_files", ["claim_id"])
    op.create_index("idx_evidence_customer_id", "evidence_files", ["customer_id"])
    op.create_index("idx_evidence_type", "evidence_files", ["evidence_type"])

    # Create ai_reports table
    op.create_table(
        "ai_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("claim_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "status",
            sa.Enum(
                "queued", "running", "completed", "failed", name="aireportstatus"
            ),
            nullable=False,
        ),
        sa.Column("model_versions", sa.JSON(), nullable=True),
        sa.Column("summary_text", sa.Text(), nullable=True),
        sa.Column("extracted_entities", sa.JSON(), nullable=True),
        sa.Column("damage_parts", sa.JSON(), nullable=True),
        sa.Column("invoice_fields", sa.JSON(), nullable=True),
        sa.Column("video_summary", sa.JSON(), nullable=True),
        sa.Column("flags", sa.JSON(), nullable=True),
        sa.Column("similarity_matches", sa.JSON(), nullable=True),
        sa.Column("consistency_score", sa.Float(), nullable=True),
        sa.Column("risk_score", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["claim_id"], ["claims.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("claim_id"),
    )

    # Create investigator_actions table
    op.create_table(
        "investigator_actions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("claim_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("investigator_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "action_type",
            sa.Enum(
                "note_added",
                "request_info",
                "approved",
                "rejected",
                "fraud_flagged",
                name="investigatoractiontype",
            ),
            nullable=False,
        ),
        sa.Column("action_reason", sa.Text(), nullable=True),
        sa.Column("action_metadata", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["claim_id"], ["claims.id"]),
        sa.ForeignKeyConstraint(["investigator_id"], ["investigators.id"]),
        sa.PrimaryKeyConstraint("id"),
    )

    # Create claim_assignments table
    op.create_table(
        "claim_assignments",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("claim_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("investigator_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "assigned_by",
            sa.Enum("system", "customer", "admin", name="assignmentsource"),
            nullable=False,
        ),
        sa.Column("assigned_at", sa.DateTime(), nullable=False),
        sa.Column("unassigned_at", sa.DateTime(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(["claim_id"], ["claims.id"]),
        sa.ForeignKeyConstraint(["investigator_id"], ["investigators.id"]),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    """Drop all tables."""
    op.drop_table("claim_assignments")
    op.drop_table("investigator_actions")
    op.drop_table("ai_reports")
    op.drop_table("evidence_files")
    op.drop_index("idx_claim_status", table_name="claims")
    op.drop_index("idx_claim_investigator_id", table_name="claims")
    op.drop_index("idx_claim_customer_id", table_name="claims")
    op.drop_table("claims")
    op.drop_table("policies")
    op.drop_table("investigators")
    op.drop_table("customers")
    op.drop_table("insurance_companies")
