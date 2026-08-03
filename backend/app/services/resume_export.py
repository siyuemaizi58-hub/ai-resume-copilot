"""
Professional resume Word export — clean layout, market-standard style.
Reference: 超级简历, WonderCV, LinkedIn Resume.
"""

import io
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


FONT = "微软雅黑"
MARGIN = Cm(2.0)
CONTENT_WIDTH = Cm(17.0)


def _font(run, size=10, bold=False, color=None):
    run.font.size = Pt(size)
    run.font.name = FONT
    run.bold = bold
    if color:
        run.font.color.rgb = color
    rPr = run._element.get_or_add_rPr()
    rFonts = OxmlElement('w:rFonts')
    rFonts.set(qn('w:eastAsia'), FONT)
    rPr.insert(0, rFonts)


def _spacing(p, before=0, after=0):
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.2


def _heading(doc, title: str):
    """Section heading with light underline."""
    _para(doc, size=2, before=10)  # spacer
    p = doc.add_paragraph()
    _spacing(p, before=0, after=2)
    run = p.add_run(title)
    _font(run, size=12, bold=True)
    # light underline
    pPr = p._element.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '4')
    bottom.set(qn('w:space'), '2')
    bottom.set(qn('w:color'), 'AAAAAA')
    pBdr.append(bottom)
    pPr.append(pBdr)


def _para(doc, text="", size=10, bold=False, align=None, before=0, after=2, color=None):
    p = doc.add_paragraph()
    _spacing(p, before=before, after=after)
    if align is not None:
        p.alignment = align
    if text:
        run = p.add_run(text)
        _font(run, size=size, bold=bold, color=color)
    return p


def _bullet(doc, text: str, size=10):
    p = doc.add_paragraph()
    _spacing(p, before=1, after=1)
    pf = p.paragraph_format
    pf.left_indent = Cm(0.5)
    run = p.add_run(f"● {text}")
    _font(run, size=size)


def _entry(doc, left: str, right: str = ""):
    """Two-column entry: bold left, gray right-aligned date."""
    p = doc.add_paragraph()
    _spacing(p, before=4, after=1)
    pf = p.paragraph_format
    pf.tab_stops.add_tab_stop(CONTENT_WIDTH, alignment=WD_ALIGN_PARAGRAPH.RIGHT)
    run = p.add_run(left)
    _font(run, size=10, bold=True)
    if right:
        p.add_run("\t")
        run = p.add_run(right)
        _font(run, size=9, color=RGBColor(0x99, 0x99, 0x99))


def _sub(doc, text: str):
    """Secondary info line."""
    return _para(doc, text, size=9, color=RGBColor(0x88, 0x88, 0x88))


# ════════════════════════════════════
# Sections
# ════════════════════════════════════

def _section_header(doc, name, title, phone, email, github):
    """Name + job title + contact."""
    _para(doc, name or "姓名", size=20, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
    if title:
        _para(doc, title, size=11, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)
    parts = [p for p in [phone, email, github] if p]
    if parts:
        _para(doc, "  |  ".join(parts), size=9, align=WD_ALIGN_PARAGRAPH.CENTER, after=4,
              color=RGBColor(0x99, 0x99, 0x99))


def _section_education(doc, education):
    if not education:
        return
    _heading(doc, "教育背景")
    for edu in education:
        if not isinstance(edu, dict):
            continue
        school = edu.get("school", "")
        degree = edu.get("degree", "")
        major = edu.get("major", "")
        start = edu.get("start", "")
        end = edu.get("end", "")
        gpa = edu.get("gpa", "")
        courses = edu.get("courses", edu.get("key_courses", ""))

        left = "  |  ".join(p for p in [school, degree, major] if p)
        right = f"{start} — {end}" if start or end else ""
        _entry(doc, left, right)

        extras = []
        if gpa:
            extras.append(f"GPA: {gpa}")
        if courses:
            extras.append(f"主修: {courses}")
        if extras:
            _sub(doc, "  |  ".join(extras))


def _section_skills(doc, skills):
    if not skills:
        return
    _heading(doc, "专业技能")
    # Group into lines by category for readability
    text = "、".join(str(s) for s in skills)
    _para(doc, text, size=10, after=4)


def _section_projects(doc, projects, optimized):
    data = optimized or projects or []
    if not data:
        return
    _heading(doc, "项目经历")

    for proj in data:
        if not isinstance(proj, dict):
            continue
        name = proj.get("name", "")
        role = proj.get("role", "")
        desc = proj.get("description", "")
        tech = proj.get("tech_stack", "")
        start = proj.get("start", "")
        end = proj.get("end", "")
        highlights = proj.get("highlights", [])

        right = f"{start} — {end}" if start or end else ""
        _entry(doc, name, right)

        if role:
            _sub(doc, f"角色: {role}")
        if tech:
            _sub(doc, f"技术栈: {tech}")
        if desc:
            _bullet(doc, desc.strip())
        for h in (highlights or []):
            if h:
                _bullet(doc, str(h).strip())


def _section_internships(doc, internships):
    if not internships:
        return
    _heading(doc, "实习经历")
    for i in internships:
        if not isinstance(i, dict):
            continue
        company = i.get("company", "")
        role = i.get("role", "")
        desc = i.get("description", "")
        start = i.get("start", "")
        end = i.get("end", "")

        left = f"{company}  ·  {role}" if role else company
        right = f"{start} — {end}" if start or end else ""
        _entry(doc, left, right)
        if desc:
            _bullet(doc, desc.strip())


def _section_awards(doc, awards):
    if not awards:
        return
    _heading(doc, "获奖情况")
    for a in awards:
        if isinstance(a, dict):
            name = a.get("name", a.get("title", ""))
            date = a.get("date", a.get("year", ""))
            text = f"{name}（{date}）" if date else str(name)
        else:
            text = str(a)
        _bullet(doc, text)


def _section_strengths(doc, text):
    if not text:
        return
    _heading(doc, "个人优势")
    # Split into bullets if it contains sentence breaks
    import re
    parts = re.split(r"[。！？；\n]+", text)
    parts = [p.strip() for p in parts if len(p.strip()) > 6]
    if len(parts) >= 2:
        for p in parts[:5]:
            _bullet(doc, p)
    else:
        _para(doc, text.strip(), size=10)


# ════════════════════════════════════
# Main
# ════════════════════════════════════

def generate_resume_docx(
    full_name: str = "",
    job_title: str = "",
    phone: str = "",
    email: str = "",
    github: str = "",
    website: str = "",
    education: list | None = None,
    projects: list | None = None,
    skills: list | None = None,
    internships: list | None = None,
    awards: list | None = None,
    self_evaluation: str = "",
    optimized_projects: list | None = None,
    jd_keywords: list | None = None,
    job_direction: str | None = None,
) -> io.BytesIO:
    doc = Document()

    s = doc.sections[0]
    s.top_margin = MARGIN
    s.bottom_margin = Cm(1.5)
    s.left_margin = MARGIN
    s.right_margin = MARGIN

    # Default style
    style = doc.styles['Normal']
    style.font.name = FONT
    style.font.size = Pt(10)
    style.paragraph_format.line_spacing = 1.2
    rPr = style.element.get_or_add_rPr()
    rFonts = OxmlElement('w:rFonts')
    rFonts.set(qn('w:eastAsia'), FONT)
    rPr.insert(0, rFonts)

    _section_header(doc, full_name, job_title, phone, email, github)
    _section_education(doc, education or [])
    _section_skills(doc, skills or [])
    _section_projects(doc, projects or [], optimized_projects)
    _section_internships(doc, internships or [])
    _section_awards(doc, awards or [])
    _section_strengths(doc, self_evaluation)

    buf = io.BytesIO()
    doc.save(buf)
    buf.seek(0)
    return buf
