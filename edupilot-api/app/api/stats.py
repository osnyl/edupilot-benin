from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Student, Classroom, User, UserRole

router = APIRouter(prefix="/stats", tags=["stats"])

@router.get("")
async def get_school_stats(
    school_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Récupère les statistiques globales d'une école."""
    
    students_count = await db.scalar(
        select(func.count(Student.id)).where(Student.school_id == school_id)
    )
    classes_count = await db.scalar(
        select(func.count(Classroom.id)).where(Classroom.school_id == school_id)
    )
    teachers_count = await db.scalar(
        select(func.count(User.id)).where(
            User.school_id == school_id, 
            User.role == UserRole.TEACHER
        )
    )

    return {
        "students": students_count or 0,
        "classes": classes_count or 0,
        "teachers": teachers_count or 0,
        "paid_fees": 0,
        "unpaid_fees": 0
    }
