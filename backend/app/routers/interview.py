from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import InterviewSession, JDAnalysis, GeneratedResume
from ..schemas.schemas import InterviewRequest, InterviewResponse
from ..services.ai_service import generate_interview

router = APIRouter(prefix="/api/interview", tags=["Mock Interview"])


@router.post("/generate", response_model=InterviewResponse)
def generate_interview_endpoint(req: InterviewRequest, db: Session = Depends(get_db)):
    jd = db.query(JDAnalysis).filter(JDAnalysis.id == req.jd_analysis_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="JD analysis not found")

    resume = db.query(GeneratedResume).filter(GeneratedResume.id == req.resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    jd_info = {
        "job_title": jd.job_title,
        "tech_stack": jd.tech_stack,
        "required_skills": jd.required_skills,
        "bonus_skills": jd.bonus_skills,
        "keywords": jd.keywords,
    }
    resume_info = {
        "self_evaluation": resume.self_evaluation,
        "skill_stack": resume.skill_stack,
        "optimized_projects": resume.optimized_projects,
        "full_resume": resume.full_resume,
    }

    try:
        result = generate_interview(jd_info, resume_info)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Interview generation failed: {str(e)}")

    session = InterviewSession(
        jd_analysis_id=jd.id,
        resume_id=resume.id,
        tech_questions=result.get("tech_questions"),
        project_questions=result.get("project_questions"),
        deep_questions=result.get("deep_questions"),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/{session_id}", response_model=InterviewResponse)
def get_interview(session_id: str, db: Session = Depends(get_db)):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session
