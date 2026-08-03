from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..services.ai_service import career_chat

router = APIRouter(prefix="/api", tags=["Career Chat"])


class CareerChatRequest(BaseModel):
    message: str


class CareerChatResponse(BaseModel):
    reply: str


@router.post("/career-chat", response_model=CareerChatResponse)
def chat_with_advisor(req: CareerChatRequest):
    """AI career advisor chat endpoint."""
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    try:
        reply = career_chat(req.message.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI advisor error: {str(e)}")
    return CareerChatResponse(reply=reply)
