import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: create tables if they don't exist. Shutdown: dispose engine."""
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified/created.")
    except Exception as e:
        logger.warning(f"Could not connect to database on startup: {e}")
        logger.warning("App will start but DB operations will fail until DB is available.")
    yield
    engine.dispose()


app = FastAPI(
    title="AI Resume Copilot",
    description="基于大模型的智能求职助手 API — SaaS Edition",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS - allow frontend dev server and production URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "https://frontend-romance-s-projects.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers — auth first so they appear first in docs
from .routers import auth, profile, history, stats, chat
from .routers import jd_analysis, resume, match, interview, projects, knowledge, interview_questions

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(history.router)
app.include_router(stats.router)
app.include_router(chat.router)
app.include_router(jd_analysis.router)
app.include_router(resume.router)
app.include_router(match.router)
app.include_router(interview.router)
app.include_router(projects.router)
app.include_router(knowledge.router)
app.include_router(interview_questions.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "AI Resume Copilot", "version": "2.0.0"}
