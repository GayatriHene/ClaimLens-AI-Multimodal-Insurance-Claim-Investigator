"""Make policy_id nullable in claims table.

Revision ID: 002
Revises: 001
Create Date: 2026-03-24 20:35:00.000000

"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "002"
down_revision = "001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Make policy_id nullable."""
    op.alter_column("claims", "policy_id", existing_type=sa.UUID(), nullable=True)


def downgrade() -> None:
    """Revert policy_id to NOT NULL."""
    op.alter_column("claims", "policy_id", existing_type=sa.UUID(), nullable=False)
