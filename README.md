# 🤖 AI Resume Copilot

基于大模型的智能求职助手 — 一站式求职准备平台。

## 功能

| 功能 | 说明 |
|------|------|
| 📋 **JD 分析** | 上传岗位JD，AI自动提取岗位名称、技术栈、必备技能、加分技能和关键词 |
| 📄 **简历生成** | 录入个人经历或上传PDF简历，AI针对岗位JD生成定制化优化简历 |
| 🎯 **匹配分析** | 对比简历与岗位JD，获得匹配度评分、优势技能、缺失技能和优化建议 |
| 💬 **模拟面试** | 基于岗位和简历生成技术面试题、项目面试题和深度追问 |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Next.js 15 · TypeScript · TailwindCSS |
| 后端 | FastAPI · Python 3.12 |
| 数据库 | PostgreSQL 16 · SQLAlchemy |
| AI | SiliconFlow API · DeepSeek-V3 |
| PDF | pdfplumber |

## 快速开始

### 方式一：Docker Compose（推荐）

```bash
# 1. 设置 API Key
export SILICONFLOW_API_KEY=your-siliconflow-api-key

# 2. 启动所有服务
docker compose up -d

# 3. 访问
# 前端：http://localhost:3000
# 后端 API 文档：http://localhost:8000/docs
```

### 方式二：本地开发

#### 前置要求

- Python 3.12+
- Node.js 22+
- PostgreSQL 16+

#### 1. 启动 PostgreSQL

确保 PostgreSQL 运行在 `localhost:5432`，创建数据库：

```sql
CREATE DATABASE resume_copilot;
```

#### 2. 启动后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv

# 激活虚拟环境 (Windows PowerShell)
venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
# 编辑 .env 文件，填入你的 SiliconFlow API Key

# 初始化数据库表
python init_db.py

# 启动后端服务
uvicorn app.main:app --reload --port 8000
```

#### 3. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

#### 4. 访问

- 前端：http://localhost:3000
- 后端 API 文档：http://localhost:8000/docs

## 使用流程

1. **JD 分析** — 粘贴岗位 JD → AI 自动分析提取关键信息
2. **录入经历** — 手动填写教育/项目/技能/实习，或上传 PDF 简历
3. **生成简历** — 选择 JD 分析 + 个人经历 → AI 生成定制简历
4. **匹配分析** — 对比简历与 JD → 获得匹配度评分和优化建议
5. **模拟面试** — 生成技术题 + 项目题 + 深度追问

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/jd/analyze` | 分析岗位 JD |
| GET | `/api/jd/{id}` | 获取 JD 分析结果 |
| POST | `/api/resume/experience` | 保存个人经历 |
| POST | `/api/resume/upload-pdf` | 上传 PDF 简历 |
| POST | `/api/resume/generate` | 生成定制简历 |
| GET | `/api/resume/{id}` | 获取简历 |
| POST | `/api/match/analyze` | 匹配度分析 |
| GET | `/api/match/{id}` | 获取匹配结果 |
| POST | `/api/interview/generate` | 生成模拟面试题 |
| GET | `/api/interview/{id}` | 获取面试题 |

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DATABASE_URL` | PostgreSQL 连接地址 | `postgresql://postgres:postgres@localhost:5432/resume_copilot` |
| `SILICONFLOW_API_KEY` | SiliconFlow API Key | - |
| `SILICONFLOW_BASE_URL` | SiliconFlow API 地址 | `https://api.siliconflow.cn/v1` |
| `SILICONFLOW_MODEL` | 模型名称 | `deepseek-ai/DeepSeek-V3` |
| `NEXT_PUBLIC_API_URL` | 前端 API 地址 | `http://localhost:8000` |

## 获取 SiliconFlow API Key

1. 访问 https://siliconflow.cn
2. 注册/登录账号
3. 在控制台获取 API Key
4. 配置到 `backend/.env` 的 `SILICONFLOW_API_KEY`

## 项目结构

```
ai-resume-copilot/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py            # 配置管理
│   │   ├── database.py          # 数据库连接
│   │   ├── models/models.py     # ORM 模型
│   │   ├── schemas/schemas.py   # Pydantic 模型
│   │   ├── routers/             # API 路由
│   │   │   ├── jd_analysis.py
│   │   │   ├── resume.py
│   │   │   ├── match.py
│   │   │   └── interview.py
│   │   └── services/            # 业务逻辑
│   │       └── ai_service.py    # AI 服务（SiliconFlow）
│   ├── init_db.py               # 数据库初始化
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # 根布局
│   │   ├── page.tsx             # 首页
│   │   ├── globals.css          # 全局样式
│   │   ├── jd-analysis/page.tsx # JD 分析页
│   │   ├── resume/page.tsx      # 简历生成页
│   │   ├── match/page.tsx       # 匹配分析页
│   │   └── interview/page.tsx   # 模拟面试页
│   ├── lib/api.ts               # API 客户端
│   ├── components/              # 共享组件
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## License

MIT
