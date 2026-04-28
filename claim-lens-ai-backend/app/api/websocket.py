"""
WebSocket implementation for real-time claim status updates.
Clients connect to /ws/claims/{claim_id} to receive live updates.
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import AsyncSessionLocal
from app.models import Claim, Customer, Investigator
from typing import Dict, Set
from uuid import UUID
import json
import asyncio
from datetime import datetime
from enum import Enum

router = APIRouter(tags=["websocket"])

# Manager for handling WebSocket connections per claim
class ConnectionManager:
    def __init__(self):
        # claim_id -> set of active connections
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, claim_id: str, websocket: WebSocket):
        """Register a new WebSocket connection for a claim."""
        await websocket.accept()
        if claim_id not in self.active_connections:
            self.active_connections[claim_id] = set()
        self.active_connections[claim_id].add(websocket)

    async def disconnect(self, claim_id: str, websocket: WebSocket):
        """Remove a WebSocket connection for a claim."""
        if claim_id in self.active_connections:
            self.active_connections[claim_id].discard(websocket)
            if not self.active_connections[claim_id]:
                del self.active_connections[claim_id]

    async def broadcast_to_claim(self, claim_id: str, message: dict):
        """Send message to all clients watching a specific claim."""
        if claim_id in self.active_connections:
            # Create list to avoid "Set changed during iteration" error
            connections = list(self.active_connections[claim_id])
            for connection in connections:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    print(f"Error sending WebSocket message: {e}")
                    self.active_connections[claim_id].discard(connection)

    async def broadcast_to_user(self, user_id: str, event_type: str, message: dict):
        """Broadcast to all claims owned by a user (for dashboard updates)."""
        message_with_type = {"type": event_type, "timestamp": datetime.utcnow().isoformat(), **message}
        
        # Notify all connected clients about this update
        for claim_id, connections in self.active_connections.items():
            connections_list = list(connections)
            for connection in connections_list:
                try:
                    await connection.send_json(message_with_type)
                except Exception:
                    pass


# Global connection manager
manager = ConnectionManager()


class ClaimEventType(str, Enum):
    """Types of claim events that trigger real-time updates."""
    STATUS_CHANGED = "status_changed"
    INVESTIGATOR_ASSIGNED = "investigator_assigned"
    AI_REPORT_UPDATED = "ai_report_updated"
    EVIDENCE_ADDED = "evidence_added"
    ACTION_ADDED = "action_added"
    CLAIM_CREATED = "claim_created"
    FRAUD_FLAGGED = "fraud_flagged"


@router.websocket("/ws/claims/{claim_id}")
async def websocket_claim_endpoint(
    websocket: WebSocket,
    claim_id: str,
    user_id: str = Query(..., description="User ID from JWT token"),
    user_type: str = Query(..., description="customer or investigator"),
):
    """
    WebSocket endpoint for real-time claim updates.
    
    Clients connect with:
    ws://localhost:8000/ws/claims/{claim_id}?user_id={uuid}&user_type=customer
    
    Events received:
    - status_changed: claim status updated
    - investigator_assigned: investigator assigned to claim
    - ai_report_updated: AI report generated
    - evidence_added: new evidence file added
    - action_added: investigator action recorded
    """
    # Verify claim exists and user has access
    async with AsyncSessionLocal() as db:
        claim_stmt = select(Claim).where(Claim.id == UUID(claim_id))
        claim_result = await db.execute(claim_stmt)
        claim = claim_result.scalar_one_or_none()

        if not claim:
            await websocket.close(code=4004, reason="Claim not found")
            return

        # Verify access rights
        if user_type == "customer":
            if str(claim.customer_id) != user_id:
                await websocket.close(code=4003, reason="Not authorized for this claim")
                return
        elif user_type == "investigator":
            if claim.assigned_investigator_id and str(claim.assigned_investigator_id) != user_id:
                await websocket.close(code=4003, reason="Claim not assigned to you")
                return
        else:
            await websocket.close(code=4002, reason="Invalid user type")
            return

    # Connect to manager
    await manager.connect(claim_id, websocket)

    try:
        # Send initial claim state
        async with AsyncSessionLocal() as db:
            claim_stmt = select(Claim).where(Claim.id == UUID(claim_id))
            claim_result = await db.execute(claim_stmt)
            claim = claim_result.scalar_one_or_none()

            initial_state = {
                "type": "initial_state",
                "claim_id": claim_id,
                "claim_number": claim.claim_number,
                "status": claim.status,
                "investigator_assigned": claim.assigned_investigator_id is not None,
                "timestamp": datetime.utcnow().isoformat(),
            }
            await websocket.send_json(initial_state)

        # Keep connection alive and listen for messages
        while True:
            data = await websocket.receive_text()
            # Clients can send ping/pong or other messages
            if data == "ping":
                await websocket.send_text("pong")

    except WebSocketDisconnect:
        await manager.disconnect(claim_id, websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        await manager.disconnect(claim_id, websocket)


async def notify_claim_status_change(
    claim_id: str,
    old_status: str,
    new_status: str,
    reason: str = None,
    investigator_name: str = None,
):
    """
    Notify all connected clients that claim status has changed.
    Call this from claim service when status is updated.
    """
    message = {
        "type": "status_changed",
        "claim_id": claim_id,
        "old_status": old_status,
        "new_status": new_status,
        "reason": reason,
        "updated_by": investigator_name,
        "timestamp": datetime.utcnow().isoformat(),
    }
    await manager.broadcast_to_claim(claim_id, message)


async def notify_investigator_assigned(
    claim_id: str,
    investigator_name: str,
    investigator_id: str,
    company_name: str,
):
    """Notify that investigator has been assigned."""
    message = {
        "type": "investigator_assigned",
        "claim_id": claim_id,
        "investigator_id": investigator_id,
        "investigator_name": investigator_name,
        "company_name": company_name,
        "timestamp": datetime.utcnow().isoformat(),
    }
    await manager.broadcast_to_claim(claim_id, message)


async def notify_ai_report_generated(
    claim_id: str,
    risk_score: float,
    consistency_score: float,
    summary: str,
):
    """Notify that AI report has been generated."""
    message = {
        "type": "ai_report_updated",
        "claim_id": claim_id,
        "risk_score": risk_score,
        "consistency_score": consistency_score,
        "summary": summary,
        "timestamp": datetime.utcnow().isoformat(),
    }
    await manager.broadcast_to_claim(claim_id, message)


async def notify_evidence_added(
    claim_id: str,
    file_name: str,
    evidence_type: str,
    uploaded_by: str,
):
    """Notify that new evidence has been added."""
    message = {
        "type": "evidence_added",
        "claim_id": claim_id,
        "file_name": file_name,
        "evidence_type": evidence_type,
        "uploaded_by": uploaded_by,
        "timestamp": datetime.utcnow().isoformat(),
    }
    await manager.broadcast_to_claim(claim_id, message)


async def notify_action_recorded(
    claim_id: str,
    action_type: str,
    investigator_name: str,
    reason: str = None,
):
    """Notify that investigator action has been recorded."""
    message = {
        "type": "action_added",
        "claim_id": claim_id,
        "action_type": action_type,
        "investigator_name": investigator_name,
        "reason": reason,
        "timestamp": datetime.utcnow().isoformat(),
    }
    await manager.broadcast_to_claim(claim_id, message)
