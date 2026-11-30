from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import AuditEvent

router = APIRouter(prefix="/audit", tags=["audit"])

@router.get("")
async def list_audit_events(
    school_id: UUID,
    limit: int = 5,
    db: AsyncSession = Depends(get_db),
):
    """Liste les derniers événements d'audit."""
    result = await db.execute(
        select(AuditEvent)
        .where(AuditEvent.school_id == school_id)
        .order_by(AuditEvent.created_at.desc())
        .limit(limit)
    )
    return result.scalars().all()
