"""Celery configuration and task definitions (optional)."""

from celery import Celery

# Initialize Celery (optional, for async tasks)
celery_app = Celery(
    "claimlens",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0",
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
)

# Example task (uncomment to use)
# @celery_app.task
# def generate_ai_report(claim_id: str):
#     """Generate AI report for a claim."""
#     pass
