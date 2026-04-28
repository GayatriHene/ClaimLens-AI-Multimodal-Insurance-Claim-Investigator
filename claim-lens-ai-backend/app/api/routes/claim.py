"""Claims routes — JWT-authenticated."""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import get_current_user
from app.schemas import (
    ClaimAssignInvestigator,
    ClaimCreate,
    ClaimResponse,
    ClaimUpdate,
)
from app.services import ClaimService, CustomerService, InvestigatorService

router = APIRouter(prefix="/api/claims", tags=["claims"])


@router.post("/", response_model=ClaimResponse)
async def create_claim(
    claim: ClaimCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Create a new claim. customer_id is extracted from the JWT token."""
    import traceback
    customer_id_str = current_user.get("sub")
    if not customer_id_str:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    try:
        customer_id = UUID(customer_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid customer ID in token")

    customer = await CustomerService.get(db, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

    try:
        db_claim = await ClaimService.create(db, customer_id, claim)
        return db_claim
    except Exception as exc:
        tb = traceback.format_exc()
        print(f"[CLAIM CREATE ERROR] {exc}\n{tb}")
        raise HTTPException(status_code=500, detail=f"Claim creation failed: {str(exc)}")



@router.get("/customer/me", response_model=list[ClaimResponse])
async def get_my_claims(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get all claims for the authenticated customer (JWT-based)."""
    customer_id_str = current_user.get("sub")
    try:
        customer_id = UUID(customer_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid customer ID in token")
    claims = await ClaimService.get_by_customer(db, customer_id)
    return claims


@router.get("/investigator/me", response_model=list[ClaimResponse])
async def get_investigator_my_claims(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get all claims assigned to the authenticated investigator (JWT-based)."""
    investigator_id_str = current_user.get("sub")
    try:
        investigator_id = UUID(investigator_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid investigator ID in token")
    claims = await ClaimService.get_by_investigator(db, investigator_id)
    return claims


@router.get("/{claim_id}", response_model=ClaimResponse)
async def get_claim(claim_id: UUID, db: AsyncSession = Depends(get_db)):
    """Get claim by ID."""
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")
    return claim


@router.get("/customer/{customer_id}", response_model=list[ClaimResponse])
async def get_customer_claims(customer_id: UUID, db: AsyncSession = Depends(get_db)):
    """Get all claims for a customer by explicit ID."""
    claims = await ClaimService.get_by_customer(db, customer_id)
    return claims


@router.get("/investigator/{investigator_id}", response_model=list[ClaimResponse])
async def get_investigator_claims(investigator_id: UUID, db: AsyncSession = Depends(get_db)):
    """Get all claims assigned to an investigator."""
    claims = await ClaimService.get_by_investigator(db, investigator_id)
    return claims


@router.put("/{claim_id}", response_model=ClaimResponse)
async def update_claim(claim_id: UUID, claim: ClaimUpdate, db: AsyncSession = Depends(get_db)):
    """Update claim."""
    db_claim = await ClaimService.update(db, claim_id, claim)
    if not db_claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")
    return db_claim


@router.post("/{claim_id}/submit", response_model=ClaimResponse)
async def submit_claim(claim_id: UUID, db: AsyncSession = Depends(get_db)):
    """Submit a claim."""
    db_claim = await ClaimService.submit_claim(db, claim_id)
    if not db_claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")
    return db_claim


@router.post("/{claim_id}/assign-investigator", response_model=ClaimResponse)
async def assign_investigator(
    claim_id: UUID,
    assignment: ClaimAssignInvestigator,
    db: AsyncSession = Depends(get_db),
):
    """Assign an investigator to a claim."""
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")

    investigator = await InvestigatorService.get(db, assignment.investigator_id)
    if not investigator:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found")

    db_claim = await ClaimService.assign_investigator(db, claim_id, assignment.investigator_id)
    return db_claim


@router.delete("/{claim_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_claim(claim_id: UUID, db: AsyncSession = Depends(get_db)):
    """Delete claim."""
    success = await ClaimService.delete(db, claim_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")
