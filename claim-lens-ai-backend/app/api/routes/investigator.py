"""Investigator routes — static paths MUST come before /{investigator_id}."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.security import get_current_user
from app.schemas import InvestigatorCreate, InvestigatorResponse, InvestigatorUpdate
from app.services import InvestigatorService

router = APIRouter(prefix="/api/investigators", tags=["investigators"])


# ── STATIC ROUTES (must come before /{investigator_id}) ────────────────────────

@router.get("/available/list", response_model=list[InvestigatorResponse])
async def list_available_investigators(
    limit: int = 50, db: AsyncSession = Depends(get_db)
):
    """List available investigators (not at full capacity)."""
    investigators = await InvestigatorService.list_available(db, limit)
    return investigators


@router.get("/me", response_model=InvestigatorResponse)
async def get_investigator_me(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get the authenticated investigator's own profile (JWT-based)."""
    from uuid import UUID
    investigator_id_str = current_user.get("sub")
    try:
        investigator_id = UUID(investigator_id_str)
    except (ValueError, AttributeError):
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid investigator ID in token")
    investigator = await InvestigatorService.get(db, investigator_id)
    if not investigator:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found")
    return investigator


@router.get("/", response_model=list[InvestigatorResponse])
async def list_investigators(db: AsyncSession = Depends(get_db)):
    """List all investigators."""
    investigators = await InvestigatorService.list_all(db)
    return investigators


@router.post("/", response_model=InvestigatorResponse)
async def create_investigator(
    investigator: InvestigatorCreate, db: AsyncSession = Depends(get_db)
):
    """Create a new investigator."""
    # Check if investigator_id exists
    existing = await InvestigatorService.get_by_investigator_id(
        db, investigator.investigator_id
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Investigator ID already exists",
        )

    # Check if email exists
    if investigator.email:
        existing = await InvestigatorService.get_by_email(db, investigator.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered",
            )

    # Check if phone exists
    existing = await InvestigatorService.get_by_phone(db, investigator.phone_number)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered",
        )

    db_investigator = await InvestigatorService.create(db, investigator)
    return db_investigator


# ── PARAMETERIZED ROUTES (after static routes) ─────────────────────────────────

@router.get("/{investigator_id}", response_model=InvestigatorResponse)
async def get_investigator(
    investigator_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get investigator by ID."""
    investigator = await InvestigatorService.get(db, investigator_id)
    if not investigator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )
    return investigator


@router.put("/{investigator_id}", response_model=InvestigatorResponse)
async def update_investigator(
    investigator_id: UUID,
    investigator: InvestigatorUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Update investigator."""
    db_investigator = await InvestigatorService.update(db, investigator_id, investigator)
    if not db_investigator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )
    return db_investigator


@router.delete("/{investigator_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_investigator(
    investigator_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Delete investigator."""
    success = await InvestigatorService.delete(db, investigator_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Investigator not found"
        )
