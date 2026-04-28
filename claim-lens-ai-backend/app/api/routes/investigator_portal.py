"""Investigator portal routes."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas import (
    ClaimDetailForInvestigator,
    InvestigatorActionCreate,
    InvestigatorActionResponse,
    InvestigatorDashboard,
)
from app.services import (
    ClaimService,
    EvidenceFileService,
    InvestigatorActionService,
    InvestigatorService,
)

router = APIRouter(prefix="/api/investigator-portal", tags=["investigator-portal"])


@router.get("/dashboard/{investigator_id}", response_model=InvestigatorDashboard)
async def get_investigator_dashboard(
    investigator_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get investigator dashboard with claims summary."""
    # Verify investigator exists
    investigator = await InvestigatorService.get(db, investigator_id)
    if not investigator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )

    # Get assigned claims
    claims = await ClaimService.get_by_investigator(db, investigator_id)

    # Count claims by status
    total_assigned = len(claims)
    pending_claims = sum(1 for c in claims if c.status == "processing")
    approved_claims = sum(1 for c in claims if c.status == "approved")
    rejected_claims = sum(1 for c in claims if c.status == "rejected")
    fraud_flagged = sum(1 for c in claims if c.status == "fraud_flagged")

    # Build claim details
    claim_details = []
    for claim in claims[:20]:  # Limit to 20 most recent
        evidence_count = len(
            await EvidenceFileService.get_by_claim(db, claim.id)
        )
        ai_report = claim.ai_report is not None

        claim_details.append(
            ClaimDetailForInvestigator(
                id=claim.id,
                claim_number=claim.claim_number,
                claim_type=claim.claim_type.value,
                status=claim.status.value,
                incident_datetime=claim.incident_datetime,
                incident_location_address=claim.incident_location_address,
                incident_description=claim.incident_description,
                customer_name=claim.customer.full_name,
                customer_phone=claim.customer.phone_number,
                policy_number=claim.policy.policy_number,
                insurance_company_name=claim.policy.insurance_company.name,
                created_at=claim.created_at,
                evidence_count=evidence_count,
                has_ai_report=ai_report,
            )
        )

    return InvestigatorDashboard(
        total_assigned_claims=total_assigned,
        pending_claims=pending_claims,
        approved_claims=approved_claims,
        rejected_claims=rejected_claims,
        fraud_flagged_claims=fraud_flagged,
        assigned_claims=claim_details,
    )


@router.get("/{investigator_id}/claims/{claim_id}/details")
async def get_claim_details_for_investigator(
    investigator_id: UUID, claim_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get detailed claim information for investigator."""
    # Verify investigator exists
    investigator = await InvestigatorService.get(db, investigator_id)
    if not investigator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )

    # Get claim
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found"
        )

    # Verify claim is assigned to investigator
    if claim.assigned_investigator_id != investigator_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Claim not assigned to this investigator",
        )

    # Get evidence files
    evidence = await EvidenceFileService.get_by_claim(db, claim_id)

    # Get action history
    actions = await InvestigatorActionService.get_by_claim(db, claim_id)

    return {
        "claim": claim,
        "customer": claim.customer,
        "policy": claim.policy,
        "evidence": evidence,
        "ai_report": claim.ai_report,
        "actions": actions,
    }


@router.post("/{investigator_id}/claims/{claim_id}/actions", response_model=InvestigatorActionResponse)
async def add_investigator_action(
    investigator_id: UUID,
    claim_id: UUID,
    action: InvestigatorActionCreate,
    db: AsyncSession = Depends(get_db),
):
    """Add an action/note to a claim."""
    # Verify investigator exists
    investigator = await InvestigatorService.get(db, investigator_id)
    if not investigator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )

    # Verify claim exists and belongs to investigator
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found"
        )

    if claim.assigned_investigator_id != investigator_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Claim not assigned to this investigator",
        )

    # Create action
    db_action = await InvestigatorActionService.create(
        db, claim_id, investigator_id, action
    )

    # Update claim status if action is a decision
    if action.action_type in ["approved", "rejected", "fraud_flagged"]:
        await ClaimService.update(
            db, claim_id, {"status": action.action_type, "decision_reason": action.action_reason}
        )

    return db_action


@router.get("/{investigator_id}/claims/{claim_id}/actions", response_model=list[InvestigatorActionResponse])
async def get_claim_actions(
    investigator_id: UUID, claim_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get action history for a claim."""
    # Verify claim is assigned to investigator
    claim = await ClaimService.get(db, claim_id)
    if not claim or claim.assigned_investigator_id != investigator_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    actions = await InvestigatorActionService.get_by_claim(db, claim_id)
    return actions
