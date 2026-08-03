import json
import os
import tempfile
from urllib.parse import quote
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.models import UserExperience, GeneratedResume, JDAnalysis, User, Project
from ..schemas.schemas import (
    UserExperienceRequest,
    UserExperienceResponse,
    ResumeGenerateRequest,
    ResumeResponse,
)
from ..services.ai_service import generate_resume, parse_pdf_text
from ..services.auth_service import increment_stat
from ..services.resume_export import generate_resume_docx
from ..auth.dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post("/experience", response_model=UserExperienceResponse)
def save_experience(
    req: UserExperienceRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Save user experience manually."""
    exp = UserExperience(
        user_id=current_user.id if current_user else None,
        education=[e.model_dump() for e in req.education],
        projects=[p.model_dump() for p in req.projects],
        skills=req.skills,
        internships=[i.model_dump() for i in req.internships],
        raw_text=req.raw_text,
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)

    # Auto-link to project
    if req.project_id:
        project = db.query(Project).filter(Project.id == req.project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.user_experience_id = exp.id
                db.commit()

    return exp


@router.post("/upload-pdf", response_model=UserExperienceResponse)
async def upload_pdf_resume(
    file: UploadFile = File(...),
    project_id: str | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Upload a PDF resume and extract text."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        extracted_text = parse_pdf_text(tmp_path)
    finally:
        os.unlink(tmp_path)

    exp = UserExperience(
        user_id=current_user.id if current_user else None,
        education=[],
        projects=[],
        skills=[],
        internships=[],
        raw_text=extracted_text,
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)

    # Auto-link to project
    if project_id:
        project = db.query(Project).filter(Project.id == project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.user_experience_id = exp.id
                db.commit()

    return exp


@router.post("/generate", response_model=ResumeResponse)
def generate_resume_endpoint(
    req: ResumeGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Generate an optimized resume based on JD and user experience."""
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
        user_id=current_user.id if current_user else None,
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

    if current_user:
        increment_stat(db, current_user.id, "resume_count")

    # Auto-link to project
    if req.project_id:
        project = db.query(Project).filter(Project.id == req.project_id).first()
        if project:
            if not current_user or not project.user_id or str(project.user_id) == str(current_user.id):
                project.resume_id = resume.id
                db.commit()

    return resume


@router.get("/{resume_id}/export-docx")
def export_resume_docx(
    resume_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Export a generated resume as a professional .docx file."""
    try:
        resume = db.query(GeneratedResume).filter(GeneratedResume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")

        # Gather data from resume and linked user experience
        exp = resume.user_experience

        # Determine display name
        full_name = ""
        if current_user:
            full_name = current_user.username

        # Determine job title and JD keywords for smart export
        job_title = ""
        jd_keywords = []
        jd = resume.jd_analysis
        if jd:
            job_title = jd.job_title or ""
            jd_keywords = (jd.keywords or []) + (jd.tech_stack or []) + (jd.required_skills or [])

        # Extract contact info from profile
        phone = ""
        email = current_user.email if current_user else ""
        github = ""

        # Gather structured data
        education = exp.education if exp else []
        user_projects = exp.projects if exp else []
        skills_list = resume.skill_stack or (exp.skills if exp else [])
        internships = exp.internships if exp else []

        # Use optimized projects when available
        opt_projects = resume.optimized_projects or []
        eval_text = resume.self_evaluation or ""

        buffer = generate_resume_docx(
            full_name=full_name,
            job_title=job_title,
            phone=phone,
            email=email,
            github=github,
            education=education,
            projects=user_projects,
            skills=skills_list,
            internships=internships,
            awards=None,
            self_evaluation=eval_text,
            optimized_projects=opt_projects,
            jd_keywords=jd_keywords,
        )

        # Build clean filename with RFC 5987 encoding for non-ASCII characters
        safe_name = full_name.replace(" ", "_") if full_name else "resume"
        safe_job = job_title.replace(" ", "_").replace("/", "_") if job_title else ""
        raw_filename = f"{safe_name}_{safe_job}_简历.docx".strip("_").replace("__", "_")
        # RFC 5987: HTTP headers must be Latin-1, so encode UTF-8 filename
        encoded_filename = quote(raw_filename, safe="")
        ascii_fallback = "resume.docx"

        return StreamingResponse(
            buffer,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={
                "Content-Disposition": f"attachment; filename=\"{ascii_fallback}\"; filename*=UTF-8''{encoded_filename}"
            },
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get a generated resume by ID."""
    resume = db.query(GeneratedResume).filter(GeneratedResume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume


@router.get("/experience/{exp_id}", response_model=UserExperienceResponse)
def get_experience(
    exp_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get user experience by ID."""
    exp = db.query(UserExperience).filter(UserExperience.id == exp_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="Experience not found")
    return exp
