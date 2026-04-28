"""Pydantic schemas for request/response validation."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


# ============================================================================
# CUSTOMER SCHEMAS
# ============================================================================


class CustomerBase(BaseModel):
    """Base customer schema."""

    full_name: str = Field(..., min_length=1, max_length=255)
    date_of_birth: str | None = None
    address: str | None = None
    email: EmailStr
    phone_number: str = Field(..., min_length=10, max_length=20)


class CustomerCreate(CustomerBase):
    """Customer creation schema."""

    pass


class CustomerUpdate(BaseModel):
    """Customer update schema."""

    full_name: str | None = None
    date_of_birth: str | None = None
    address: str | None = None
    phone_number: str | None = None


class CustomerResponse(CustomerBase):
    """Customer response schema."""

    id: UUID
    created_at: datetime
    updated_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


# ============================================================================
# INVESTIGATOR SCHEMAS
# ============================================================================


class InvestigatorBase(BaseModel):
    """Base investigator schema."""

    investigator_id: str = Field(..., min_length=1, max_length=50)
    full_name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr | None = None
    phone_number: str = Field(..., min_length=10, max_length=20)
    company_name: str = Field(..., min_length=1, max_length=255)
    years_experience: int = Field(default=0, ge=0)
    daily_capacity: int = Field(default=10, ge=1)


class InvestigatorCreate(InvestigatorBase):
    """Investigator creation schema."""

    pass


class InvestigatorUpdate(BaseModel):
    """Investigator update schema."""

    full_name: str | None = None
    email: EmailStr | None = None
    phone_number: str | None = None
    company_name: str | None = None
    rating: float | None = None
    review_count: int | None = None
    years_experience: int | None = None
    daily_capacity: int | None = None
    availability_status: str | None = None


class InvestigatorResponse(InvestigatorBase):
    """Investigator response schema."""

    id: UUID
    rating: float
    review_count: int
    availability_status: str
    created_at: datetime
    updated_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


# ============================================================================
# INSURANCE COMPANY SCHEMAS
# ============================================================================


class InsuranceCompanyBase(BaseModel):
    """Base insurance company schema."""

    name: str = Field(..., min_length=1, max_length=255)


class InsuranceCompanyCreate(InsuranceCompanyBase):
    """Insurance company creation schema."""

    pass


class InsuranceCompanyResponse(InsuranceCompanyBase):
    """Insurance company response schema."""

    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# POLICY SCHEMAS
# ============================================================================


class PolicyBase(BaseModel):
    """Base policy schema."""

    policy_number: str = Field(..., min_length=1, max_length=100)
    insurance_company_id: UUID
    policy_start_date: str
    policy_end_date: str
    deductible_amount: float = Field(..., ge=0)
    max_claims_per_year: int = Field(..., ge=1)
    coverage_type: str


class PolicyCreate(PolicyBase):
    """Policy creation schema."""

    pass


class PolicyUpdate(BaseModel):
    """Policy update schema."""

    policy_number: str | None = None
    policy_start_date: str | None = None
    policy_end_date: str | None = None
    deductible_amount: float | None = None
    max_claims_per_year: int | None = None
    coverage_type: str | None = None


class PolicyResponse(PolicyBase):
    """Policy response schema."""

    id: UUID
    customer_id: UUID
    created_at: datetime
    updated_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


# ============================================================================
# CLAIM SCHEMAS
# ============================================================================


class ClaimBase(BaseModel):
    """Base claim schema."""

    policy_id: UUID | str | None = None  # Accept UUID, policy number string, or None (optional for testing)
    claim_type: str
    incident_datetime: str
    incident_location_lat: float | None = None
    incident_location_lng: float | None = None
    incident_location_address: str | None = None
    incident_location_method: str | None = None
    incident_description: str


class ClaimCreate(ClaimBase):
    """Claim creation schema."""

    pass


class ClaimUpdate(BaseModel):
    """Claim update schema."""

    claim_type: str | None = None
    incident_datetime: str | None = None
    incident_location_lat: float | None = None
    incident_location_lng: float | None = None
    incident_location_address: str | None = None
    incident_location_method: str | None = None
    incident_description: str | None = None


class ClaimSubmit(BaseModel):
    """Claim submission schema."""

    pass


class ClaimAssignInvestigator(BaseModel):
    """Assign investigator to claim schema."""

    investigator_id: UUID


class ClaimResponse(ClaimBase):
    """Claim response schema."""

    id: UUID
    claim_number: str
    customer_id: UUID
    assigned_investigator_id: UUID | None = None
    status: str
    decision_reason: str | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# EVIDENCE FILE SCHEMAS
# ============================================================================


class EvidenceFileBase(BaseModel):
    """Base evidence file schema."""

    evidence_type: str
    file_name: str
    file_extension: str
    file_mime_type: str
    file_size_bytes: int = Field(..., gt=0)


class EvidenceFileCreate(EvidenceFileBase):
    """Evidence file creation schema."""

    pass


class PresignedUploadRequest(BaseModel):
    """Presigned upload request schema."""

    claim_id: UUID
    evidence_type: str
    filename: str
    mime_type: str
    size_bytes: int = Field(..., gt=0)


class PresignedUploadResponse(BaseModel):
    """Presigned upload response schema."""

    presigned_url: str
    storage_key: str
    bucket: str
    expires_in: int


class EvidenceFileConfirmRequest(BaseModel):
    """Confirm evidence file upload schema."""

    storage_key: str
    file_name: str
    evidence_type: str
    size: int


class EvidenceFileResponse(EvidenceFileBase):
    """Evidence file response schema."""

    id: UUID
    claim_id: UUID
    customer_id: UUID
    uploaded_by: str
    storage_provider: str
    storage_bucket: str
    storage_key: str
    file_url: str | None = None
    checksum_sha256: str | None = None
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# AI REPORT SCHEMAS
# ============================================================================


class AIReportCreate(BaseModel):
    """AI report creation schema."""

    pass


class AIReportUpdate(BaseModel):
    """AI report update schema."""

    status: str | None = None
    summary_text: str | None = None
    extracted_entities: dict | None = None
    damage_parts: dict | None = None
    invoice_fields: dict | None = None
    video_summary: dict | None = None
    flags: dict | None = None
    similarity_matches: dict | None = None
    consistency_score: float | None = None
    risk_score: float | None = None


class AIReportResponse(BaseModel):
    """AI report response schema."""

    id: UUID
    claim_id: UUID
    status: str
    model_versions: dict | None = None
    summary_text: str | None = None
    extracted_entities: dict | None = None
    damage_parts: dict | None = None
    invoice_fields: dict | None = None
    video_summary: dict | None = None
    flags: dict | None = None
    similarity_matches: dict | None = None
    consistency_score: float | None = None
    risk_score: float | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# INVESTIGATOR ACTION SCHEMAS
# ============================================================================


class InvestigatorActionCreate(BaseModel):
    """Investigator action creation schema."""

    action_type: str
    action_reason: str | None = None
    action_metadata: dict | None = None


class InvestigatorActionResponse(BaseModel):
    """Investigator action response schema."""

    id: UUID
    claim_id: UUID
    investigator_id: UUID
    action_type: str
    action_reason: str | None = None
    action_metadata: dict | None = None
    created_at: datetime

    class Config:
        from_attributes = True


# ============================================================================
# AUTH SCHEMAS
# ============================================================================


class OTPRequestSchema(BaseModel):
    """OTP request schema."""

    email_or_phone: str


class OTPVerifySchema(BaseModel):
    """OTP verify schema."""

    email_or_phone: str
    otp: str
    user_type: str = "customer"  # optional — route URL already encodes user type


class TokenResponse(BaseModel):
    """Token response schema."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    """Refresh token request schema."""

    refresh_token: str


# ============================================================================
# INVESTIGATOR PORTAL SCHEMAS
# ============================================================================


class ClaimDetailForInvestigator(BaseModel):
    """Detailed claim info for investigator."""

    id: UUID
    claim_number: str
    claim_type: str
    status: str
    incident_datetime: str
    incident_location_address: str | None = None
    incident_description: str
    customer_name: str
    customer_phone: str
    policy_number: str
    insurance_company_name: str
    created_at: datetime
    evidence_count: int
    has_ai_report: bool


class InvestigatorDashboard(BaseModel):
    """Investigator dashboard schema."""

    total_assigned_claims: int
    pending_claims: int
    approved_claims: int
    rejected_claims: int
    fraud_flagged_claims: int
    assigned_claims: list[ClaimDetailForInvestigator]
