"""API routes initialization."""

from fastapi import APIRouter

from app.api.routes.auth import router as auth_router
from app.api.routes.claim import router as claim_router
from app.api.routes.customer import router as customer_router
from app.api.routes.investigator import router as investigator_router
from app.api.routes.investigator_portal import router as investigator_portal_router
from app.api.routes.storage import router as storage_router
from app.api.routes.customer_dashboard import router as customer_dashboard_router
from app.api.routes.investigator_dashboard import router as investigator_dashboard_router
from app.api.routes.investigator_selection import router as investigator_selection_router
from app.api.routes.debug import router as debug_router
from app.api.websocket import router as websocket_router

api_router = APIRouter(tags=["api"])

# Include route modules
api_router.include_router(auth_router)
api_router.include_router(debug_router)
api_router.include_router(customer_router)
api_router.include_router(investigator_router)
api_router.include_router(claim_router)
api_router.include_router(storage_router)
api_router.include_router(investigator_portal_router)
api_router.include_router(customer_dashboard_router)
api_router.include_router(investigator_dashboard_router)
api_router.include_router(investigator_selection_router)
api_router.include_router(websocket_router)
