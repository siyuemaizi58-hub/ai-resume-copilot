<h1 align="center">
  <img src="https://img.shields.io/badge/AI-Resume%20Copilot-4F46E5?style=for-the-badge&logo=robot&logoColor=white" alt="AI Resume Copilot" />
</h1>

<p align="center">
  <b>AI 驱动的智能求职助手</b> — JD 解析、简历生成、匹配度评分、模拟面试<br/>
  基于 Next.js 15、FastAPI 和 DeepSeek-V3 构建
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
  <a href="https://frontend-romance-s-projects.vercel.app"><img src="https://img.shields.io/badge/🟢_在线演示-Vercel-black?logo=vercel&labelColor=000000" alt="Vercel Demo" /></a>
  <a href="https://ai-resume-copilot-1wfd.onrender.com/docs"><img src="https://img.shields.io/badge/🔵_API_文档-Render-46E3B7?logo=fastapi&labelColor=000000" alt="API Docs" /></a>
  <a href="https://ai-resume-copilot-1wfd.onrender.com/api/health"><img src="https://img.shields.io/badge/🟡_健康检查-Render-46E3B7?logo=render&labelColor=000000" alt="Health Check" /></a>
</p>

---

## ✨ 功能特性

| | | |
|---|---|---|
| 📋 **JD 解析** | AI 从职位描述中自动提取岗位名称、技术栈、必备技能、加分项和关键词 | `POST /api/jd/analyze` |
| 📄 **简历生成** | 上传 PDF/Word 或手动输入经历 — AI 基于 STAR 法则生成针对 JD 优化的定制简历 | `POST /api/resume/generate` |
| 🎯 **匹配度分析** | 多维度对比简历与岗位需求，给出量化匹配分数，明确优势技能与缺失项，提供优化建议 | `POST /api/match/analyze` |
| 💬 **模拟面试** | AI 扮演面试官，生成技术题、项目深挖题和追问，附带参考答案要点 | `POST /api/interview/generate` |
| 🤖 **AI 职业顾问** | 全局浮动 AI 对话助手 — 随时获取职业建议、学习路线和面试指导 | `POST /api/career-chat` |

## 🎨 设计风格

暗色高级主题，融合玻璃拟态、渐变光球、环境网格背景和打字动画效果。设计灵感来自 Cursor、Linear、Vercel 和 Claude。

## 🚀 快速开始

### 环境要求

- **Python** 3.12+
- **Node.js** 22+
- **SiliconFlow API Key** — [免费获取](https://siliconflow.cn)

### 1. 启动后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env → 填入你的 SILICONFLOW_API_KEY

# 启动服务
uvicorn app.main:app --reload --port 8000
```

### 2. 启动前端

```bash
cd frontend

npm install
npm run dev
```

### 3. 打开页面

- **前端** → [http://localhost:3000](http://localhost:3000)
- **API 文档** → [http://localhost:8000/docs](http://localhost:8000/docs)

### Docker 部署（可选）

```bash
export SILICONFLOW_API_KEY=your-key
docker compose up -d
```

## 📖 使用流程

```
1. 粘贴 JD   →   2. 填写经历      →   3. 生成简历
       ↓              ↓                       ↓
   JD 智能解析      上传 PDF/Word          AI 优化简历
                    或手动输入            (STAR 法则)

4. 匹配度评分   →   5. 模拟面试
       ↓              ↓
    量化匹配分数      技术题 + 项目深挖
    + 差距分析        + 追问提示
```

## 🔌 API 参考

| Method | Endpoint | 说明 |
|---|---|---|
| `POST` | `/api/jd/analyze` | 解析职位描述 |
| `GET` | `/api/jd/` | 获取所有 JD 解析记录 |
| `GET` | `/api/jd/{id}` | 获取指定 JD 解析详情 |
| `POST` | `/api/resume/experience` | 保存用户经历（手动输入） |
| `POST` | `/api/resume/upload-file` | 上传 PDF/Word 简历 |
| `POST` | `/api/resume/generate` | 生成定制简历 |
| `GET` | `/api/resume/{id}` | 获取生成的简历 |
| `POST` | `/api/match/analyze` | 执行匹配度分析 |
| `GET` | `/api/match/{id}` | 获取匹配分析结果 |
| `POST` | `/api/interview/generate` | 生成模拟面试题目 |
| `GET` | `/api/interview/{id}` | 获取面试题目 |
| `POST` | `/api/career-chat` | AI 职业顾问对话 |
| `GET` | `/api/health` | 健康检查 |

## 🧱 技术栈

| 层级 | 技术 |
|---|---|
| **前端** | Next.js 15 · React 19 · TypeScript · TailwindCSS · React Markdown |
| **后端** | FastAPI · Python 3.12 · Pydantic · SQLAlchemy · pdfplumber · python-docx |
| **数据库** | SQLite（开发环境，零配置）/ PostgreSQL 16（生产环境） |
| **AI** | SiliconFlow API · DeepSeek-V3 |
| **基础设施** | Docker · Docker Compose · Uvicorn |

## 🔐 环境变量

| 变量 | 必须 | 默认值 | 说明 |
|---|---|---|---|
| `SILICONFLOW_API_KEY` | ✅ | — | SiliconFlow API 密钥 |
| `DATABASE_URL` | — | `sqlite:///./resume_copilot.db` | 数据库连接字符串 |
| `SILICONFLOW_BASE_URL` | — | `https://api.siliconflow.cn/v1` | API 基础地址 |
| `SILICONFLOW_MODEL` | — | `deepseek-ai/DeepSeek-V3` | 大语言模型 |
| `NEXT_PUBLIC_API_URL` | — | `http://localhost:8000` | 前端调用的后端地址 |

> **安全提示**：切勿提交 `.env` 文件。使用 `.env.example` 作为模板。项目的 `.gitignore` 已排除所有 `.env*` 模式的文件。

## 📁 项目结构

```
ai-resume-copilot/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 应用入口
│   │   ├── config.py            # Pydantic 配置
│   │   ├── database.py          # SQLAlchemy 数据库引擎
│   │   ├── models/
│   │   │   └── models.py        # ORM 模型（5 张表）
│   │   ├── schemas/
│   │   │   └── schemas.py       # Pydantic 请求/响应模型
│   │   ├── routers/
│   │   │   ├── jd_analysis.py   # JD 解析接口
│   │   │   ├── resume.py        # 简历上传与生成
│   │   │   ├── match.py         # 匹配度分析
│   │   │   ├── interview.py     # 模拟面试
│   │   │   └── career_chat.py   # AI 职业顾问
│   │   └── services/
│   │       └── ai_service.py    # LLM 调用 & PDF/DOCX 解析
│   ├── .env.example             # 环境变量模板
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # 根布局 + 环境背景
│   │   ├── page.tsx             # 首页
│   │   ├── globals.css          # 全局样式 & 玻璃拟态
│   │   ├── jd-analysis/page.tsx
│   │   ├── resume/page.tsx
│   │   ├── match/page.tsx
│   │   └── interview/page.tsx
│   ├── components/
│   │   ├── Nav.tsx              # 导航栏
│   │   └── FloatingCareerAssistant.tsx  # AI 对话悬浮组件
│   ├── lib/
│   │   └── api.ts               # API 客户端函数
│   ├── .env.example
│   ├── tailwind.config.ts
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 📸 项目截图

### 首页
![Landing Page](screenshots/landing-page.png)
*Hero 区域 · 轨道环动画 · 打字效果 · 玻璃拟态卡片 · 数据统计栏*

### JD 解析
![JD Analysis](screenshots/jd-analysis.png)
*AI 自动提取岗位名称、技术栈、必备/加分技能和关键词*

### 简历生成
![Resume](screenshots/resume.png)
*支持 PDF/Word 上传 · 分步引导流程 · 玻璃拟态表单 · STAR 法则优化*

### 匹配度分析
![Match Analysis](screenshots/match.png)
*多维度对比 · 量化匹配评分 · 优势技能 / 缺失技能分析*

### 模拟面试
![Mock Interview](screenshots/interview.png)
*AI 面试官生成技术题、项目深挖题和追问，附参考答案要点*

### API 文档 (Swagger)
![API Docs](screenshots/api-docs.png)
*交互式 API 文档 — 可在浏览器中直接测试全部 14 个接口*

## 🛡️ 安全机制

- ✅ `.env` 和 `.env.local` 已加入 `.gitignore`
- ✅ API 密钥永不硬编码 — 始终从环境变量读取
- ✅ 提供 `.env.example` 模板方便安全接入
- ✅ 开发环境 CORS 限定 localhost
- ✅ SQLite 数据库文件已排除版本控制

## 🚢 部署

| 层级 | 平台 | 地址 |
|-------|----------|-----|
| **前端** | Vercel (Hobby, hkg1) | [frontend-romance-s-projects.vercel.app](https://frontend-romance-s-projects.vercel.app) |
| **后端** | Render (Free, Docker) | [ai-resume-copilot-1wfd.onrender.com](https://ai-resume-copilot-1wfd.onrender.com) |
| **API 文档** | Render (Swagger) | [ai-resume-copilot-1wfd.onrender.com/docs](https://ai-resume-copilot-1wfd.onrender.com/docs) |

> ⚠️ **国内访问提示**：Vercel/Render 免费域名在国内可能不稳定或被屏蔽。如需国内访问，建议绑定自定义域名或部署到国内云平台。

## 📄 许可证

MIT — 为 AI 实习面试作品集而构建，欢迎自由使用和修改。
