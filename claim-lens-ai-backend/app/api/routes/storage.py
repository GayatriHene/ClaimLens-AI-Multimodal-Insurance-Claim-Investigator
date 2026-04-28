"""Evidence/Storage routes."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas import (
    EvidenceFileResponse,
    PresignedUploadRequest,
    PresignedUploadResponse,
)
from app.services import ClaimService, EvidenceFileService, S3Service

router = APIRouter(prefix="/api/storage", tags=["storage"])


@router.post("/presign-upload", response_model=PresignedUploadResponse)
async def get_presigned_upload_url(
    request: PresignedUploadRequest, db: AsyncSession = Depends(get_db)
):
    """Get a presigned URL for file upload."""
    # Verify claim exists
    claim = await ClaimService.get(db, request.claim_id)
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found"
        )

    try:
        s3_service = S3Service()

        # Generate storage key
        storage_key = s3_service.generate_storage_key(
            str(claim.customer_id), str(request.claim_id), request.filename
        )

        # Generate presigned upload URL
        presigned_url = s3_service.get_presigned_upload_url(storage_key, expiration=3600)

        return {
            "presigned_url": presigned_url,
            "storage_key": storage_key,
            "bucket": s3_service.bucket,
            "expires_in": 3600,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.post("/{claim_id}/evidence/confirm", response_model=EvidenceFileResponse)
async def confirm_evidence_upload(
    claim_id: UUID,
    storage_key: str,
    file_name: str,
    evidence_type: str,
    size: int,
    db: AsyncSession = Depends(get_db),
):
    """Confirm evidence file upload and create metadata record."""
    # Verify claim exists
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found"
        )

    try:
        from app.schemas import EvidenceFileCreate

        s3_service = S3Service()

        # Verify file exists in S3
        if not s3_service.file_exists(storage_key):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File not found in storage",
            )

        # Get file metadata
        metadata = s3_service.get_file_metadata(storage_key)

        # Create evidence record
        evidence_data = EvidenceFileCreate(
            evidence_type=evidence_type,
            file_name=file_name,
            file_extension=file_name.split(".")[-1],
            file_mime_type="application/octet-stream",  # TODO: determine from upload
            file_size_bytes=size,
        )

        evidence = await EvidenceFileService.create(
            db,
            claim_id,
            claim.customer_id,
            evidence_data,
            storage_provider="s3",
            storage_bucket=s3_service.bucket,
            storage_key=storage_key,
        )

        return evidence
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/{claim_id}/evidence", response_model=list[EvidenceFileResponse])
async def get_claim_evidence(
    claim_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get all evidence files for a claim."""
    # Verify claim exists
    claim = await ClaimService.get(db, claim_id)
    if not claim:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found"
        )

    evidence_files = await EvidenceFileService.get_by_claim(db, claim_id)

    try:
        s3_service = S3Service()

        # Add presigned download URLs
        for file in evidence_files:
            file.file_url = s3_service.get_presigned_download_url(
                file.storage_key, expiration=3600
            )

        return evidence_files
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/evidence/{file_id}", response_model=EvidenceFileResponse)
async def get_evidence_file(
    file_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Get evidence file details."""
    evidence = await EvidenceFileService.get(db, file_id)
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Evidence file not found"
        )

    try:
        s3_service = S3Service()
        evidence.file_url = s3_service.get_presigned_download_url(
            evidence.storage_key, expiration=3600
        )
        return evidence
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.delete("/evidence/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence_file(
    file_id: UUID, db: AsyncSession = Depends(get_db)
):
    """Delete evidence file."""
    evidence = await EvidenceFileService.get(db, file_id)
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Evidence file not found"
        )

    try:
        s3_service = S3Service()
        s3_service.delete_file(evidence.storage_key)
        await EvidenceFileService.delete(db, file_id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )
