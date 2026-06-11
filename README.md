<h1 align="center">
  <img src="https://img.shields.io/badge/AI-Resume%20Copilot-4F46E5?style=for-the-badge&logo=robot&logoColor=white" alt="AI Resume Copilot" />
</h1>

<p align="center">
  <b>AI-powered job application assistant</b> — JD analysis, resume generation, match scoring & mock interviews.<br/>
  Built with Next.js 15, FastAPI, and DeepSeek-V3.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript" />
  <img src="https://img.shields.io/badge/DeepSeek-V3-4F46E5?logo=openai" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
</p>

<p align="center">
  <a href="https://frontend-romance-s-projects.vercel.app"><img src="https://img.shields.io/badge/🟢_Live_Demo-Vercel-black?logo=vercel&labelColor=000000" alt="Vercel Demo" /></a>
  <a href="https://ai-resume-copilot-1wfd.onrender.com/docs"><img src="https://img.shields.io/badge/🔵_API_Docs-Render-46E3B7?logo=fastapi&labelColor=000000" alt="API Docs" /></a>
  <a href="https://ai-resume-copilot-1wfd.onrender.com/api/health"><img src="https://img.shields.io/badge/🟡_Health-Render-46E3B7?logo=render&labelColor=000000" alt="Health Check" /></a>
</p>

---

## ✨ Features

| | | |
|---|---|---|
| 📋 **JD Analysis** | AI extracts job title, tech stack, required/bonus skills, and keywords from any job description | `POST /api/jd/analyze` |
| 📄 **Resume Generation** | Upload PDF/Word or manually enter experience — AI generates a STAR-optimized resume tailored to the JD | `POST /api/resume/generate` |
| 🎯 **Match Analysis** | Multi-dimensional comparison yields a quantified match score, advantage/missing skills, and actionable tips | `POST /api/match/analyze` |
| 💬 **Mock Interview** | AI acts as interviewer — generates tech questions, project deep-dives, and follow-ups with answer hints | `POST /api/interview/generate` |
| 🤖 **Career Advisor** | Global floating AI chat widget — get career advice, learning roadmaps, and interview prep anytime | `POST /api/career-chat` |

## 🎨 Design

Premium dark theme with glass morphism, gradient orbs, ambient grid background, and typing animations. Inspired by Cursor, Linear, Vercel, and Claude.

## 🚀 Quick Start

### Prerequisites

- **Python** 3.12+
- **Node.js** 22+
- **SiliconFlow API Key** — [Get one free](https://siliconflow.cn)

### 1. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env → add your SILICONFLOW_API_KEY

# Start server
uvicorn app.main:app --reload --port 8000
```

### 2. Setup Frontend

```bash
cd frontend

npm install
npm run dev
```

### 3. Open

- **Frontend** → [http://localhost:3000](http://localhost:3000)
- **API Docs** → [http://localhost:8000/docs](http://localhost:8000/docs)

### Docker (alternative)

```bash
export SILICONFLOW_API_KEY=your-key
docker compose up -d
```

## 📖 Usage Flow

```
1. Paste JD   →   2. Enter Experience   →   3. Generate Resume
       ↓                    ↓                        ↓
  JD Analysis          Upload PDF/Word         AI-Optimized Resume
                        or manual form          (STAR methodology)

4. Match Score   →   5. Mock Interview
       ↓                    ↓
   Quantified match      Tech + Project + Deep
   + gap analysis        questions with hints
```

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/jd/analyze` | Analyze a job description |
| `GET` | `/api/jd/` | List all JD analyses |
| `GET` | `/api/jd/{id}` | Get JD analysis by ID |
| `POST` | `/api/resume/experience` | Save user experience (manual) |
| `POST` | `/api/resume/upload-file` | Upload PDF/Word resume |
| `POST` | `/api/resume/generate` | Generate tailored resume |
| `GET` | `/api/resume/{id}` | Get generated resume |
| `POST` | `/api/match/analyze` | Run match analysis |
| `GET` | `/api/match/{id}` | Get match result |
| `POST` | `/api/interview/generate` | Generate mock interview |
| `GET` | `/api/interview/{id}` | Get interview questions |
| `POST` | `/api/career-chat` | Chat with AI career advisor |
| `GET` | `/api/health` | Health check |

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 · React 19 · TypeScript · TailwindCSS · React Markdown |
| **Backend** | FastAPI · Python 3.12 · Pydantic · SQLAlchemy · pdfplumber · python-docx |
| **Database** | SQLite (dev, zero-config) / PostgreSQL 16 (production) |
| **AI** | SiliconFlow API · DeepSeek-V3 |
| **Infra** | Docker · Docker Compose · Uvicorn |

## 🔐 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `SILICONFLOW_API_KEY` | ✅ | — | SiliconFlow API key |
| `DATABASE_URL` | — | `sqlite:///./resume_copilot.db` | Database connection string |
| `SILICONFLOW_BASE_URL` | — | `https://api.siliconflow.cn/v1` | API base URL |
| `SILICONFLOW_MODEL` | — | `deepseek-ai/DeepSeek-V3` | LLM model |
| `NEXT_PUBLIC_API_URL` | — | `http://localhost:8000` | Backend URL for frontend |

> **Security**: Never commit `.env` files. Use `.env.example` as a template. The project `.gitignore` already excludes all `.env*` patterns.

## 📁 Project Structure

```
ai-resume-copilot/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── config.py            # Pydantic settings
│   │   ├── database.py          # SQLAlchemy engine
│   │   ├── models/
│   │   │   └── models.py        # ORM models (5 tables)
│   │   ├── schemas/
│   │   │   └── schemas.py       # Pydantic request/response
│   │   ├── routers/
│   │   │   ├── jd_analysis.py   # JD analysis endpoints
│   │   │   ├── resume.py        # Resume upload & generate
│   │   │   ├── match.py         # Match analysis
│   │   │   ├── interview.py     # Mock interview
│   │   │   └── career_chat.py   # AI career advisor
│   │   └── services/
│   │       └── ai_service.py    # LLM calls & PDF/DOCX parsing
│   ├── .env.example             # Environment template
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # Root layout + ambient BG
│   │   ├── page.tsx             # Landing page
│   │   ├── globals.css          # Global styles & glass morphism
│   │   ├── jd-analysis/page.tsx
│   │   ├── resume/page.tsx
│   │   ├── match/page.tsx
│   │   └── interview/page.tsx
│   ├── components/
│   │   ├── Nav.tsx              # Navigation bar
│   │   └── FloatingCareerAssistant.tsx  # AI chat widget
│   ├── lib/
│   │   └── api.ts               # API client functions
│   ├── .env.example
│   ├── tailwind.config.ts
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 📸 Screenshots

### Landing Page
![Landing Page](screenshots/landing-page.png)
*Hero section with orbital rings · typing animation · glass cards · stats bar*

### JD Analysis
![JD Analysis](screenshots/jd-analysis.png)
*AI extracts job title, tech stack, required/bonus skills, and keywords*

### Resume Generation
![Resume](screenshots/resume.png)
*PDF/Word upload · step-based flow · glass morphism forms · AI generation with STAR optimization*

### Match Analysis
![Match Analysis](screenshots/match.png)
*Multi-dimensional comparison · quantified match score · advantage/missing skills*

### Mock Interview
![Mock Interview](screenshots/interview.png)
*AI interviewer generates tech questions, project deep-dives, and follow-ups with answer hints*

### API Docs (Swagger)
![API Docs](screenshots/api-docs.png)
*Interactive API documentation — test all 14 endpoints directly in browser*

## 🛡️ Security

- ✅ `.env` and `.env.local` are git-ignored
- ✅ API keys are never hardcoded — read from environment variables
- ✅ `.env.example` templates provided for safe onboarding
- ✅ CORS restricted to localhost in development
- ✅ SQLite database files excluded from version control

## 🚢 Deployment

| Layer | Platform | URL |
|-------|----------|-----|
| **Frontend** | Vercel (Hobby, hkg1) | [frontend-romance-s-projects.vercel.app](https://frontend-romance-s-projects.vercel.app) |
| **Backend** | Render (Free, Docker) | [ai-resume-copilot-1wfd.onrender.com](https://ai-resume-copilot-1wfd.onrender.com) |
| **API Docs** | Render (Swagger) | [ai-resume-copilot-1wfd.onrender.com/docs](https://ai-resume-copilot-1wfd.onrender.com/docs) |

> ⚠️ **国内访问提示**：Vercel/Render 免费域名在国内可能不稳定或被屏蔽。如需国内访问，建议绑定自定义域名或部署到国内云平台。

## 📄 License

MIT — built for the AI intern interview portfolio. Feel free to use and modify.
