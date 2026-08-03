"""
AI Resume Copilot — SaaS Upgrade Test Suite
===========================================
Usage:
  1. Start PostgreSQL (docker-compose up db  OR  local pg)
  2. Start backend: cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000
  3. Run tests:  python test_saas.py

Tests: Register → Login → JWT → Profile → History → Stats → Guest mode → Existing features
"""
import sys
import io
import os
import httpx
import json
import uuid
from typing import Optional

# Fix Windows encoding
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE_URL = os.environ.get("TEST_BASE_URL", "http://localhost:8000")

# Create HTTP client that bypasses system proxy
client = httpx.Client(timeout=30, trust_env=False)

passed = 0
failed = 0


def test(name: str, condition: bool, detail: str = ""):
    global passed, failed
    if condition:
        passed += 1
        print(f"  ✅ {name}")
    else:
        failed += 1
        print(f"  ❌ {name} — {detail}")


def main():
    global passed, failed
    print("=" * 60)
    print("AI Resume Copilot — SaaS Upgrade Test Suite")
    print("=" * 60)

    # ---- 0. Health Check ----
    print("\n[0] Health Check")
    try:
        r = client.get(f"{BASE_URL}/api/health")
        test("Server is running", r.status_code == 200, f"HTTP {r.status_code}")
        data = r.json()
        test("Version is 2.0.0", data.get("version") == "2.0.0", data.get("version"))
    except Exception as e:
        print(f"  ❌ Cannot reach server: {e}")
        print("\n  Make sure backend is running: cd backend && uvicorn app.main:app --port 8000")
        sys.exit(1)

    # ---- 1. Register ----
    print("\n[1] Registration")
    test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    test_username = f"tester_{uuid.uuid4().hex[:6]}"
    test_password = "testpass123"

    r = client.post(f"{BASE_URL}/api/auth/register", json={
        "username": test_username,
        "email": test_email,
        "password": test_password,
    })
    test("Register returns 201", r.status_code == 201, f"HTTP {r.status_code}: {r.text[:200]}")

    register_data = r.json() if r.status_code == 201 else {}
    access_token = register_data.get("access_token", "")
    refresh_token = register_data.get("refresh_token", "")
    test("Register returns access_token", bool(access_token))
    test("Register returns refresh_token", bool(refresh_token))
    test("Register returns user object", register_data.get("user") is not None)
    if register_data.get("user"):
        test("User has username", register_data["user"]["username"] == test_username)
        test("User has email", register_data["user"]["email"] == test_email)

    # Test duplicate registration
    r2 = client.post(f"{BASE_URL}/api/auth/register", json={
        "username": test_username,
        "email": test_email,
        "password": test_password,
    })
    test("Duplicate register returns 400", r2.status_code == 400, f"HTTP {r2.status_code}")

    # ---- 2. Login ----
    print("\n[2] Login")
    r = client.post(f"{BASE_URL}/api/auth/login", json={
        "email": test_email,
        "password": test_password,
    })
    test("Login returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    login_data = r.json() if r.status_code == 200 else {}
    access_token = login_data.get("access_token", access_token)
    refresh_token = login_data.get("refresh_token", refresh_token)
    test("Login returns access_token", bool(access_token))
    test("Login returns refresh_token", bool(refresh_token))

    # Test wrong password
    r2 = client.post(f"{BASE_URL}/api/auth/login", json={
        "email": test_email,
        "password": "wrongpassword",
    })
    test("Wrong password returns 401", r2.status_code == 401, f"HTTP {r2.status_code}")

    auth_headers = {"Authorization": f"Bearer {access_token}"}

    # ---- 3. JWT Refresh ----
    print("\n[3] JWT Refresh Token")
    r = client.post(f"{BASE_URL}/api/auth/refresh", json={
        "refresh_token": refresh_token,
    })
    test("Refresh returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        new_tokens = r.json()
        test("Refresh returns new access_token", bool(new_tokens.get("access_token")))
        test("Refresh returns new refresh_token", bool(new_tokens.get("refresh_token")))
        # Update tokens
        access_token = new_tokens["access_token"]
        refresh_token = new_tokens["refresh_token"]
        auth_headers = {"Authorization": f"Bearer {access_token}"}

    # Test invalid refresh token
    r2 = client.post(f"{BASE_URL}/api/auth/refresh", json={
        "refresh_token": "invalid-token-here",
    })
    test("Invalid refresh returns 401", r2.status_code == 401, f"HTTP {r2.status_code}")

    # ---- 4. Profile ----
    print("\n[4] Profile")
    r = client.get(f"{BASE_URL}/api/profile", headers=auth_headers)
    test("Profile returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        profile = r.json()
        test("Profile has username", profile.get("username") == test_username)
        test("Profile has email", profile.get("email") == test_email)
        test("Profile has created_at", bool(profile.get("created_at")))
        test("Profile has stats", profile.get("stats") is not None)
        test("Stats has total_api_calls", profile.get("stats", {}).get("total_api_calls", -1) >= 0)

    # Test unauthorized access
    r2 = client.get(f"{BASE_URL}/api/profile")
    test("Profile without auth returns 401", r2.status_code == 401, f"HTTP {r2.status_code}")

    # ---- 5. History — JD Analysis while logged in ----
    print("\n[5] History — JD Analysis (logged in)")
    r = client.post(f"{BASE_URL}/api/jd/analyze", json={
        "jd_text": "Senior Python Developer with FastAPI and Docker experience. Must have 5+ years experience."
    }, headers=auth_headers)
    test("JD analyze returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    jd_id = r.json().get("id") if r.status_code == 200 else None

    # Check history
    r = client.get(f"{BASE_URL}/api/history/jd", headers=auth_headers)
    test("JD history returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        jd_history = r.json()
        test("JD history has items", len(jd_history) > 0, f"Count: {len(jd_history)}")
        test("JD history item has user_id", jd_history[0].get("user_id") is not None)

    # ---- 6. Stats after usage ----
    print("\n[6] Stats after usage")
    r = client.get(f"{BASE_URL}/api/stats", headers=auth_headers)
    test("Stats returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        stats = r.json()
        test("Stats jd_count > 0", stats.get("jd_count", 0) > 0, f"jd_count={stats.get('jd_count')}")
        test("Stats total_api_calls > 0", stats.get("total_api_calls", 0) > 0)

    # ---- 7. Guest Mode ----
    print("\n[7] Guest Mode (no auth)")
    r = client.post(f"{BASE_URL}/api/jd/analyze", json={
        "jd_text": "Junior React Developer. Must know Next.js and TypeScript."
    })
    test("Guest JD analyze returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
    if r.status_code == 200:
        guest_jd = r.json()
        test("Guest JD has no user_id", guest_jd.get("user_id") is None)

    r = client.get(f"{BASE_URL}/api/jd/")
    test("Guest can list JDs", r.status_code == 200, f"HTTP {r.status_code}")

    # Guest accessing protected endpoint
    r = client.get(f"{BASE_URL}/api/history/jd")
    test("Guest cannot access history", r.status_code == 401, f"HTTP {r.status_code}")

    # ---- 8. Existing Features Still Work ----
    print("\n[8] Existing Features")

    # Save experience
    r = client.post(f"{BASE_URL}/api/resume/experience", json={
        "education": [{"school": "Test U", "degree": "BS", "major": "CS", "start": "2020", "end": "2024", "gpa": "3.5"}],
        "projects": [{"name": "Test Project", "role": "Dev", "description": "A test", "tech_stack": "Python", "start": "2023", "end": "2024"}],
        "skills": ["Python", "FastAPI"],
        "internships": [],
    }, headers=auth_headers)
    test("Save experience returns 200", r.status_code == 200, f"HTTP {r.status_code}")
    exp_id = r.json().get("id") if r.status_code == 200 else None

    # Generate resume
    if jd_id and exp_id:
        r = client.post(f"{BASE_URL}/api/resume/generate", json={
            "jd_analysis_id": jd_id,
            "user_experience_id": exp_id,
        }, headers=auth_headers)
        test("Generate resume returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")
        resume_id = r.json().get("id") if r.status_code == 200 else None

        # Match analysis
        if resume_id:
            r = client.post(f"{BASE_URL}/api/match/analyze", json={
                "jd_analysis_id": jd_id,
                "resume_id": resume_id,
            }, headers=auth_headers)
            test("Match analysis returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")

            # Interview
            r = client.post(f"{BASE_URL}/api/interview/generate", json={
                "jd_analysis_id": jd_id,
                "resume_id": resume_id,
            }, headers=auth_headers)
            test("Interview returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")

    # ---- 9. Chat ----
    print("\n[9] Chat")
    r = client.post(f"{BASE_URL}/api/chat/send", json={
        "message": "What skills should I learn for a Python backend role?",
    }, headers=auth_headers)
    test("Chat send returns 200", r.status_code == 200, f"HTTP {r.status_code}: {r.text[:200]}")

    # ---- 10. Logout ----
    print("\n[10] Logout")
    r = client.post(f"{BASE_URL}/api/auth/logout", json={
        "refresh_token": refresh_token,
    })
    test("Logout returns 200", r.status_code == 200, f"HTTP {r.status_code}")

    # Verify refresh token is revoked
    r = client.post(f"{BASE_URL}/api/auth/refresh", json={
        "refresh_token": refresh_token,
    })
    test("Revoked refresh token rejected", r.status_code == 401, f"HTTP {r.status_code}")

    # ---- Summary ----
    print("\n" + "=" * 60)
    total = passed + failed
    print(f"RESULTS: {passed}/{total} passed, {failed} failed")
    if failed == 0:
        print("🎉 All tests passed! SaaS upgrade is working correctly.")
    else:
        print(f"⚠️  {failed} test(s) failed. Review output above.")
    print("=" * 60)

    return failed == 0


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
