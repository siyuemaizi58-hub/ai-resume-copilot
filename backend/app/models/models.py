import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Integer, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship

from ..database import Base


class JDAnalysis(Base):
    __tablename__ = "jd_analyses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    raw_jd = Column(Text, nullable=False)
    job_title = Column(String(256))
    tech_stack = Column(JSON)
    required_skills = Column(JSON)
    bonus_skills = Column(JSON)
    keywords = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    resumes = relationship("GeneratedResume", back_populates="jd_analysis")
    matches = relationship("MatchAnalysis", back_populates="jd_analysis")
    interviews = relationship("InterviewSession", back_populates="jd_analysis")


class UserExperience(Base):
    __tablename__ = "user_experiences"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    education = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    skills = Column(JSON, default=list)
    internships = Column(JSON, default=list)
    raw_text = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    resumes = relationship("GeneratedResume", back_populates="user_experience")


class GeneratedResume(Base):
    __tablename__ = "generated_resumes"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    jd_analysis_id = Column(String(36), ForeignKey("jd_analyses.id"), nullable=False)
    user_experience_id = Column(String(36), ForeignKey("user_experiences.id"), nullable=False)
    self_evaluation = Column(Text)
    skill_stack = Column(JSON)
    optimized_projects = Column(JSON)
    full_resume = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    jd_analysis = relationship("JDAnalysis", back_populates="resumes")
    user_experience = relationship("UserExperience", back_populates="resumes")
    matches = relationship("MatchAnalysis", back_populates="resume")
    interviews = relationship("InterviewSession", back_populates="resume")


class MatchAnalysis(Base):
    __tablename__ = "match_analyses"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    jd_analysis_id = Column(String(36), ForeignKey("jd_analyses.id"), nullable=False)
    resume_id = Column(String(36), ForeignKey("generated_resumes.id"), nullable=False)
    match_score = Column(Integer)
    advantage_skills = Column(JSON)
    missing_skills = Column(JSON)
    optimization_tips = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    jd_analysis = relationship("JDAnalysis", back_populates="matches")
    resume = relationship("GeneratedResume", back_populates="matches")


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    jd_analysis_id = Column(String(36), ForeignKey("jd_analyses.id"), nullable=False)
    resume_id = Column(String(36), ForeignKey("generated_resumes.id"), nullable=False)
    tech_questions = Column(JSON)
    project_questions = Column(JSON)
    deep_questions = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)

    jd_analysis = relationship("JDAnalysis", back_populates="interviews")
    resume = relationship("GeneratedResume", back_populates="interviews")
