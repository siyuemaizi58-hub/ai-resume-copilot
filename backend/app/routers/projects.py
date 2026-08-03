from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models.models import Project, User
from ..schemas.schemas import (
    ProjectCreateRequest,
    ProjectUpdateRequest,
    ProjectSummaryResponse,
    ProjectDetailResponse,
)
from ..auth.dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/projects", tags=["Projects"])


def _auto_link(db: Session, project_id: str, current_user: User | None, **fields):
    """Link newly created resources to a project. Raises 404 if project not found."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if current_user and project.user_id and str(project.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your project")

    for attr, value in fields.items():
        if hasattr(project, attr) and value is not None:
            setattr(project, attr, value)

    db.commit()
    return project


@router.post("", response_model=ProjectDetailResponse)
def create_project(
    req: ProjectCreateRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Create a new job-seeking project."""
    project = Project(
        user_id=current_user.id if current_user else None,
        name=req.name,
        description=req.description,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.get("", response_model=list[ProjectSummaryResponse])
def list_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all projects for the current user with inline summaries."""
    projects = (
        db.query(Project)
        .options(
            joinedload(Project.jd_analysis),
            joinedload(Project.match),
        )
        .filter(Project.user_id == current_user.id)
        .order_by(Project.updated_at.desc())
        .all()
    )

    result = []
    for p in projects:
        result.append({
            "id": p.id,
            "name": p.name,
            "description": p.description,
            "status": p.status,
            "jd_analysis_id": p.jd_analysis_id,
            "resume_id": p.resume_id,
            "match_id": p.match_id,
            "interview_id": p.interview_id,
            "created_at": p.created_at,
            "updated_at": p.updated_at,
            "job_title": p.jd_analysis.job_title if p.jd_analysis else None,
            "match_score": p.match.match_score if p.match else None,
        })
    return result


@router.get("/{project_id}", response_model=ProjectDetailResponse)
def get_project(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Get full project details with all nested related data."""
    project = (
        db.query(Project)
        .options(
            joinedload(Project.jd_analysis),
            joinedload(Project.user_experience),
            joinedload(Project.resume),
            joinedload(Project.match),
            joinedload(Project.interview),
        )
        .filter(Project.id == project_id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.put("/{project_id}", response_model=ProjectDetailResponse)
def update_project(
    project_id: str,
    req: ProjectUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a project's name, description, or status."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.user_id and str(project.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your project")

    if req.name is not None:
        project.name = req.name
    if req.description is not None:
        project.description = req.description
    if req.status is not None:
        project.status = req.status

    db.commit()
    db.refresh(project)
    return project


@router.delete("/{project_id}")
def delete_project(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a project (does not delete linked analyses)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.user_id and str(project.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not your project")

    db.delete(project)
    db.commit()
    return {"detail": "Project deleted"}
