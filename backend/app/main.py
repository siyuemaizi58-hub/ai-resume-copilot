from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import jd_analysis, resume, match, interview, career_chat

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Resume Copilot",
    description="基于大模型的智能求职助手 API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        # Vercel deployment domains (auto-generated)
        "https://*.vercel.app",
        # Custom domain if any
    ],
    allow_origin_regex=r"https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jd_analysis.router)
app.include_router(resume.router)
app.include_router(match.router)
app.include_router(interview.router)
app.include_router(career_chat.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "AI Resume Copilot"}
