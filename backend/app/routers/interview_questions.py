from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models.models import InterviewQuestion, User
from ..schemas.schemas import (
    InterviewQuestionCreate,
    InterviewQuestionUpdate,
    InterviewQuestionResponse,
    InterviewQuestionListResponse,
)
from ..auth.dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/interview-questions", tags=["Interview Questions"])


@router.get("/companies")
def list_companies(db: Session = Depends(get_db)):
    """Return all companies with question counts."""
    rows = (
        db.query(InterviewQuestion.company, func.count(InterviewQuestion.id))
        .group_by(InterviewQuestion.company)
        .order_by(InterviewQuestion.company)
        .all()
    )
    return [{"name": name, "count": count} for name, count in rows]


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    """Return all categories with question counts."""
    rows = (
        db.query(InterviewQuestion.category, func.count(InterviewQuestion.id))
        .group_by(InterviewQuestion.category)
        .order_by(InterviewQuestion.category)
        .all()
    )
    return [{"name": name, "count": count} for name, count in rows]


@router.get("", response_model=InterviewQuestionListResponse)
def list_entries(
    company: str | None = Query(None),
    category: str | None = Query(None),
    search: str | None = Query(None),
    difficulty: str | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """List interview questions with optional filters."""
    q = db.query(InterviewQuestion)

    if company:
        q = q.filter(InterviewQuestion.company == company)
    if category:
        q = q.filter(InterviewQuestion.category == category)
    if difficulty:
        q = q.filter(InterviewQuestion.difficulty == difficulty)
    if search:
        like = f"%{search}%"
        q = q.filter(
            (InterviewQuestion.question.ilike(like)) | (InterviewQuestion.answer.ilike(like))
        )

    total = q.count()

    # Companies with counts (respecting current filters except company)
    comp_q = db.query(InterviewQuestion.company, func.count(InterviewQuestion.id))
    if category:
        comp_q = comp_q.filter(InterviewQuestion.category == category)
    if difficulty:
        comp_q = comp_q.filter(InterviewQuestion.difficulty == difficulty)
    if search:
        like = f"%{search}%"
        comp_q = comp_q.filter(
            (InterviewQuestion.question.ilike(like)) | (InterviewQuestion.answer.ilike(like))
        )
    comp_rows = comp_q.group_by(InterviewQuestion.company).order_by(InterviewQuestion.company).all()

    # Categories with counts (respecting current filters except category)
    cat_q = db.query(InterviewQuestion.category, func.count(InterviewQuestion.id))
    if company:
        cat_q = cat_q.filter(InterviewQuestion.company == company)
    if difficulty:
        cat_q = cat_q.filter(InterviewQuestion.difficulty == difficulty)
    if search:
        like = f"%{search}%"
        cat_q = cat_q.filter(
            (InterviewQuestion.question.ilike(like)) | (InterviewQuestion.answer.ilike(like))
        )
    cat_rows = cat_q.group_by(InterviewQuestion.category).order_by(InterviewQuestion.category).all()

    entries = (
        q.order_by(InterviewQuestion.company, InterviewQuestion.category, InterviewQuestion.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return InterviewQuestionListResponse(
        entries=[InterviewQuestionResponse.from_orm(e) for e in entries],
        total=total,
        companies=[{"name": name, "count": count} for name, count in comp_rows],
        categories=[{"name": name, "count": count} for name, count in cat_rows],
    )


@router.get("/{entry_id}", response_model=InterviewQuestionResponse)
def get_entry(entry_id: str, db: Session = Depends(get_db)):
    """Get a single interview question by ID."""
    entry = db.query(InterviewQuestion).filter(InterviewQuestion.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.post("", response_model=InterviewQuestionResponse, status_code=201)
def create_entry(
    data: InterviewQuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create an interview question (requires login)."""
    entry = InterviewQuestion(
        user_id=current_user.id,
        company=data.company,
        category=data.category,
        question=data.question,
        answer=data.answer,
        tags=data.tags,
        difficulty=data.difficulty,
        source=data.source,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.put("/{entry_id}", response_model=InterviewQuestionResponse)
def update_entry(
    entry_id: str,
    data: InterviewQuestionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an interview question. Only the creator can update; system presets cannot be modified."""
    entry = db.query(InterviewQuestion).filter(InterviewQuestion.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    if entry.user_id is None:
        raise HTTPException(status_code=403, detail="System preset entries cannot be modified")
    if str(entry.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="You can only modify your own entries")

    updates = data.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(entry, key, value)

    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{entry_id}", status_code=204)
def delete_entry(
    entry_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete an interview question. Only the creator can delete; system presets cannot be deleted."""
    entry = db.query(InterviewQuestion).filter(InterviewQuestion.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    if entry.user_id is None:
        raise HTTPException(status_code=403, detail="System preset entries cannot be deleted")
    if str(entry.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="You can only delete your own entries")

    db.delete(entry)
    db.commit()
    return None
