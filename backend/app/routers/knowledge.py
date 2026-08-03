from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models.models import KnowledgeEntry, User
from ..schemas.schemas import (
    KnowledgeEntryCreate,
    KnowledgeEntryUpdate,
    KnowledgeEntryResponse,
    KnowledgeEntryListResponse,
)
from ..auth.dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Base"])


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    """Return all categories with entry counts."""
    rows = (
        db.query(KnowledgeEntry.category, func.count(KnowledgeEntry.id))
        .group_by(KnowledgeEntry.category)
        .order_by(KnowledgeEntry.category)
        .all()
    )
    return [{"name": name, "count": count} for name, count in rows]


@router.get("", response_model=KnowledgeEntryListResponse)
def list_entries(
    category: str | None = Query(None),
    search: str | None = Query(None),
    difficulty: str | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """List knowledge entries with optional filters."""
    q = db.query(KnowledgeEntry)

    if category:
        q = q.filter(KnowledgeEntry.category == category)
    if difficulty:
        q = q.filter(KnowledgeEntry.difficulty == difficulty)
    if search:
        like = f"%{search}%"
        q = q.filter(
            (KnowledgeEntry.question.ilike(like)) | (KnowledgeEntry.answer.ilike(like))
        )

    total = q.count()

    # Categories with counts (respecting current filters except category)
    cat_q = db.query(KnowledgeEntry.category, func.count(KnowledgeEntry.id))
    if difficulty:
        cat_q = cat_q.filter(KnowledgeEntry.difficulty == difficulty)
    if search:
        like = f"%{search}%"
        cat_q = cat_q.filter(
            (KnowledgeEntry.question.ilike(like)) | (KnowledgeEntry.answer.ilike(like))
        )
    cat_rows = cat_q.group_by(KnowledgeEntry.category).order_by(KnowledgeEntry.category).all()

    entries = (
        q.order_by(KnowledgeEntry.category, KnowledgeEntry.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return KnowledgeEntryListResponse(
        entries=[KnowledgeEntryResponse.from_orm(e) for e in entries],
        total=total,
        categories=[{"name": name, "count": count} for name, count in cat_rows],
    )


@router.get("/{entry_id}", response_model=KnowledgeEntryResponse)
def get_entry(entry_id: str, db: Session = Depends(get_db)):
    """Get a single knowledge entry by ID."""
    entry = db.query(KnowledgeEntry).filter(KnowledgeEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.post("", response_model=KnowledgeEntryResponse, status_code=201)
def create_entry(
    data: KnowledgeEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a knowledge entry (requires login)."""
    entry = KnowledgeEntry(
        user_id=current_user.id,
        category=data.category,
        question=data.question,
        answer=data.answer,
        tags=data.tags,
        difficulty=data.difficulty,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.put("/{entry_id}", response_model=KnowledgeEntryResponse)
def update_entry(
    entry_id: str,
    data: KnowledgeEntryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a knowledge entry. Only the creator can update; system presets cannot be modified."""
    entry = db.query(KnowledgeEntry).filter(KnowledgeEntry.id == entry_id).first()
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
    """Delete a knowledge entry. Only the creator can delete; system presets cannot be deleted."""
    entry = db.query(KnowledgeEntry).filter(KnowledgeEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    if entry.user_id is None:
        raise HTTPException(status_code=403, detail="System preset entries cannot be deleted")
    if str(entry.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="You can only delete your own entries")

    db.delete(entry)
    db.commit()
    return None
