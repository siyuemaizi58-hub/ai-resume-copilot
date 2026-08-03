"""Chat routes: AI career advisor with chat history."""
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import User, ChatHistory
from ..schemas.schemas import ChatMessageRequest, ChatHistoryItem
from ..services.ai_service import _call_llm
from ..services.auth_service import increment_stat
from ..auth.dependencies import get_current_user, get_optional_user

router = APIRouter(prefix="/api/chat", tags=["Chat"])

CAREER_ADVISOR_PROMPT = """你是一位资深的AI职业顾问。请用中文回答用户的职业相关问题。
回答要求：
1. 专业、具体、有建设性
2. 结合当前就业市场趋势
3. 提供可操作的建议
4. 如果用户提供简历或JD相关信息，给出针对性建议"""


@router.post("/send")
def send_chat_message(
    req: ChatMessageRequest,
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Send a message to the AI career advisor. Works for guests and logged-in users."""
    session_id = req.session_id or str(uuid.uuid4())

    # Save user message (only if logged in)
    if user:
        user_msg = ChatHistory(
            user_id=user.id,
            session_id=session_id,
            role="user",
            content=req.message,
        )
        db.add(user_msg)

    # Get AI response
    try:
        ai_response = _call_llm(CAREER_ADVISOR_PROMPT, req.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

    # Save assistant message (only if logged in)
    if user:
        assistant_msg = ChatHistory(
            user_id=user.id,
            session_id=session_id,
            role="assistant",
            content=ai_response,
        )
        db.add(assistant_msg)
        db.commit()

        # Update stats
        increment_stat(db, user.id, "chat_count")

    return {
        "session_id": session_id,
        "message": ai_response,
    }


@router.get("/sessions")
def list_chat_sessions(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List distinct chat sessions for the current user."""
    from sqlalchemy import distinct
    sessions = (
        db.query(ChatHistory.session_id, ChatHistory.created_at)
        .filter(ChatHistory.user_id == user.id, ChatHistory.role == "user")
        .distinct(ChatHistory.session_id)
        .order_by(ChatHistory.created_at.desc())
        .limit(50)
        .all()
    )
    # Get first message of each session as title
    result = []
    for s in sessions:
        first_msg = (
            db.query(ChatHistory)
            .filter(
                ChatHistory.user_id == user.id,
                ChatHistory.session_id == s[0],
                ChatHistory.role == "user",
            )
            .order_by(ChatHistory.created_at)
            .first()
        )
        result.append({
            "session_id": str(s[0]),
            "title": (first_msg.content[:80] + "...") if first_msg else "New Chat",
            "created_at": s[1].isoformat() if s[1] else None,
        })
    return result
