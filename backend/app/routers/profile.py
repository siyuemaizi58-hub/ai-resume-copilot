"""Profile routes: view and update user profile."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import User
from ..schemas.schemas import ProfileResponse, ProfileUpdateRequest, StatsResponse
from ..services.auth_service import get_or_create_stats
from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.get("", response_model=ProfileResponse)
def get_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get current user's profile with stats."""
    stats = get_or_create_stats(db, user.id)
    return ProfileResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        role=user.role,
        created_at=user.created_at,
        last_login_at=user.last_login_at,
        stats=StatsResponse.model_validate(stats) if stats else None,
    )


@router.put("", response_model=ProfileResponse)
def update_profile(
    req: ProfileUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update current user's profile (username only for now)."""
    if req.username:
        existing = db.query(User).filter(
            User.username == req.username, User.id != user.id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")
        user.username = req.username
        db.commit()
        db.refresh(user)

    stats = get_or_create_stats(db, user.id)
    return ProfileResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        role=user.role,
        created_at=user.created_at,
        last_login_at=user.last_login_at,
        stats=StatsResponse.model_validate(stats) if stats else None,
    )
