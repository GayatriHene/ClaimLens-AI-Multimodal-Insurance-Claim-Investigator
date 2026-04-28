"""Init file for services module."""

from app.services.action import InvestigatorActionService
from app.services.ai_report import AIReportService
from app.services.claim import ClaimService
from app.services.customer import CustomerService
from app.services.evidence import EvidenceFileService
from app.services.investigator import InvestigatorService
from app.services.policy import PolicyService
from app.services.storage import S3Service

__all__ = [
    "CustomerService",
    "InvestigatorService",
    "ClaimService",
    "PolicyService",
    "EvidenceFileService",
    "AIReportService",
    "InvestigatorActionService",
    "S3Service",
]
