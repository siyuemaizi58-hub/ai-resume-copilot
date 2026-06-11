from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import JDAnalysis
from ..schemas.schemas import JDAnalysisRequest, JDAnalysisResponse
from ..services.ai_service import analyze_jd

router = APIRouter(prefix="/api/jd", tags=["JD Analysis"])


@router.post("/analyze", response_model=JDAnalysisResponse)
def analyze_jd_endpoint(req: JDAnalysisRequest, db: Session = Depends(get_db)):
    try:
        result = analyze_jd(req.jd_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    jd = JDAnalysis(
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
    return jd


@router.get("/{jd_id}", response_model=JDAnalysisResponse)
def get_jd_analysis(jd_id: str, db: Session = Depends(get_db)):
    jd = db.query(JDAnalysis).filter(JDAnalysis.id == jd_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="JD analysis not found")
    return jd


@router.get("/", response_model=list[JDAnalysisResponse])
def list_jd_analyses(db: Session = Depends(get_db)):
    return db.query(JDAnalysis).order_by(JDAnalysis.created_at.desc()).all()
