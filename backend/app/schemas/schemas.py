from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class JDAnalysisRequest(BaseModel):
    jd_text: str


class JDAnalysisResponse(BaseModel):
    id: str
    job_title: Optional[str]
    tech_stack: Optional[list[str]]
    required_skills: Optional[list[str]]
    bonus_skills: Optional[list[str]]
    keywords: Optional[list[str]]
    created_at: datetime

    class Config:
        from_attributes = True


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


class UserExperienceResponse(BaseModel):
    id: str
    education: Optional[list[dict]]
    projects: Optional[list[dict]]
    skills: Optional[list[str]]
    internships: Optional[list[dict]]
    raw_text: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class ResumeGenerateRequest(BaseModel):
    jd_analysis_id: str
    user_experience_id: str


class ResumeResponse(BaseModel):
    id: str
    jd_analysis_id: str
    user_experience_id: str
    self_evaluation: Optional[str]
    skill_stack: Optional[list[str]]
    optimized_projects: Optional[list[dict]]
    full_resume: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class MatchAnalysisRequest(BaseModel):
    jd_analysis_id: str
    resume_id: str


class MatchAnalysisResponse(BaseModel):
    id: str
    match_score: Optional[int]
    advantage_skills: Optional[list[str]]
    missing_skills: Optional[list[str]]
    optimization_tips: Optional[list[str]]
    created_at: datetime

    class Config:
        from_attributes = True


class InterviewRequest(BaseModel):
    jd_analysis_id: str
    resume_id: str


class QAItem(BaseModel):
    question: str
    answer_hint: str


class InterviewResponse(BaseModel):
    id: str
    tech_questions: Optional[list[dict]]
    project_questions: Optional[list[dict]]
    deep_questions: Optional[list[dict]]
    created_at: datetime

    class Config:
        from_attributes = True
