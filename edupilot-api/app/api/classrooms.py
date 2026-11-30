from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
import jwt

from app.database import get_db
from app.models import Classroom, StudentClassroom, AuditEvent, User
from app.schemas.classroom import ClassroomCreate, ClassroomRead
from app.core.security import SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/classrooms", tags=["classrooms"])


@router.get("", response_model=list[ClassroomRead])
async def list_classrooms(
    school_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Liste les classes d'une école avec le nombre d'élèves."""
    stmt = (
        select(Classroom, func.count(StudentClassroom.student_id).label("student_count"))
        .outerjoin(StudentClassroom, Classroom.id == StudentClassroom.classroom_id)
        .where(Classroom.school_id == school_id)
        .group_by(Classroom.id)
        .order_by(Classroom.name)
    )
    result = await db.execute(stmt)
    classrooms = []
    for row in result:
        classroom = row[0]
        setattr(classroom, "student_count", row[1])
        classrooms.append(classroom)
    return classrooms


@router.post("", response_model=ClassroomRead, status_code=status.HTTP_201_CREATED)
async def create_classroom(
    payload: ClassroomCreate,
    db: AsyncSession = Depends(get_db),
    authorization: str = Header(None),
):
    """Crée une classe et enregistre l'action dans l'audit."""
    classroom = Classroom(**payload.model_dump())
    db.add(classroom)
    
    # On récupère l'utilisateur depuis le token pour tracer l'action
    actor_id = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        try:
            payload_jwt = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            actor_id = payload_jwt.get("sub")
        except Exception:
            pass

    try:
        await db.flush() # Pour avoir l'ID de la classe
        # On ajoute l'événement d'audit
        audit = AuditEvent(
            school_id=classroom.school_id,
            actor_id=actor_id,
            action="CREATE_CLASSROOM",
            resource_type="classroom",
            resource_id=classroom.id,
            new_value={"name": classroom.name, "level": classroom.level}
        )
        db.add(audit)
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cette classe existe déjà pour cette année scolaire.",
        )
    await db.refresh(classroom)
    return classroom
