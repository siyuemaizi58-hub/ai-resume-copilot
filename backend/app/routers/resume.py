import os
import tempfile
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import UserExperience, GeneratedResume, JDAnalysis
from ..schemas.schemas import (
    UserExperienceRequest,
    UserExperienceResponse,
    ResumeGenerateRequest,
    ResumeResponse,
)
from ..services.ai_service import generate_resume, parse_resume_file

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post("/experience", response_model=UserExperienceResponse)
def save_experience(req: UserExperienceRequest, db: Session = Depends(get_db)):
    exp = UserExperience(
        education=[e.model_dump() for e in req.education],
        projects=[p.model_dump() for p in req.projects],
        skills=req.skills,
        internships=[i.model_dump() for i in req.internships],
        raw_text=req.raw_text,
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


@router.post("/upload-file", response_model=UserExperienceResponse)
async def upload_resume_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    filename = file.filename or ""
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    if ext not in ("pdf", "docx", "doc"):
        raise HTTPException(status_code=400, detail="Only PDF and Word (.docx/.doc) files are supported")

    suffix = f".{ext}"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        extracted_text = parse_resume_file(tmp_path, filename)
    finally:
        os.unlink(tmp_path)

    exp = UserExperience(
        education=[],
        projects=[],
        skills=[],
        internships=[],
        raw_text=extracted_text,
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


# Keep old endpoint for backward compatibility
@router.post("/upload-pdf", response_model=UserExperienceResponse)
async def upload_pdf_resume(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Legacy endpoint: accepts PDF and Word files."""
    return await upload_resume_file(file, db)


@router.post("/generate", response_model=ResumeResponse)
def generate_resume_endpoint(req: ResumeGenerateRequest, db: Session = Depends(get_db)):
    jd = db.query(JDAnalysis).filter(JDAnalysis.id == req.jd_analysis_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="JD analysis not found")

    exp = db.query(UserExperience).filter(UserExperience.id == req.user_experience_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="User experience not found")

    jd_info = {
        "job_title": jd.job_title,
        "tech_stack": jd.tech_stack,
        "required_skills": jd.required_skills,
        "bonus_skills": jd.bonus_skills,
        "keywords": jd.keywords,
    }
    exp_info = {
        "education": exp.education,
        "projects": exp.projects,
        "skills": exp.skills,
        "internships": exp.internships,
        "raw_text": exp.raw_text,
    }

    try:
        result = generate_resume(jd_info, exp_info)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resume generation failed: {str(e)}")

    resume = GeneratedResume(
        jd_analysis_id=jd.id,
        user_experience_id=exp.id,
        self_evaluation=result.get("self_evaluation"),
        skill_stack=result.get("skill_stack"),
        optimized_projects=result.get("optimized_projects"),
        full_resume=result.get("full_resume"),
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(resume_id: str, db: Session = Depends(get_db)):
    resume = db.query(GeneratedResume).filter(GeneratedResume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume


@router.get("/experience/{exp_id}", response_model=UserExperienceResponse)
def get_experience(exp_id: str, db: Session = Depends(get_db)):
    exp = db.query(UserExperience).filter(UserExperience.id == exp_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="Experience not found")
    return exp
