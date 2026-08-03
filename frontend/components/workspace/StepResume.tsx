"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { useProject } from "@/lib/project-context";
import { saveExperience, uploadPDF, generateResume, API_URL } from "@/lib/api";
import {
  Save,
  Sparkles,
  ChevronRight,
  GraduationCap,
  FolderGit2,
  Wrench,
  Briefcase,
  Plus,
  X,
  CheckCircle,
  Upload,
  FileCode,
  Download,
  FileText,
  Printer,
} from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const } },
};

export default function StepResume() {
  const { activeProject, refreshProject } = useProject();
  const [education, setEducation] = useState<Record<string, string>[]>([{ school: "", degree: "", major: "", start: "", end: "", gpa: "" }]);
  const [projects, setProjects] = useState<Record<string, string>[]>([{ name: "", role: "", description: "", tech_stack: "", start: "", end: "" }]);
  const [skills, setSkills] = useState("");
  const [internships, setInternships] = useState<Record<string, string>[]>([{ company: "", role: "", description: "", start: "", end: "" }]);

  const [expLoading, setExpLoading] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  const existingExp = activeProject?.user_experience;
  const existingResume = activeProject?.resume;
  const jdId = activeProject?.jd_analysis?.id;

  const handleSaveExperience = async () => {
    setExpLoading(true);
    setError("");
    try {
      await saveExperience({
        education: education.filter((e) => e.school),
        projects: projects.filter((p) => p.name),
        skills: skills.split(/[,，\n]+/).map((s) => s.trim()).filter(Boolean),
        internships: internships.filter((i) => i.company),
        project_id: activeProject?.id,
      });
      await refreshProject();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setExpLoading(false);
    }
  };

  const handlePDFUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExpLoading(true);
    setError("");
    try {
      await uploadPDF(file, activeProject?.id);
      await refreshProject();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "PDF上传失败");
    } finally {
      setExpLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!jdId || !existingExp?.id) return;
    setGenLoading(true);
    setError("");
    try {
      await generateResume(jdId, existingExp.id, activeProject?.id);
      await refreshProject();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <motion.div
      className="max-w-3xl mx-auto px-6 py-8 space-y-5"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {/* No JD analysis warning */}
      {!jdId && (
        <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 text-center">
          <p className="text-amber-400 text-sm">请先完成 JD 分析</p>
        </motion.div>
      )}

      {/* Step: Save Experience */}
      {!existingResume && (
        <>
          <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Save className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="font-semibold text-white">个人经历</h2>
                <p className="text-xs text-gray-500">上传 PDF 或手动填写</p>
              </div>
            </div>

            {/* PDF Upload */}
            <div>
              <label className="flex items-center gap-2 text-sm text-gray-300 mb-2">
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                上传 PDF 简历（自动提取文本）
              </label>
              <input
                type="file"
                accept=".pdf"
                onChange={handlePDFUpload}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-indigo-500/20 file:text-indigo-300 hover:file:bg-indigo-500/30 file:cursor-pointer file:transition-colors"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-xs text-gray-600">或者手动填写</span>
              <div className="flex-1 h-px bg-white/5" />
            </div>

            {!existingExp && (
              <>
                <FormSection title="教育经历" icon={<GraduationCap className="w-4 h-4 text-blue-400" />} items={education} setItems={setEducation}
                  fields={[{ key: "school", label: "学校", placeholder: "清华大学" }, { key: "degree", label: "学历", placeholder: "本科" }, { key: "major", label: "专业", placeholder: "计算机科学" }, { key: "start", label: "开始", placeholder: "2020-09" }, { key: "end", label: "结束", placeholder: "2024-06" }, { key: "gpa", label: "GPA", placeholder: "3.8/4.0" }]} />
                <FormSection title="项目经历" icon={<FolderGit2 className="w-4 h-4 text-green-400" />} items={projects} setItems={setProjects}
                  fields={[{ key: "name", label: "项目名称", placeholder: "电商平台" }, { key: "role", label: "角色", placeholder: "全栈开发" }, { key: "description", label: "描述", placeholder: "负责后端API开发..." }, { key: "tech_stack", label: "技术栈", placeholder: "React, Python, PostgreSQL" }, { key: "start", label: "开始", placeholder: "2023-03" }, { key: "end", label: "结束", placeholder: "2023-08" }]} />
                <div>
                  <label className="flex items-center gap-2 text-sm text-gray-300 mb-2"><Wrench className="w-4 h-4 text-amber-400" />技能（逗号分隔）</label>
                  <textarea rows={2} className="glass-input" placeholder="Python, React, TypeScript..." value={skills} onChange={(e) => setSkills(e.target.value)} />
                </div>
                <FormSection title="实习经历" icon={<Briefcase className="w-4 h-4 text-purple-400" />} items={internships} setItems={setInternships}
                  fields={[{ key: "company", label: "公司", placeholder: "字节跳动" }, { key: "role", label: "岗位", placeholder: "后端开发实习生" }, { key: "description", label: "描述", placeholder: "参与XX系统开发..." }, { key: "start", label: "开始", placeholder: "2023-06" }, { key: "end", label: "结束", placeholder: "2023-12" }]} />
              </>
            )}

            <motion.button
              onClick={handleSaveExperience}
              disabled={expLoading}
              className="btn-primary w-full !py-3 flex items-center justify-center gap-2 text-base"
              whileTap={{ scale: 0.98 }}
            >
              {expLoading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</>
              ) : (
                <><Save className="w-4 h-4" />保存个人经历</>
              )}
            </motion.button>
          </motion.div>

          {/* Generate button */}
          {existingExp && (
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8 text-center">
              <div className="flex items-center gap-2 justify-center mb-1 text-green-400 text-sm">
                <CheckCircle className="w-4 h-4" /> 经历已保存
              </div>
              <motion.button
                onClick={handleGenerate}
                disabled={genLoading || !jdId}
                className="btn-primary w-full !py-4 flex items-center justify-center gap-2 text-lg font-bold mt-4"
                whileTap={{ scale: 0.98 }}
              >
                {genLoading ? (
                  <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />AI 正在生成简历...</>
                ) : (
                  <><Sparkles className="w-5 h-5" />AI 生成定制简历</>
                )}
              </motion.button>
            </motion.div>
          )}
        </>
      )}

      {/* Result */}
      <AnimatePresence>
        {existingResume && (
          <motion.div className="space-y-5" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
              <h3 className="flex items-center gap-2 text-sm text-indigo-400 font-medium mb-3"><Sparkles className="w-4 h-4" />自我评价</h3>
              <p className="text-gray-300 leading-relaxed">{existingResume.self_evaluation}</p>
            </motion.div>

            {existingResume.skill_stack && existingResume.skill_stack.length > 0 && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-sm text-emerald-400 font-medium mb-3"><Wrench className="w-4 h-4" />技能栈</h3>
                <div className="flex flex-wrap gap-2">
                  {existingResume.skill_stack.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">{s}</span>
                  ))}
                </div>
              </motion.div>
            )}

            {existingResume.optimized_projects && existingResume.optimized_projects.length > 0 && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-sm text-purple-400 font-medium mb-4"><FolderGit2 className="w-4 h-4" />优化项目</h3>
                <div className="space-y-3">
                  {existingResume.optimized_projects.map((p: Record<string, unknown>, i: number) => (
                    <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                      <p className="font-semibold text-white">{p.name as string}
                        <span className="text-gray-400 text-sm font-normal ml-2">— {p.role as string}</span>
                      </p>
                      <p className="text-sm text-gray-300 mt-1.5">{p.description as string}</p>
                      {Boolean(p.highlights) && (
                        <ul className="mt-2.5 space-y-1">
                          {(p.highlights as string[]).map((h, j) => (
                            <li key={j} className="flex items-start gap-2 text-sm text-gray-400">
                              <CheckCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />{h}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {existingResume.full_resume && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-sm text-blue-400 font-medium mb-4"><FileCode className="w-4 h-4" />完整简历</h3>
                <div className="prose-resume glass-input !rounded-xl !p-6 max-h-96 overflow-y-auto">
                  <ReactMarkdown>{existingResume.full_resume}</ReactMarkdown>
                </div>
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-5 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <CheckCircle className="w-4 h-4 text-green-400" /> 简历生成完成
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => refreshProject()} className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2">重新生成</button>
                {/* Export Word */}
                <motion.button
                  onClick={async () => {
                    setDownloading(true);
                    await downloadResumeDocx(existingResume.id);
                    setDownloading(false);
                  }}
                  disabled={downloading}
                  className="flex items-center gap-1.5 text-xs bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                  whileTap={{ scale: 0.97 }}
                >
                  {downloading ? (
                    <span className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  导出Word
                </motion.button>
                {/* Export PDF */}
                <motion.button
                  onClick={() => printResumeAsPdf(existingResume)}
                  className="flex items-center gap-1.5 text-xs bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
                  whileTap={{ scale: 0.97 }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  导出PDF
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />{error}
        </motion.p>
      )}
    </motion.div>
  );
}

// Word export — fetches .docx with auth headers and triggers download
async function downloadResumeDocx(resumeId: string) {
  const url = `${API_URL}/api/resume/${resumeId}/export-docx`;
  const headers: Record<string, string> = {};
  try {
    const raw = localStorage.getItem("auth_tokens");
    if (raw) {
      const tokens = JSON.parse(raw);
      if (tokens.access_token) {
        headers["Authorization"] = `Bearer ${tokens.access_token}`;
      }
    }
  } catch {}

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "下载失败" }));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    // Extract filename from Content-Disposition or use fallback
    const disposition = res.headers.get("Content-Disposition");
    const match = disposition?.match(/filename\*?=UTF-8''(.+)/);
    a.download = match ? decodeURIComponent(match[1]) : "简历.docx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  } catch (e) {
    alert(e instanceof Error ? e.message : "导出失败");
  }
}

// PDF export — opens a new window with print-optimized resume layout
function printResumeAsPdf(resume: {
  self_evaluation?: string | null;
  skill_stack?: string[] | null;
  optimized_projects?: Record<string, unknown>[] | null;
  full_resume?: string | null;
}) {
  const skillsHtml = resume.skill_stack?.length
    ? `<div class="section"><h2>技能清单</h2><div class="skills">${resume.skill_stack.map((s) => `<span class="tag">${s}</span>`).join("")}</div></div>`
    : "";

  const projectsHtml = resume.optimized_projects?.length
    ? `<div class="section"><h2>项目经历</h2>${resume.optimized_projects.map((p: Record<string, unknown>) => `
      <div class="entry">
        <div class="entry-header"><strong>${p.name || ""}</strong>${p.role ? ` · ${p.role}` : ""}</div>
        <div class="tech">${p.tech_stack || ""}</div>
        <p>${p.description || ""}</p>
        ${(p.highlights as string[])?.length ? `<ul>${(p.highlights as string[]).map((h) => `<li>${h}</li>`).join("")}</ul>` : ""}
      </div>`).join("")}</div>`
    : "";

  const evalHtml = resume.self_evaluation
    ? `<div class="section"><h2>自我评价</h2><p>${resume.self_evaluation}</p></div>`
    : "";

  const fullHtml = resume.full_resume
    ? `<div class="section"><h2>完整简历</h2><pre>${resume.full_resume}</pre></div>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>简历</title>
  <style>
    @page { size: A4; margin: 2cm; }
    body { font-family: "Microsoft YaHei", "PingFang SC", "Helvetica Neue", Arial, sans-serif; font-size: 13px; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 40px 20px; }
    h2 { font-size: 16px; color: #1e3a5f; border-bottom: 1.5px solid #ddd; padding-bottom: 6px; margin: 24px 0 12px; }
    .section { margin-bottom: 16px; }
    .skills { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag { background: #f0f4f8; color: #2c6fad; padding: 4px 12px; border-radius: 12px; font-size: 12px; }
    .entry { margin-bottom: 12px; }
    .entry-header { font-size: 14px; margin-bottom: 2px; }
    .tech { color: #888; font-size: 11px; margin-bottom: 4px; }
    ul { margin: 4px 0 0; padding-left: 20px; }
    li { font-size: 12px; margin-bottom: 2px; }
    pre { white-space: pre-wrap; font-family: inherit; font-size: 12px; color: #555; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  ${skillsHtml}
  ${projectsHtml}
  ${evalHtml}
  ${fullHtml}
  <script>window.onload = () => setTimeout(() => window.print(), 300);</script>
</body>
</html>`;

  const w = window.open("", "_blank", "width=900,height=700");
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}

// Reusable form section
function FormSection({ title, icon, items, setItems, fields }: {
  title: string; icon: React.ReactNode; items: Record<string, string>[];
  setItems: (items: Record<string, string>[]) => void;
  fields: { key: string; label: string; placeholder: string }[];
}) {
  const add = () => setItems([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))]);
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const update = (i: number, key: string, val: string) => {
    const next = [...items]; next[i] = { ...next[i], [key]: val }; setItems(next);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="flex items-center gap-2 text-sm font-medium text-gray-300">{icon}{title}</span>
        <button onClick={add} className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1 rounded-lg hover:bg-indigo-500/10"><Plus className="w-3 h-3" />添加</button>
      </div>
      {items.map((item, i) => (
        <div key={i} className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl relative">
          {fields.map((f) => (
            <input key={f.key} className="glass-input text-xs" placeholder={f.label} value={item[f.key] || ""} onChange={(e) => update(i, f.key, e.target.value)} />
          ))}
          {items.length > 1 && (
            <button onClick={() => remove(i)} className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-gray-700 transition-colors shadow-lg"><X className="w-3 h-3" /></button>
          )}
        </div>
      ))}
    </div>
  );
}
