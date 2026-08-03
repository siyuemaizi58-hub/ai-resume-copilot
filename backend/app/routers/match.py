from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import MatchAnalysis, JDAnalysis, GeneratedResume, User, Project
from ..schemas.schemas import MatchAnalysisRequest, MatchAnalysisResponse
from ..services.ai_service import analyze_match
from ..services.auth_service import increment_stat
from ..auth.dependencies import get_optional_user

router = APIRouter(prefix="/api/match", tags=["Match Analysis"])


@router.post("/analyze", response_model=MatchAnalysisResponse)
def analyze_match_endpoint(
    req: MatchAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Analyze the match between a JD and a generated resume."""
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
    }

    try:
        result = analyze_match(jd_info, resume_info)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Match analysis failed: {str(e)}")

    match = MatchAnalysis(
        user_id=current_user.id if current_user else None,
        jd_analysis_id=jd.id,
        resume_id=resume.id,
        match_score=result.get("match_score"),
        advantage_skills=result.get("advantage_skills"),
        missing_skills=result.get("missing_skills"),
        optimization_tips=result.get("optimization_tips"),
    )
    db.add(match)
    db.commit()
    db.refresh(match)

    if current_user:
        increment_stat(db, current_user.id, "match_count")

    # Auto-link to project
    if req.project_id:
        project = db.query(Project).filter(Project.id == req.project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.match_id = match.id
                db.commit()

    return match


@router.get("/{match_id}", response_model=MatchAnalysisResponse)
def get_match(
    match_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get a match analysis by ID."""
    match = db.query(MatchAnalysis).filter(MatchAnalysis.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match analysis not found")
    return match
