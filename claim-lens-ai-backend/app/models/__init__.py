"""SQLAlchemy models for ClaimLens AI."""

from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Enum as SQLEnum,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


# ============================================================================
# ENUMS
# ============================================================================


class AvailabilityStatus(str, Enum):
    """Investigator availability status."""

    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"


class CoverageType(str, Enum):
    """Policy coverage types."""

    COMPREHENSIVE = "comprehensive"
    THIRD_PARTY = "third_party"
    OTHER = "other"


class ClaimStatus(str, Enum):
    """Claim status enum."""

    DRAFT = "draft"
    SUBMITTED = "submitted"
    PROCESSING = "processing"
    IN_REVIEW = "in_review"
    NEED_MORE_INFO = "need_more_info"
    APPROVED = "approved"
    REJECTED = "rejected"
    FRAUD_FLAGGED = "fraud_flagged"


class ClaimType(str, Enum):
    """Claim type enum."""

    ACCIDENT = "accident"
    THEFT = "theft"
    VANDALISM = "vandalism"
    NATURAL_DISASTER = "natural_disaster"
    OTHER = "other"


class IncidentLocationMethod(str, Enum):
    """Method for capturing incident location."""

    LIVE_LOCATION = "live_location"
    MANUAL_PIN = "manual_pin"


class EvidenceType(str, Enum):
    """Types of evidence files."""

    PHOTO = "photo"
    VIDEO = "video"
    INVOICE = "invoice"
    POLICE_REPORT = "police_report"
    OTHER = "other"


class UploadedBy(str, Enum):
    """Who uploaded the evidence."""

    CUSTOMER = "customer"
    INVESTIGATOR = "investigator"
    SYSTEM = "system"


class StorageProvider(str, Enum):
    """Storage provider for evidence files."""

    S3 = "s3"
    R2 = "r2"
    MINIO = "minio"


class AIReportStatus(str, Enum):
    """AI report processing status."""

    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class InvestigatorActionType(str, Enum):
    """Types of investigator actions."""

    NOTE_ADDED = "note_added"
    REQUEST_INFO = "request_info"
    APPROVED = "approved"
    REJECTED = "rejected"
    FRAUD_FLAGGED = "fraud_flagged"


class AssignmentSource(str, Enum):
    """Source of claim assignment."""

    SYSTEM = "system"
    CUSTOMER = "customer"
    ADMIN = "admin"


# ============================================================================
# MODELS
# ============================================================================


class Customer(Base):
    """Customer (policyholder) model."""

    __tablename__ = "customers"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    full_name: Mapped[str] = mapped_column(String(255))
    date_of_birth: Mapped[str | None] = mapped_column(String(10), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    phone_number: Mapped[str] = mapped_column(String(20), unique=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    policies: Mapped[list["Policy"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )
    claims: Mapped[list["Claim"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )
    evidence_files: Mapped[list["EvidenceFile"]] = relationship(
        back_populates="customer", cascade="all, delete-orphan"
    )


class Investigator(Base):
    """Investigator (insurance adjuster) model."""

    __tablename__ = "investigators"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    investigator_id: Mapped[str] = mapped_column(String(50), unique=True)
    full_name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)
    phone_number: Mapped[str] = mapped_column(String(20), unique=True)
    company_name: Mapped[str] = mapped_column(String(255))
    rating: Mapped[float] = mapped_column(Float, default=4.0)
    review_count: Mapped[int] = mapped_column(Integer, default=0)
    years_experience: Mapped[int] = mapped_column(Integer, default=0)
    daily_capacity: Mapped[int] = mapped_column(Integer, default=10)
    availability_status: Mapped[AvailabilityStatus] = mapped_column(
        SQLEnum(AvailabilityStatus), default=AvailabilityStatus.AVAILABLE
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    claims: Mapped[list["Claim"]] = relationship(
        back_populates="assigned_investigator", cascade="all, delete-orphan"
    )
    actions: Mapped[list["InvestigatorAction"]] = relationship(
        back_populates="investigator", cascade="all, delete-orphan"
    )
    assignments: Mapped[list["ClaimAssignment"]] = relationship(
        back_populates="investigator", cascade="all, delete-orphan"
    )


class InsuranceCompany(Base):
    """Insurance company model."""

    __tablename__ = "insurance_companies"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(String(255), unique=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    policies: Mapped[list["Policy"]] = relationship(
        back_populates="insurance_company", cascade="all, delete-orphan"
    )


class Policy(Base):
    """Insurance policy model."""

    __tablename__ = "policies"
    __table_args__ = (
        UniqueConstraint("policy_number", "insurance_company_id"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    customer_id: Mapped[UUID] = mapped_column(ForeignKey("customers.id"))
    insurance_company_id: Mapped[UUID] = mapped_column(
        ForeignKey("insurance_companies.id")
    )
    policy_number: Mapped[str] = mapped_column(String(100))
    policy_start_date: Mapped[str] = mapped_column(String(10))  # YYYY-MM-DD
    policy_end_date: Mapped[str] = mapped_column(String(10))  # YYYY-MM-DD
    deductible_amount: Mapped[float] = mapped_column(Float)
    max_claims_per_year: Mapped[int] = mapped_column(Integer)
    coverage_type: Mapped[CoverageType] = mapped_column(SQLEnum(CoverageType))
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    customer: Mapped[Customer] = relationship(back_populates="policies")
    insurance_company: Mapped[InsuranceCompany] = relationship(
        back_populates="policies"
    )
    claims: Mapped[list["Claim"]] = relationship(
        back_populates="policy", cascade="all, delete-orphan"
    )


class Claim(Base):
    """Insurance claim model."""

    __tablename__ = "claims"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    claim_number: Mapped[str] = mapped_column(String(50), unique=True)
    customer_id: Mapped[UUID] = mapped_column(ForeignKey("customers.id"))
    policy_id: Mapped[UUID | None] = mapped_column(ForeignKey("policies.id"), nullable=True)  # Made nullable for development/testing
    assigned_investigator_id: Mapped[UUID | None] = mapped_column(
        ForeignKey("investigators.id"), nullable=True
    )
    status: Mapped[ClaimStatus] = mapped_column(SQLEnum(ClaimStatus))
    claim_type: Mapped[ClaimType] = mapped_column(SQLEnum(ClaimType))
    incident_datetime: Mapped[str] = mapped_column(String(20))  # ISO format
    incident_location_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    incident_location_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    incident_location_address: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )
    incident_location_method: Mapped[IncidentLocationMethod] = mapped_column(
        SQLEnum(IncidentLocationMethod), nullable=True
    )
    incident_description: Mapped[str] = mapped_column(Text)
    decision_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # Relationships
    customer: Mapped[Customer] = relationship(back_populates="claims")
    policy: Mapped[Policy] = relationship(back_populates="claims")
    assigned_investigator: Mapped[Investigator | None] = relationship(
        back_populates="claims"
    )
    evidence_files: Mapped[list["EvidenceFile"]] = relationship(
        back_populates="claim", cascade="all, delete-orphan"
    )
    ai_report: Mapped["AIReport | None"] = relationship(
        back_populates="claim", cascade="all, delete-orphan", uselist=False
    )
    actions: Mapped[list["InvestigatorAction"]] = relationship(
        back_populates="claim", cascade="all, delete-orphan"
    )
    assignments: Mapped[list["ClaimAssignment"]] = relationship(
        back_populates="claim", cascade="all, delete-orphan"
    )

    # Indexes
    __table_args__ = (
        Index("idx_claim_customer_id", "customer_id"),
        Index("idx_claim_investigator_id", "assigned_investigator_id"),
        Index("idx_claim_status", "status"),
    )


class EvidenceFile(Base):
    """Evidence file metadata model."""

    __tablename__ = "evidence_files"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    claim_id: Mapped[UUID] = mapped_column(ForeignKey("claims.id"))
    customer_id: Mapped[UUID] = mapped_column(ForeignKey("customers.id"))
    uploaded_by: Mapped[UploadedBy] = mapped_column(SQLEnum(UploadedBy))
    evidence_type: Mapped[EvidenceType] = mapped_column(SQLEnum(EvidenceType))
    file_name: Mapped[str] = mapped_column(String(255))
    file_extension: Mapped[str] = mapped_column(String(10))
    file_mime_type: Mapped[str] = mapped_column(String(100))
    file_size_bytes: Mapped[int] = mapped_column(Integer)
    storage_provider: Mapped[StorageProvider] = mapped_column(
        SQLEnum(StorageProvider)
    )
    storage_bucket: Mapped[str] = mapped_column(String(255))
    storage_key: Mapped[str] = mapped_column(String(500))
    file_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    claim: Mapped[Claim] = relationship(back_populates="evidence_files")
    customer: Mapped[Customer] = relationship(back_populates="evidence_files")

    # Indexes
    __table_args__ = (
        Index("idx_evidence_claim_id", "claim_id"),
        Index("idx_evidence_customer_id", "customer_id"),
        Index("idx_evidence_type", "evidence_type"),
    )


class AIReport(Base):
    """AI-generated analysis report model."""

    __tablename__ = "ai_reports"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    claim_id: Mapped[UUID] = mapped_column(ForeignKey("claims.id"), unique=True)
    status: Mapped[AIReportStatus] = mapped_column(SQLEnum(AIReportStatus))
    model_versions: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    summary_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    extracted_entities: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    damage_parts: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    invoice_fields: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    video_summary: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    flags: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    similarity_matches: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    consistency_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    risk_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # Relationships
    claim: Mapped[Claim] = relationship(back_populates="ai_report")


class InvestigatorAction(Base):
    """Investigator action audit trail model."""

    __tablename__ = "investigator_actions"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    claim_id: Mapped[UUID] = mapped_column(ForeignKey("claims.id"))
    investigator_id: Mapped[UUID] = mapped_column(ForeignKey("investigators.id"))
    action_type: Mapped[InvestigatorActionType] = mapped_column(
        SQLEnum(InvestigatorActionType)
    )
    action_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    action_metadata: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    claim: Mapped[Claim] = relationship(back_populates="actions")
    investigator: Mapped[Investigator] = relationship(back_populates="actions")


class ClaimAssignment(Base):
    """Claim assignment history model."""

    __tablename__ = "claim_assignments"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    claim_id: Mapped[UUID] = mapped_column(ForeignKey("claims.id"))
    investigator_id: Mapped[UUID] = mapped_column(ForeignKey("investigators.id"))
    assigned_by: Mapped[AssignmentSource] = mapped_column(SQLEnum(AssignmentSource))
    assigned_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    unassigned_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    claim: Mapped[Claim] = relationship(back_populates="assignments")
    investigator: Mapped[Investigator] = relationship(back_populates="assignments")
