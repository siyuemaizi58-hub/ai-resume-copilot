from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import JDAnalysis, User, Project
from ..schemas.schemas import JDAnalysisRequest, JDAnalysisResponse
from ..services.ai_service import analyze_jd
from ..services.auth_service import increment_stat
from ..auth.dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/jd", tags=["JD Analysis"])


@router.post("/analyze", response_model=JDAnalysisResponse)
def analyze_jd_endpoint(
    req: JDAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Analyze a job description and extract key information."""
    try:
        result = analyze_jd(req.jd_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    jd = JDAnalysis(
        user_id=current_user.id if current_user else None,
        raw_jd=req.jd_text,
        job_title=result.get("job_title"),
        tech_stack=result.get("tech_stack"),
        required_skills=result.get("required_skills"),
        bonus_skills=result.get("bonus_skills"),
        keywords=result.get("keywords"),
    )
    db.add(jd)
    db.commit()
    db.refresh(jd)

    if current_user:
        increment_stat(db, current_user.id, "jd_count")

    # Auto-link to project
    if req.project_id:
        project = db.query(Project).filter(Project.id == req.project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.jd_analysis_id = jd.id
                db.commit()

    return jd


@router.get("/{jd_id}", response_model=JDAnalysisResponse)
def get_jd_analysis(
    jd_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get a previously analyzed JD by ID."""
    jd = db.query(JDAnalysis).filter(JDAnalysis.id == jd_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="JD analysis not found")
    return jd


@router.get("/", response_model=list[JDAnalysisResponse])
def list_jd_analyses(
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """List JD analyses. If logged in, shows user's own. Otherwise shows all public."""
    q = db.query(JDAnalysis)
    if current_user:
        q = q.filter(JDAnalysis.user_id == current_user.id)
    return q.order_by(JDAnalysis.created_at.desc()).all()
