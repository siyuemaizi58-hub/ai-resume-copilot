from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from uuid import UUID


# ══════════════════════════════════════════════════════════════
# Auth
# ══════════════════════════════════════════════════════════════

class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=64)
    email: str = Field(..., max_length=256)
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserBriefResponse"


class RefreshRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=6, max_length=128)


class UserBriefResponse(BaseModel):
    id: UUID
    username: str
    email: str
    role: str
    created_at: datetime
    last_login_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# Profile
# ══════════════════════════════════════════════════════════════

class ProfileResponse(BaseModel):
    id: UUID
    username: str
    email: str
    role: str
    created_at: datetime
    last_login_at: Optional[datetime] = None
    stats: Optional["StatsResponse"] = None

    class Config:
        from_attributes = True


class ProfileUpdateRequest(BaseModel):
    username: Optional[str] = Field(None, min_length=2, max_length=64)


# ══════════════════════════════════════════════════════════════
# Stats
# ══════════════════════════════════════════════════════════════

class StatsResponse(BaseModel):
    total_api_calls: int = 0
    jd_count: int = 0
    resume_count: int = 0
    match_count: int = 0
    interview_count: int = 0
    chat_count: int = 0

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# Chat History
# ══════════════════════════════════════════════════════════════

class ChatMessageRequest(BaseModel):
    session_id: Optional[str] = None
    message: str


class ChatHistoryItem(BaseModel):
    id: UUID
    session_id: UUID
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# JD Analysis (existing, with optional user_id)
# ══════════════════════════════════════════════════════════════

class JDAnalysisRequest(BaseModel):
    jd_text: str
    project_id: Optional[str] = None


class JDAnalysisResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    job_title: Optional[str]
    tech_stack: Optional[list[str]]
    required_skills: Optional[list[str]]
    bonus_skills: Optional[list[str]]
    keywords: Optional[list[str]]
    created_at: datetime

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# User Experience (existing)
# ══════════════════════════════════════════════════════════════

class EducationItem(BaseModel):
    school: str = ""
    degree: str = ""
    major: str = ""
    start: str = ""
    end: str = ""
    gpa: str = ""


class ProjectItem(BaseModel):
    name: str = ""
    role: str = ""
    description: str = ""
    tech_stack: str = ""
    start: str = ""
    end: str = ""


class InternshipItem(BaseModel):
    company: str = ""
    role: str = ""
    description: str = ""
    start: str = ""
    end: str = ""


class UserExperienceRequest(BaseModel):
    education: list[EducationItem] = []
    projects: list[ProjectItem] = []
    skills: list[str] = []
    internships: list[InternshipItem] = []
    raw_text: Optional[str] = None
    project_id: Optional[str] = None


class UserExperienceResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    education: Optional[list[dict]]
    projects: Optional[list[dict]]
    skills: Optional[list[str]]
    internships: Optional[list[dict]]
    raw_text: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# Resume Generation (existing)
# ══════════════════════════════════════════════════════════════

class ResumeGenerateRequest(BaseModel):
    jd_analysis_id: str
    user_experience_id: str
    project_id: Optional[str] = None


class ResumeResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    jd_analysis_id: UUID
    user_experience_id: UUID
    self_evaluation: Optional[str]
    skill_stack: Optional[list[str]]
    optimized_projects: Optional[list[dict]]
    full_resume: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# Match Analysis (existing)
# ══════════════════════════════════════════════════════════════

class MatchAnalysisRequest(BaseModel):
    jd_analysis_id: str
    resume_id: str
    project_id: Optional[str] = None


class MatchAnalysisResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    match_score: Optional[int]
    advantage_skills: Optional[list[str]]
    missing_skills: Optional[list[str]]
    optimization_tips: Optional[list[str]]
    created_at: datetime

    class Config:
        from_attributes = True


# ══════════════════════════════════════════════════════════════
# Interview (existing)
# ══════════════════════════════════════════════════════════════

class InterviewRequest(BaseModel):
    jd_analysis_id: str
    resume_id: str
    project_id: Optional[str] = None


class QAItem(BaseModel):
    question: str
    answer_hint: str


class InterviewResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    tech_questions: Optional[list[dict]]
    project_questions: Optional[list[dict]]
    deep_questions: Optional[list[dict]]
    created_at: datetime

    class Config:
        from_attributes = True


class EvaluateAnswerRequest(BaseModel):
    question: str
    answer: str
    jd_analysis_id: str


class EvaluateAnswerResponse(BaseModel):
    score: int
    feedback: str
    strength: str
    improvement: str


# ══════════════════════════════════════════════════════════════
# ══════════════════════════════════════════════════════════════
# Knowledge Base
# ══════════════════════════════════════════════════════════════

class KnowledgeEntryCreate(BaseModel):
    category: str = Field(..., min_length=1, max_length=64)
    question: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    tags: list[str] = []
    difficulty: str = Field("中级", pattern=r"^(初级|中级|高级)$")


class KnowledgeEntryUpdate(BaseModel):
    category: Optional[str] = Field(None, min_length=1, max_length=64)
    question: Optional[str] = Field(None, min_length=1)
    answer: Optional[str] = Field(None, min_length=1)
    tags: Optional[list[str]] = None
    difficulty: Optional[str] = Field(None, pattern=r"^(初级|中级|高级)$")


class KnowledgeEntryResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    category: str
    question: str
    answer: str
    tags: list[str]
    difficulty: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class KnowledgeEntryListResponse(BaseModel):
    entries: list[KnowledgeEntryResponse]
    total: int
    categories: list[dict]  # [{name: "JavaScript", count: 12}, ...]


# ══════════════════════════════════════════════════════════════
# Interview Questions
# ══════════════════════════════════════════════════════════════

class InterviewQuestionCreate(BaseModel):
    company: str = Field(..., min_length=1, max_length=64)
    category: str = Field(..., min_length=1, max_length=64)
    question: str = Field(..., min_length=1)
    answer: str = Field(..., min_length=1)
    tags: list[str] = []
    difficulty: str = Field("中级", pattern=r"^(初级|中级|高级)$")
    source: Optional[str] = None


class InterviewQuestionUpdate(BaseModel):
    company: Optional[str] = Field(None, min_length=1, max_length=64)
    category: Optional[str] = Field(None, min_length=1, max_length=64)
    question: Optional[str] = Field(None, min_length=1)
    answer: Optional[str] = Field(None, min_length=1)
    tags: Optional[list[str]] = None
    difficulty: Optional[str] = Field(None, pattern=r"^(初级|中级|高级)$")
    source: Optional[str] = None


class InterviewQuestionResponse(BaseModel):
    id: UUID
    user_id: Optional[UUID] = None
    company: str
    category: str
    question: str
    answer: str
    tags: list[str]
    difficulty: str
    source: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class InterviewQuestionListResponse(BaseModel):
    entries: list[InterviewQuestionResponse]
    total: int
    companies: list[dict]
    categories: list[dict]


# Project — Workflow Orchestration
# ══════════════════════════════════════════════════════════════

class ProjectCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=256)
    description: Optional[str] = None


class ProjectUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=256)
    description: Optional[str] = None
    status: Optional[str] = None  # active | completed | archived


class ProjectSummaryResponse(BaseModel):
    """Lightweight project list item."""
    id: UUID
    name: str
    description: Optional[str] = None
    status: str
    jd_analysis_id: Optional[UUID] = None
    resume_id: Optional[UUID] = None
    match_id: Optional[UUID] = None
    interview_id: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    # Inline summaries for card display
    job_title: Optional[str] = None
    match_score: Optional[int] = None

    class Config:
        from_attributes = True


class ProjectDetailResponse(BaseModel):
    """Full project with nested related objects."""
    id: UUID
    name: str
    description: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    jd_analysis: Optional[JDAnalysisResponse] = None
    user_experience: Optional[UserExperienceResponse] = None
    resume: Optional[ResumeResponse] = None
    match: Optional[MatchAnalysisResponse] = None
    interview: Optional[InterviewResponse] = None

    class Config:
        from_attributes = True


