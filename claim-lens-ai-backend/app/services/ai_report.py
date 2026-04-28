"""Service for AI reports."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AIReport, AIReportStatus
from app.schemas import AIReportUpdate


class AIReportService:
    """Service for AI report operations."""

    @staticmethod
    async def create(db: AsyncSession, claim_id: UUID) -> AIReport:
        """Create a new AI report for a claim."""
        db_report = AIReport(
            claim_id=claim_id,
            status=AIReportStatus.QUEUED,
        )
        db.add(db_report)
        await db.commit()
        await db.refresh(db_report)
        return db_report

    @staticmethod
    async def get(db: AsyncSession, report_id: UUID) -> AIReport | None:
        """Get AI report by ID."""
        result = await db.execute(select(AIReport).where(AIReport.id == report_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_claim(db: AsyncSession, claim_id: UUID) -> AIReport | None:
        """Get AI report for a claim."""
        result = await db.execute(
            select(AIReport).where(AIReport.claim_id == claim_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def update(
        db: AsyncSession, report_id: UUID, report: AIReportUpdate
    ) -> AIReport | None:
        """Update AI report."""
        db_report = await AIReportService.get(db, report_id)
        if not db_report:
            return None

        update_data = report.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_report, field, value)

        await db.commit()
        await db.refresh(db_report)
        return db_report

    @staticmethod
    async def delete(db: AsyncSession, report_id: UUID) -> bool:
        """Delete AI report."""
        db_report = await AIReportService.get(db, report_id)
        if not db_report:
            return False

        await db.delete(db_report)
        await db.commit()
        return True
