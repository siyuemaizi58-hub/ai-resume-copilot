"""
Seed knowledge base from seed_data.json.
Run: cd backend && python seed_knowledge.py
"""
import json
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal
from app.models.models import KnowledgeEntry


def seed():
    json_path = os.path.join(os.path.dirname(__file__), "seed_data.json")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    db = SessionLocal()
    try:
        existing = db.query(KnowledgeEntry).count()
        if existing > 0:
            print(f"Database already has {existing} entries. Skipping seed.")
            return

        entries = [KnowledgeEntry(**item) for item in data]
        db.add_all(entries)
        db.commit()

        cats = {}
        for item in data:
            c = item["category"]
            cats[c] = cats.get(c, 0) + 1

        print(f"Seeded {len(entries)} entries across {len(cats)} categories:")
        for c, n in sorted(cats.items()):
            print(f"  {c}: {n}")
    except Exception as e:
        db.rollback()
        print(f"Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding knowledge base...")
    seed()
