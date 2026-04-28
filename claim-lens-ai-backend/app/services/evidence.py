"""CRUD service for evidence files."""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import EvidenceFile
from app.schemas import EvidenceFileCreate


class EvidenceFileService:
    """Service for evidence file operations."""

    @staticmethod
    async def create(
        db: AsyncSession,
        claim_id: UUID,
        customer_id: UUID,
        evidence: EvidenceFileCreate,
        storage_provider: str,
        storage_bucket: str,
        storage_key: str,
    ) -> EvidenceFile:
        """Create a new evidence file record."""
        db_evidence = EvidenceFile(
            claim_id=claim_id,
            customer_id=customer_id,
            storage_provider=storage_provider,
            storage_bucket=storage_bucket,
            storage_key=storage_key,
            uploaded_by="customer",
            **evidence.model_dump(),
        )
        db.add(db_evidence)
        await db.commit()
        await db.refresh(db_evidence)
        return db_evidence

    @staticmethod
    async def get(db: AsyncSession, file_id: UUID) -> EvidenceFile | None:
        """Get evidence file by ID."""
        result = await db.execute(
            select(EvidenceFile).where(EvidenceFile.id == file_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_claim(db: AsyncSession, claim_id: UUID) -> list[EvidenceFile]:
        """Get all evidence files for a claim."""
        result = await db.execute(
            select(EvidenceFile).where(EvidenceFile.claim_id == claim_id)
        )
        return result.scalars().all()

    @staticmethod
    async def get_by_customer(db: AsyncSession, customer_id: UUID) -> list[EvidenceFile]:
        """Get all evidence files uploaded by a customer."""
        result = await db.execute(
            select(EvidenceFile).where(EvidenceFile.customer_id == customer_id)
        )
        return result.scalars().all()

    @staticmethod
    async def list_all(db: AsyncSession) -> list[EvidenceFile]:
        """Get all evidence files."""
        result = await db.execute(select(EvidenceFile))
        return result.scalars().all()

    @staticmethod
    async def delete(db: AsyncSession, file_id: UUID) -> bool:
        """Delete evidence file."""
        db_evidence = await EvidenceFileService.get(db, file_id)
        if not db_evidence:
            return False

        await db.delete(db_evidence)
        await db.commit()
        return True
