"""Service for S3/object storage operations."""

import hashlib
from datetime import datetime, timedelta
from typing import Optional

import boto3
from botocore.exceptions import ClientError

from app.core.config import get_settings

settings = get_settings()


class S3Service:
    """Service for S3 operations."""

    def __init__(self):
        """Initialize S3 client."""
        self.s3_client = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT_URL,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            region_name=settings.S3_REGION,
        )
        self.bucket = settings.S3_BUCKET_NAME

    def generate_presigned_url(
        self,
        storage_key: str,
        expiration: int = 3600,
        method: str = "put_object",
    ) -> str:
        """Generate a presigned URL for file upload/download.

        Args:
            storage_key: S3 object key
            expiration: URL expiration time in seconds
            method: HTTP method ('put_object' for upload, 'get_object' for download)

        Returns:
            Presigned URL
        """
        try:
            url = self.s3_client.generate_presigned_url(
                method,
                Params={"Bucket": self.bucket, "Key": storage_key},
                ExpiresIn=expiration,
            )
            return url
        except ClientError as e:
            raise Exception(f"Failed to generate presigned URL: {str(e)}")

    def get_presigned_download_url(
        self, storage_key: str, expiration: int = 3600
    ) -> str:
        """Get a presigned download URL."""
        return self.generate_presigned_url(
            storage_key, expiration, method="get_object"
        )

    def get_presigned_upload_url(
        self, storage_key: str, expiration: int = 3600
    ) -> str:
        """Get a presigned upload URL."""
        return self.generate_presigned_url(
            storage_key, expiration, method="put_object"
        )

    def generate_storage_key(
        self, customer_id: str, claim_id: str, filename: str
    ) -> str:
        """Generate a storage key for the file.

        Format: claims/{customer_id}/{claim_id}/{timestamp}_{filename}
        """
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        return f"claims/{customer_id}/{claim_id}/{timestamp}_{filename}"

    def upload_file(
        self, file_path: str, storage_key: str, content_type: str | None = None
    ) -> bool:
        """Upload a file to S3.

        Args:
            file_path: Local file path
            storage_key: S3 object key
            content_type: MIME type

        Returns:
            True if successful
        """
        try:
            extra_args = {}
            if content_type:
                extra_args["ContentType"] = content_type

            self.s3_client.upload_file(
                file_path, self.bucket, storage_key, ExtraArgs=extra_args
            )
            return True
        except ClientError as e:
            raise Exception(f"Failed to upload file: {str(e)}")

    def download_file(self, storage_key: str, file_path: str) -> bool:
        """Download a file from S3.

        Args:
            storage_key: S3 object key
            file_path: Local file path to save to

        Returns:
            True if successful
        """
        try:
            self.s3_client.download_file(self.bucket, storage_key, file_path)
            return True
        except ClientError as e:
            raise Exception(f"Failed to download file: {str(e)}")

    def delete_file(self, storage_key: str) -> bool:
        """Delete a file from S3.

        Args:
            storage_key: S3 object key

        Returns:
            True if successful
        """
        try:
            self.s3_client.delete_object(Bucket=self.bucket, Key=storage_key)
            return True
        except ClientError as e:
            raise Exception(f"Failed to delete file: {str(e)}")

    def file_exists(self, storage_key: str) -> bool:
        """Check if a file exists in S3.

        Args:
            storage_key: S3 object key

        Returns:
            True if file exists
        """
        try:
            self.s3_client.head_object(Bucket=self.bucket, Key=storage_key)
            return True
        except ClientError:
            return False

    def get_file_metadata(self, storage_key: str) -> Optional[dict]:
        """Get file metadata from S3.

        Args:
            storage_key: S3 object key

        Returns:
            File metadata dict or None
        """
        try:
            response = self.s3_client.head_object(
                Bucket=self.bucket, Key=storage_key
            )
            return {
                "size": response["ContentLength"],
                "content_type": response.get("ContentType"),
                "last_modified": response.get("LastModified"),
            }
        except ClientError:
            return None

    @staticmethod
    def calculate_file_checksum(file_path: str) -> str:
        """Calculate SHA256 checksum for a file.

        Args:
            file_path: Local file path

        Returns:
            Checksum hex string
        """
        sha256_hash = hashlib.sha256()
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
