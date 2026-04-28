"""Service for investigator actions and audit trail."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import InvestigatorAction
from app.schemas import InvestigatorActionCreate


class InvestigatorActionService:
    """Service for investigator actions."""

    @staticmethod
    async def create(
        db: AsyncSession,
        claim_id: UUID,
        investigator_id: UUID,
        action: InvestigatorActionCreate,
    ) -> InvestigatorAction:
        """Create a new investigator action."""
        db_action = InvestigatorAction(
            claim_id=claim_id,
            investigator_id=investigator_id,
            **action.model_dump(),
        )
        db.add(db_action)
        await db.commit()
        await db.refresh(db_action)
        return db_action

    @staticmethod
    async def get(db: AsyncSession, action_id: UUID) -> InvestigatorAction | None:
        """Get action by ID."""
        result = await db.execute(
            select(InvestigatorAction).where(InvestigatorAction.id == action_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_claim(db: AsyncSession, claim_id: UUID) -> list[InvestigatorAction]:
        """Get all actions for a claim."""
        result = await db.execute(
            select(InvestigatorAction)
            .where(InvestigatorAction.claim_id == claim_id)
            .order_by(InvestigatorAction.created_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def get_by_investigator(
        db: AsyncSession, investigator_id: UUID
    ) -> list[InvestigatorAction]:
        """Get all actions by an investigator."""
        result = await db.execute(
            select(InvestigatorAction)
            .where(InvestigatorAction.investigator_id == investigator_id)
            .order_by(InvestigatorAction.created_at.desc())
        )
        return result.scalars().all()
