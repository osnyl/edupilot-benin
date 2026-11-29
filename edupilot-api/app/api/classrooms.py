from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Classroom, StudentClassroom
from app.schemas.classroom import ClassroomCreate, ClassroomRead

router = APIRouter(prefix="/classrooms", tags=["classrooms"])


@router.get("", response_model=list[ClassroomRead])
async def list_classrooms(
    school_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Liste les classes d'une école avec le nombre d'élèves."""
    # On fait une jointure avec la table de liaison pour compter les élèves
    stmt = (
        select(
            Classroom,
            func.count(StudentClassroom.student_id).label("student_count")
        )
        .outerjoin(StudentClassroom, Classroom.id == StudentClassroom.classroom_id)
        .where(Classroom.school_id == school_id)
        .group_by(Classroom.id)
        .order_by(Classroom.name)
    )
    
    result = await db.execute(stmt)
    
    # On formate le résultat pour inclure le compte
    classrooms = []
    for row in result:
        classroom = row[0]
        count = row[1]
        # On ajoute dynamiquement le champ student_count à l'objet
        setattr(classroom, "student_count", count)
        classrooms.append(classroom)
        
    return classrooms


@router.post("", response_model=ClassroomRead, status_code=status.HTTP_201_CREATED)
async def create_classroom(
    payload: ClassroomCreate,
    db: AsyncSession = Depends(get_db),
):
    """Crée une classe."""
    classroom = Classroom(**payload.model_dump())
    db.add(classroom)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cette classe existe déjà pour cette année scolaire.",
        )
    await db.refresh(classroom)
    return classroom
