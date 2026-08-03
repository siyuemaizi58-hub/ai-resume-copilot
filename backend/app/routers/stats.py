"""Stats routes: user's AI usage statistics."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import User
from ..schemas.schemas import StatsResponse
from ..services.auth_service import get_or_create_stats
from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/api/stats", tags=["Stats"])


@router.get("", response_model=StatsResponse)
def get_stats(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get current user's AI usage statistics."""
    stats = get_or_create_stats(db, user.id)
    return StatsResponse.model_validate(stats)
