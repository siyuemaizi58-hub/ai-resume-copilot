"""Database initialization script.
Run: python init_db.py
"""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine, Base
from app.models.models import (
    JDAnalysis,
    UserExperience,
    GeneratedResume,
    MatchAnalysis,
    InterviewSession,
)


def init_db():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ All tables created successfully!")


if __name__ == "__main__":
    init_db()
