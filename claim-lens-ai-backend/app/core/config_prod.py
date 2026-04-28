"""Production configuration module (optional)."""

from app.core.config import Settings

# Override settings for production
class ProductionSettings(Settings):
    """Production-specific settings."""

    DEBUG: bool = False
    ENVIRONMENT: str = "production"
    # Add more production-specific configs
