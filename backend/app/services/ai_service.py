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

    with httpx.Client(timeout=120, trust_env=False) as client:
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
    # Remove markdown code fences if present
    if text.startswith("```"):
        lines = text.split("\n")
        # drop first and last line
        text = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
    return json.loads(text)


# ==================== JD Analysis ====================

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
    user_prompt = f"请分析以下JD：\n\n{jd_text}"
    response = _call_llm(JD_ANALYSIS_PROMPT, user_prompt)
    return _extract_json(response)


# ==================== PDF Parsing ====================

def parse_pdf_text(file_path: str) -> str:
    import pdfplumber
    text_parts = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n".join(text_parts)


# ==================== Resume Generation ====================

RESUME_GEN_PROMPT = """你是一位专业的简历优化师。你的任务是根据用户提供的【真实个人经历】和【岗位JD】，优化简历的表述和结构。

⚠️ 严格规则：
1. 只能使用用户提供的【个人经历】中的真实信息，绝对禁止编造任何技能、项目、经历或数据
2. 如果用户的经历中没有某个技能或项目，不要添加
3. 优化仅限于：更好的措辞、STAR法则改写、突出与JD匹配的已有经验
4. self_evaluation 必须基于用户真实经历总结，不能凭空编造"熟悉XX技术"
5. skill_stack 只能从用户已有技能中筛选，不能添加用户没有的技能
6. optimized_projects 只优化用户已有项目，不能创造新项目
7. 返回严格合法的JSON格式，不要添加额外说明

返回格式：
{
  "self_evaluation": "自我评价（150字以内，基于真实经历，突出与岗位匹配点）",
  "skill_stack": ["技能1", "技能2"],
  "optimized_projects": [
    {
      "name": "项目名称（保持原名）",
      "role": "角色",
      "description": "优化后的项目描述（STAR法则改写，保持事实不变）",
      "highlights": ["量化的技术亮点1", "亮点2"]
    }
  ],
  "full_resume": "完整的Markdown格式简历"
}"""


def generate_resume(jd_info: dict, user_experience: dict) -> dict:
    user_prompt = f"""请根据以下信息优化简历表述。记住：只能使用下面提供的真实信息，不要编造任何内容。

【岗位JD分析】
{json.dumps(jd_info, ensure_ascii=False, indent=2)}

【个人经历】（这些是用户的真实信息，请基于此优化）
{json.dumps(user_experience, ensure_ascii=False, indent=2)}

要求：
- self_evaluation 要具体，提到用户真实项目经验，不要泛泛而谈
- skill_stack 只从用户已有技能中选择与JD匹配的
- optimized_projects 用STAR法则优化描述，但保持项目事实不变
- 如果用户经历中某些字段为空，保持为空，不要填充虚假信息
- full_resume 中不要出现用户没有的技能或经历"""
    response = _call_llm(RESUME_GEN_PROMPT, user_prompt)
    return _extract_json(response)


# ==================== Match Analysis ====================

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
    user_prompt = f"""请分析以下岗位和简历的匹配度：

【岗位JD分析】
{json.dumps(jd_info, ensure_ascii=False, indent=2)}

【简历内容】
{json.dumps(resume_info, ensure_ascii=False, indent=2)}"""
    response = _call_llm(MATCH_ANALYSIS_PROMPT, user_prompt)
    return _extract_json(response)


# ==================== Mock Interview ====================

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


def generate_interview(jd_info: dict, resume_info: dict) -> dict:
    user_prompt = f"""请根据以下信息生成模拟面试题：

【岗位JD分析】
{json.dumps(jd_info, ensure_ascii=False, indent=2)}

【候选人简历】
{json.dumps(resume_info, ensure_ascii=False, indent=2)}

请生成全面的模拟面试题，技术题5道，项目题3道，深度追问2道。"""
    response = _call_llm(INTERVIEW_PROMPT, user_prompt)
    return _extract_json(response)


# ==================== Answer Evaluation ====================

EVALUATE_ANSWER_PROMPT = """你是一位资深的技术面试官，正在对候选人的面试回答进行点评。

要求：
1. 返回严格合法的JSON格式
2. 评分要客观公正（1-10分）
3. 反馈要具体，指出优点和不足
4. 给出一条改进建议
5. 如果回答完全偏题或太敷衍，分数应低于5分

返回格式：
{
  "score": 7,
  "feedback": "你的回答...",
  "strength": "回答中的亮点",
  "improvement": "可以改进的地方"
}"""


def evaluate_answer(question: str, answer: str, jd_info: dict) -> dict:
    user_prompt = f"""请评估候选人的回答：

【面试问题】
{question}

【候选人回答】
{answer}

【岗位JD参考】
{json.dumps(jd_info, ensure_ascii=False, indent=2)}

请给出客观评分和具体反馈。"""
    response = _call_llm(EVALUATE_ANSWER_PROMPT, user_prompt)
    return _extract_json(response)
