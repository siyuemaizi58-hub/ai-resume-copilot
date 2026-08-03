from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import InterviewSession, JDAnalysis, GeneratedResume, User, Project
from ..schemas.schemas import (
    InterviewRequest, InterviewResponse,
    EvaluateAnswerRequest, EvaluateAnswerResponse,
)
from ..services.ai_service import generate_interview, evaluate_answer
from ..services.auth_service import increment_stat
from ..auth.dependencies import get_optional_user

router = APIRouter(prefix="/api/interview", tags=["Mock Interview"])


@router.post("/generate", response_model=InterviewResponse)
def generate_interview_endpoint(
    req: InterviewRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Generate mock interview questions based on JD and resume."""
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
        user_id=current_user.id if current_user else None,
        jd_analysis_id=jd.id,
        resume_id=resume.id,
        tech_questions=result.get("tech_questions"),
        project_questions=result.get("project_questions"),
        deep_questions=result.get("deep_questions"),
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    if current_user:
        increment_stat(db, current_user.id, "interview_count")

    # Auto-link to project
    if req.project_id:
        project = db.query(Project).filter(Project.id == req.project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.interview_id = session.id
                db.commit()

    return session


@router.post("/evaluate-answer", response_model=EvaluateAnswerResponse)
def evaluate_answer_endpoint(
    req: EvaluateAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Evaluate a candidate's answer to an interview question using AI."""
    jd = db.query(JDAnalysis).filter(JDAnalysis.id == req.jd_analysis_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="JD analysis not found")

    jd_info = {
        "job_title": jd.job_title,
        "tech_stack": jd.tech_stack,
        "required_skills": jd.required_skills,
        "keywords": jd.keywords,
    }

    try:
        result = evaluate_answer(req.question, req.answer, jd_info)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evaluation failed: {str(e)}")

    return EvaluateAnswerResponse(
        score=result.get("score", 0),
        feedback=result.get("feedback", ""),
        strength=result.get("strength", ""),
        improvement=result.get("improvement", ""),
    )


@router.get("/{session_id}", response_model=InterviewResponse)
def get_interview(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get an interview session by ID."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session
