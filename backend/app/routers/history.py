"""History routes: retrieve user's past analyses, resumes, matches, interviews, chat."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from ..database import get_db
from ..models.models import (
    User,
    JDAnalysis,
    GeneratedResume,
    MatchAnalysis,
    InterviewSession,
    ChatHistory,
)
from ..schemas.schemas import (
    JDAnalysisResponse,
    ResumeResponse,
    MatchAnalysisResponse,
    InterviewResponse,
    ChatHistoryItem,
)
from ..auth.dependencies import get_current_user

router = APIRouter(prefix="/api/history", tags=["History"])


@router.get("/jd", response_model=list[JDAnalysisResponse])
def get_jd_history(
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's JD analysis history."""
    return (
        db.query(JDAnalysis)
        .filter(JDAnalysis.user_id == user.id)
        .order_by(desc(JDAnalysis.created_at))
        .limit(limit)
        .all()
    )


@router.get("/resume", response_model=list[ResumeResponse])
def get_resume_history(
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's resume generation history."""
    return (
        db.query(GeneratedResume)
        .filter(GeneratedResume.user_id == user.id)
        .order_by(desc(GeneratedResume.created_at))
        .limit(limit)
        .all()
    )


@router.get("/match", response_model=list[MatchAnalysisResponse])
def get_match_history(
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's match analysis history."""
    return (
        db.query(MatchAnalysis)
        .filter(MatchAnalysis.user_id == user.id)
        .order_by(desc(MatchAnalysis.created_at))
        .limit(limit)
        .all()
    )


@router.get("/interview", response_model=list[InterviewResponse])
def get_interview_history(
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's interview history."""
    return (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == user.id)
        .order_by(desc(InterviewSession.created_at))
        .limit(limit)
        .all()
    )


@router.get("/chat", response_model=list[ChatHistoryItem])
def get_chat_history(
    session_id: str = None,
    limit: int = Query(50, ge=1, le=200),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get user's chat history, optionally filtered by session_id."""
    q = db.query(ChatHistory).filter(ChatHistory.user_id == user.id)
    if session_id:
        q = q.filter(ChatHistory.session_id == session_id)
    return q.order_by(ChatHistory.created_at).limit(limit).all()
