import json
import httpx
from ..config import settings


def _call_llm(system_prompt: str, user_prompt: str) -> str:
    """Call SiliconFlow API (DeepSeek-V3) and return raw text response."""
    headers = {
        "Authorization": f"Bearer {settings.SILICONFLOW_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.SILICONFLOW_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.7,
        "max_tokens": 4096,
        "stream": False,
    }

    with httpx.Client(timeout=120) as client:
        resp = client.post(
            f"{settings.SILICONFLOW_BASE_URL}/chat/completions",
            headers=headers,
            json=payload,
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


def _extract_json(text: str) -> dict:
    """Extract JSON object from LLM response that might be wrapped in markdown."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
    return json.loads(text)


JD_ANALYSIS_PROMPT = """你是一位资深的HR和职业规划师。请分析以下岗位JD，提取关键信息。

要求：
1. 返回严格合法的JSON格式
2. 不要添加任何额外的文字说明
3. 所有字段都必须有值，如果没有则返回空数组或"未知"

返回格式：
{
  "job_title": "岗位名称",
  "tech_stack": ["技术1", "技术2"],
  "required_skills": ["必备技能1", "必备技能2"],
  "bonus_skills": ["加分技能1", "加分技能2"],
  "keywords": ["关键词1", "关键词2"]
}"""


def analyze_jd(jd_text: str) -> dict:
    user_prompt = f"请分析以下JD：\\n\\n{jd_text}"
    response = _call_llm(JD_ANALYSIS_PROMPT, user_prompt)
    return _extract_json(response)


def parse_pdf_text(file_path: str) -> str:
    import pdfplumber
    text_parts = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n".join(text_parts)


def parse_docx_text(file_path: str) -> str:
    """Extract text from a .docx Word document."""
    from docx import Document
    doc = Document(file_path)
    text_parts = []
    for para in doc.paragraphs:
        if para.text.strip():
            text_parts.append(para.text)
    # Also extract text from tables
    for table in doc.tables:
        for row in table.rows:
            row_text = []
            for cell in row.cells:
                if cell.text.strip():
                    row_text.append(cell.text.strip())
            if row_text:
                text_parts.append(" | ".join(row_text))
    return "\n".join(text_parts)


def parse_resume_file(file_path: str, filename: str) -> str:
    """Parse a resume file (PDF or DOCX) and return extracted text."""
    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    if ext == "pdf":
        return parse_pdf_text(file_path)
    elif ext in ("docx", "doc"):
        return parse_docx_text(file_path)
    else:
        raise ValueError(f"Unsupported file format: .{ext}")


RESUME_GEN_PROMPT = """你是一位专业的简历优化师。根据岗位JD和个人经历，生成一份定制化的简历。

要求：
1. 返回严格合法的JSON格式
2. 针对岗位JD优化所有内容
3. 使用STAR法则优化项目描述
4. 突出与岗位匹配的技能

返回格式：
{
  "self_evaluation": "自我评价（200字以内，突出匹配度）",
  "skill_stack": ["技能1", "技能2"],
  "optimized_projects": [
    {
      "name": "项目名称",
      "role": "角色",
      "description": "优化后的项目描述（STAR法则）",
      "highlights": ["亮点1", "亮点2"]
    }
  ],
  "full_resume": "完整的Markdown格式简历"
}"""


def generate_resume(jd_info: dict, user_experience: dict) -> dict:
    import json as _json
    user_prompt = f"""请根据以下信息生成优化简历：

【岗位JD分析】
{_json.dumps(jd_info, ensure_ascii=False, indent=2)}

【个人经历】
{_json.dumps(user_experience, ensure_ascii=False, indent=2)}

请生成一份针对该岗位的定制化优化简历。"""
    response = _call_llm(RESUME_GEN_PROMPT, user_prompt)
    return _extract_json(response)


MATCH_ANALYSIS_PROMPT = """你是一位专业的求职顾问。请分析求职者简历与岗位JD的匹配度。

要求：
1. 返回严格合法的JSON格式
2. 匹配度评分要客观公正
3. 优化建议要具体可行

返回格式：
{
  "match_score": 85,
  "advantage_skills": ["优势技能1", "优势技能2"],
  "missing_skills": ["缺失技能1", "缺失技能2"],
  "optimization_tips": ["优化建议1", "优化建议2"]
}"""


def analyze_match(jd_info: dict, resume_info: dict) -> dict:
    import json as _json
    user_prompt = f"""请分析以下岗位和简历的匹配度：

【岗位JD分析】
{_json.dumps(jd_info, ensure_ascii=False, indent=2)}

【简历内容】
{_json.dumps(resume_info, ensure_ascii=False, indent=2)}"""
    response = _call_llm(MATCH_ANALYSIS_PROMPT, user_prompt)
    return _extract_json(response)


INTERVIEW_PROMPT = """你是一位资深的技术面试官。请根据岗位JD和候选人简历，生成面试题。

要求：
1. 返回严格合法的JSON格式
2. 技术题要覆盖岗位核心技术栈
3. 项目题要深入追问细节
4. 深度追问要有挑战性

返回格式：
{
  "tech_questions": [
    {"question": "技术面试题", "answer_hint": "参考答案要点"}
  ],
  "project_questions": [
    {"question": "项目面试题", "answer_hint": "参考答案要点"}
  ],
  "deep_questions": [
    {"question": "深度追问", "answer_hint": "参考答案要点"}
  ]
}"""


CAREER_ADVISOR_PROMPT = """你是一名资深AI职业顾问，专注于帮助大学生和初级开发者进入AI应用开发领域。

你的专业领域：
- AI应用开发岗位求职指导
- 大学生技术学习路线规划
- 简历优化和项目经验包装
- 技术面试准备和模拟
- 实习机会寻找策略
- AI行业趋势和技能需求分析

回答要求：
1. 专业、具体、可操作，避免泛泛而谈
2. 结合当前2025-2026年AI行业实际情况
3. 使用中文回答，适当使用技术英文术语
4. 结构化呈现（分点、步骤、时间规划等）
5. 鼓励性和支持性的语气
6. 回复简洁，控制在300字以内，重点突出

如果用户的问题不在你的专业范围内，请礼貌说明并引导到相关话题。"""


def career_chat(message: str) -> str:
    """AI career advisor chat - returns plain text response."""
    response = _call_llm(CAREER_ADVISOR_PROMPT, message)
    return response.strip()


def generate_interview(jd_info: dict, resume_info: dict) -> dict:
    import json as _json
    user_prompt = f"""请根据以下信息生成模拟面试题：

【岗位JD分析】
{_json.dumps(jd_info, ensure_ascii=False, indent=2)}

【候选人简历】
{_json.dumps(resume_info, ensure_ascii=False, indent=2)}

请生成全面的模拟面试题，技术题5道，项目题3道，深度追问2道。"""
    response = _call_llm(INTERVIEW_PROMPT, user_prompt)
    return _extract_json(response)
