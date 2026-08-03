"""
Seed interview questions from interview_data.json.
Run: cd backend && python seed_interview.py
"""
import json
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal
from app.models.models import InterviewQuestion


def seed():
    json_path = os.path.join(os.path.dirname(__file__), "interview_data.json")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    db = SessionLocal()
    try:
        existing = db.query(InterviewQuestion).count()
        if existing > 0:
            print(f"Database already has {existing} interview questions. Skipping seed.")
            return

        entries = [InterviewQuestion(**item) for item in data]
        db.add_all(entries)
        db.commit()

        companies = {}
        cats = {}
        for item in data:
            c = item["company"]
            companies[c] = companies.get(c, 0) + 1
            cat = item["category"]
            cats[cat] = cats.get(cat, 0) + 1

        print(f"Seeded {len(entries)} interview questions across {len(companies)} companies, {len(cats)} categories:")
        for c, n in sorted(companies.items()):
            print(f"  {c}: {n}")
        print("---")
        for c, n in sorted(cats.items()):
            print(f"  {c}: {n}")
    except Exception as e:
        db.rollback()
        print(f"Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding interview questions...")
    seed()
