import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Integer, Float, DateTime, JSON, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from ..database import Base


# ══════════════════════════════════════════════════════════════
# User & Auth
# ══════════════════════════════════════════════════════════════

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(64), unique=True, nullable=False, index=True)
    email = Column(String(256), unique=True, nullable=False, index=True)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(16), default="user")  # 'user' | 'admin'
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login_at = Column(DateTime, nullable=True)
    reset_token = Column(String(256), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)

    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    chat_history = relationship("ChatHistory", back_populates="user", cascade="all, delete-orphan")
    stats = relationship("UserStats", back_populates="user", uselist=False, cascade="all, delete-orphan")


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(512), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="refresh_tokens")


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_id = Column(UUID(as_uuid=True), default=uuid.uuid4)  # conversation session grouping
    role = Column(String(16), nullable=False)  # 'user' | 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_history")


class UserStats(Base):
    __tablename__ = "user_stats"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    total_api_calls = Column(Integer, default=0)
    jd_count = Column(Integer, default=0)
    resume_count = Column(Integer, default=0)
    match_count = Column(Integer, default=0)
    interview_count = Column(Integer, default=0)
    chat_count = Column(Integer, default=0)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="stats")


# ══════════════════════════════════════════════════════════════
# Business Models (existing, with user_id added for history)
# ══════════════════════════════════════════════════════════════

class JDAnalysis(Base):
    __tablename__ = "jd_analyses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    raw_jd = Column(Text, nullable=False)
    job_title = Column(String(256))
    tech_stack = Column(JSON)
    required_skills = Column(JSON)
    bonus_skills = Column(JSON)
    keywords = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    resumes = relationship("GeneratedResume", back_populates="jd_analysis")
    matches = relationship("MatchAnalysis", back_populates="jd_analysis")
    interviews = relationship("InterviewSession", back_populates="jd_analysis")


class UserExperience(Base):
    __tablename__ = "user_experiences"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    education = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    skills = Column(JSON, default=list)
    internships = Column(JSON, default=list)
    raw_text = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    resumes = relationship("GeneratedResume", back_populates="user_experience")


class GeneratedResume(Base):
    __tablename__ = "generated_resumes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    jd_analysis_id = Column(UUID(as_uuid=True), ForeignKey("jd_analyses.id"), nullable=False)
    user_experience_id = Column(UUID(as_uuid=True), ForeignKey("user_experiences.id"), nullable=False)
    self_evaluation = Column(Text)
    skill_stack = Column(JSON)
    optimized_projects = Column(JSON)
    full_resume = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    jd_analysis = relationship("JDAnalysis", back_populates="resumes")
    user_experience = relationship("UserExperience", back_populates="resumes")
    matches = relationship("MatchAnalysis", back_populates="resume")
    interviews = relationship("InterviewSession", back_populates="resume")


class MatchAnalysis(Base):
    __tablename__ = "match_analyses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    jd_analysis_id = Column(UUID(as_uuid=True), ForeignKey("jd_analyses.id"), nullable=False)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("generated_resumes.id"), nullable=False)
    match_score = Column(Integer)
    advantage_skills = Column(JSON)
    missing_skills = Column(JSON)
    optimization_tips = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    jd_analysis = relationship("JDAnalysis", back_populates="matches")
    resume = relationship("GeneratedResume", back_populates="matches")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    jd_analysis_id = Column(UUID(as_uuid=True), ForeignKey("jd_analyses.id"), nullable=False)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("generated_resumes.id"), nullable=False)
    tech_questions = Column(JSON)
    project_questions = Column(JSON)
    deep_questions = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    jd_analysis = relationship("JDAnalysis", back_populates="interviews")
    resume = relationship("GeneratedResume", back_populates="interviews")


# ══════════════════════════════════════════════════════════════
# Project — Workflow Orchestration
# ══════════════════════════════════════════════════════════════

class KnowledgeEntry(Base):
    """Technical interview knowledge base entry — system-preset or user-created."""
    __tablename__ = "knowledge_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    category = Column(String(64), nullable=False, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    tags = Column(JSON, default=list)
    difficulty = Column(String(16), default="中级")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])


class InterviewQuestion(Base):
    """Interview questions from real company interviews (sourced from Niuke)."""
    __tablename__ = "interview_questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    company = Column(String(64), nullable=False, index=True)
    category = Column(String(64), nullable=False, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    tags = Column(JSON, default=list)
    difficulty = Column(String(16), default="中级")
    source = Column(String(512), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])


class Project(Base):
    __tablename__ = "projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String(256), nullable=False)
    description = Column(Text, nullable=True)

    # Linked workflow resources — filled progressively
    jd_analysis_id = Column(UUID(as_uuid=True), ForeignKey("jd_analyses.id", ondelete="SET NULL"), nullable=True)
    user_experience_id = Column(UUID(as_uuid=True), ForeignKey("user_experiences.id", ondelete="SET NULL"), nullable=True)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("generated_resumes.id", ondelete="SET NULL"), nullable=True)
    match_id = Column(UUID(as_uuid=True), ForeignKey("match_analyses.id", ondelete="SET NULL"), nullable=True)
    interview_id = Column(UUID(as_uuid=True), ForeignKey("interview_sessions.id", ondelete="SET NULL"), nullable=True)

    status = Column(String(32), default="active")  # active | completed | archived
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    jd_analysis = relationship("JDAnalysis", foreign_keys=[jd_analysis_id])
    user_experience = relationship("UserExperience", foreign_keys=[user_experience_id])
    resume = relationship("GeneratedResume", foreign_keys=[resume_id])
    match = relationship("MatchAnalysis", foreign_keys=[match_id])
    interview = relationship("InterviewSession", foreign_keys=[interview_id])
