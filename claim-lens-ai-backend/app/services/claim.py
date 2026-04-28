"""CRUD service for claims."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Claim, ClaimStatus
from app.schemas import ClaimCreate, ClaimUpdate


class ClaimService:
    """Service for claim operations."""

    @staticmethod
    async def create(
        db: AsyncSession, customer_id: UUID, claim: ClaimCreate
    ) -> Claim:
        """Create a new claim."""
        from app.models import ClaimType, IncidentLocationMethod

        # Generate claim number
        count = await db.execute(select(Claim))
        claim_count = len(count.scalars().all()) + 1
        claim_number = f"CLM-2026-{claim_count:06d}"

        # Extract and clean fields — pop all enum/typed fields before **unpacking
        claim_data = claim.model_dump()

        # --- policy_id ---
        raw_policy_id = claim_data.pop("policy_id", None)
        resolved_policy_id: UUID | None = None
        if raw_policy_id:
            try:
                resolved_policy_id = UUID(str(raw_policy_id))
            except (ValueError, AttributeError):
                resolved_policy_id = None

        # --- claim_type: map display name → ClaimType enum member ---
        CLAIM_TYPE_MAP = {
            "vehicle accident": ClaimType.ACCIDENT,
            "accident": ClaimType.ACCIDENT,
            "theft": ClaimType.THEFT,
            "vandalism": ClaimType.VANDALISM,
            "natural disaster": ClaimType.NATURAL_DISASTER,
            "natural_disaster": ClaimType.NATURAL_DISASTER,
            "other": ClaimType.OTHER,
        }
        raw_type = str(claim_data.pop("claim_type", "other")).lower().strip()
        resolved_claim_type = CLAIM_TYPE_MAP.get(raw_type, ClaimType.OTHER)

        # --- incident_location_method: map to enum member ---
        LOCATION_MAP = {
            "live_location": IncidentLocationMethod.LIVE_LOCATION,
            "live location": IncidentLocationMethod.LIVE_LOCATION,
            "manual_pin": IncidentLocationMethod.MANUAL_PIN,
            "manual pin": IncidentLocationMethod.MANUAL_PIN,
            "manual": IncidentLocationMethod.MANUAL_PIN,
        }
        raw_method = str(claim_data.pop("incident_location_method", None) or "manual_pin").lower().strip()
        resolved_method = LOCATION_MAP.get(raw_method, IncidentLocationMethod.MANUAL_PIN)

        # --- incident_datetime: truncate to String(20) column size ---
        raw_dt = str(claim_data.pop("incident_datetime", ""))
        resolved_datetime = raw_dt[:19]  # "YYYY-MM-DDTHH:MM:SS"

        db_claim = Claim(
            **claim_data,
            policy_id=resolved_policy_id,
            customer_id=customer_id,
            claim_number=claim_number,
            claim_type=resolved_claim_type,
            incident_location_method=resolved_method,
            incident_datetime=resolved_datetime,
            status=ClaimStatus.DRAFT,
        )
        db.add(db_claim)
        await db.commit()
        await db.refresh(db_claim)
        return db_claim


    @staticmethod
    async def get(db: AsyncSession, claim_id: UUID) -> Claim | None:
        """Get claim by ID."""
        result = await db.execute(select(Claim).where(Claim.id == claim_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_claim_number(db: AsyncSession, claim_number: str) -> Claim | None:
        """Get claim by claim number."""
        result = await db.execute(
            select(Claim).where(Claim.claim_number == claim_number)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_customer(db: AsyncSession, customer_id: UUID) -> list[Claim]:
        """Get all claims for a customer."""
        result = await db.execute(select(Claim).where(Claim.customer_id == customer_id))
        return result.scalars().all()

    @staticmethod
    async def get_by_investigator(
        db: AsyncSession, investigator_id: UUID
    ) -> list[Claim]:
        """Get all claims assigned to an investigator."""
        result = await db.execute(
            select(Claim).where(Claim.assigned_investigator_id == investigator_id)
        )
        return result.scalars().all()

    @staticmethod
    async def list_all(db: AsyncSession) -> list[Claim]:
        """Get all claims."""
        result = await db.execute(select(Claim))
        return result.scalars().all()

    @staticmethod
    async def update(
        db: AsyncSession, claim_id: UUID, claim: ClaimUpdate
    ) -> Claim | None:
        """Update claim."""
        db_claim = await ClaimService.get(db, claim_id)
        if not db_claim:
            return None

        update_data = claim.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_claim, field, value)

        await db.commit()
        await db.refresh(db_claim)
        return db_claim

    @staticmethod
    async def assign_investigator(
        db: AsyncSession, claim_id: UUID, investigator_id: UUID
    ) -> Claim | None:
        """Assign investigator to claim."""
        db_claim = await ClaimService.get(db, claim_id)
        if not db_claim:
            return None

        db_claim.assigned_investigator_id = investigator_id
        db_claim.status = ClaimStatus.PROCESSING

        await db.commit()
        await db.refresh(db_claim)
        return db_claim

    @staticmethod
    async def submit_claim(db: AsyncSession, claim_id: UUID) -> Claim | None:
        """Submit a claim — transitions to IN_REVIEW (AI analysis placeholder).
        
        Flow: DRAFT → PROCESSING (investigator assigned) → IN_REVIEW (submitted)
        When AI is implemented: DRAFT → PROCESSING → AI_ANALYSIS → IN_REVIEW
        """
        db_claim = await ClaimService.get(db, claim_id)
        if not db_claim:
            return None

        # Move to IN_REVIEW so status tracker shows correct step
        db_claim.status = ClaimStatus.IN_REVIEW

        await db.commit()
        await db.refresh(db_claim)
        return db_claim

    @staticmethod
    async def delete(db: AsyncSession, claim_id: UUID) -> bool:
        """Delete claim."""
        db_claim = await ClaimService.get(db, claim_id)
        if not db_claim:
            return False

        await db.delete(db_claim)
        await db.commit()
        return True
