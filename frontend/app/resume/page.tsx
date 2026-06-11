"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { saveExperience, uploadPDF, generateResume, ResumeResult } from "@/lib/api";

function FormSection({ title, items, setItems, fields }: {
  title: string;
  items: Record<string, string>[];
  setItems: (items: any[]) => void;
  fields: { key: string; label: string; placeholder: string }[];
}) {
  const add = () =>
    setItems([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))]);
  const remove = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const update = (i: number, key: string, val: string) => {
    const next = [...items];
    next[i] = { ...next[i], [key]: val };
    setItems(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#A1A1AA]">{title}</span>
        <button
          onClick={add}
          className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          + 添加
        </button>
      </div>
      {items.map((item, i) => (
        <div
          key={i}
          className="grid grid-cols-2 md:grid-cols-3 gap-2 p-4 rounded-xl relative"
          style={{ background: "rgba(255,255,255,0.02)" }}
        >
          {fields.map((f) => (
            <div key={f.key} className="space-y-1">
              <label className="text-[10px] text-[#52525B]">{f.label}</label>
              <input
                className="glass-input w-full px-2.5 py-1.5 text-xs"
                placeholder={f.placeholder}
                value={item[f.key] || ""}
                onChange={(e) => update(i, f.key, e.target.value)}
              />
            </div>
          ))}
          {items.length > 1 && (
            <button
              onClick={() => remove(i)}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] flex items-center justify-center hover:bg-red-500/30 transition-colors"
            >
              ×
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ResumePage() {
  const [education, setEducation] = useState([
    { school: "", degree: "", major: "", start: "", end: "", gpa: "" },
  ]);
  const [projects, setProjects] = useState([
    { name: "", role: "", description: "", tech_stack: "", start: "", end: "" },
  ]);
  const [skills, setSkills] = useState("");
  const [internships, setInternships] = useState([
    { company: "", role: "", description: "", start: "", end: "" },
  ]);
  const [expId, setExpId] = useState("");
  const [jdId, setJdId] = useState("");
  const [genLoading, setGenLoading] = useState(false);
  const [resume, setResume] = useState<ResumeResult | null>(null);
  const [expLoading, setExpLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"input" | "generate">("input");

  const handleSaveExperience = async () => {
    setExpLoading(true);
    setError("");
    try {
      const data = await saveExperience({
        education: education.filter((e) => e.school),
        projects: projects.filter((p) => p.name),
        skills: skills
          .split(/[,，\n]+/)
          .map((s) => s.trim())
          .filter(Boolean),
        internships: internships.filter((i) => i.company),
      });
      setExpId(data.id);
      setStep("generate");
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
      const data = await uploadPDF(file);
      setExpId(data.id);
      setStep("generate");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "PDF上传失败");
    } finally {
      setExpLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!jdId || !expId) return;
    setGenLoading(true);
    setError("");
    setResume(null);
    try {
      const data = await generateResume(jdId, expId);
      setResume(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-2">
            Step 2
          </p>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">AI 简历生成</span>
          </h1>
          <p className="text-[#71717A] text-sm">
            录入个人经历，AI 为你生成针对 JD 优化的专业简历
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-4 mb-8">
          <div
            className={`flex items-center gap-2 ${
              step === "input" ? "opacity-100" : "opacity-50"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                step === "input"
                  ? "bg-brand-600 text-white"
                  : "bg-white/10 text-[#71717A]"
              }`}
            >
              1
            </div>
            <span className="text-xs font-medium text-[#A1A1AA]">
              录入经历
            </span>
          </div>
          <div className="flex-1 h-px bg-white/[0.08]" />
          <div
            className={`flex items-center gap-2 ${
              step === "generate" ? "opacity-100" : "opacity-50"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                step === "generate"
                  ? "bg-brand-600 text-white"
                  : "bg-white/10 text-[#71717A]"
              }`}
            >
              2
            </div>
            <span className="text-xs font-medium text-[#A1A1AA]">
              生成简历
            </span>
          </div>
        </div>

        {/* Step 1: Input */}
        {step === "input" && (
          <div className="space-y-6 animate-slide-up">
            {/* File Upload */}
            <div className="glass p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xl">📎</span>
                <div>
                  <h3 className="text-sm font-medium text-white">
                    上传简历文件
                  </h3>
                  <p className="text-xs text-[#71717A]">
                    自动提取文本内容，无需手动填写
                  </p>
                </div>
              </div>
              <label className="block w-full p-8 border-2 border-dashed border-white/[0.08] rounded-xl text-center cursor-pointer hover:border-brand-500/30 transition-all duration-200 hover:bg-brand-500/[0.02]">
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handlePDFUpload}
                  className="hidden"
                />
                <div className="text-3xl mb-2 opacity-40">📤</div>
                <p className="text-sm text-[#A1A1AA]">
                  点击上传或拖拽简历文件
                </p>
                <p className="text-[10px] text-[#52525B] mt-1">
                  支持 .pdf / .docx / .doc 格式
                </p>
              </label>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-xs text-[#52525B]">或者手动填写</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            {/* Manual form */}
            <div className="glass p-6 space-y-6">
              <FormSection
                title="🎓 教育经历"
                items={education}
                setItems={setEducation}
                fields={[
                  { key: "school", label: "学校", placeholder: "清华大学" },
                  { key: "degree", label: "学历", placeholder: "本科" },
                  { key: "major", label: "专业", placeholder: "计算机科学" },
                  { key: "start", label: "开始", placeholder: "2020-09" },
                  { key: "end", label: "结束", placeholder: "2024-06" },
                  { key: "gpa", label: "GPA", placeholder: "3.8/4.0" },
                ]}
              />

              <FormSection
                title="💻 项目经历"
                items={projects}
                setItems={setProjects}
                fields={[
                  { key: "name", label: "项目名称", placeholder: "电商平台" },
                  { key: "role", label: "角色", placeholder: "全栈开发" },
                  {
                    key: "description",
                    label: "描述",
                    placeholder: "负责后端API开发...",
                  },
                  {
                    key: "tech_stack",
                    label: "技术栈",
                    placeholder: "React, Python, PostgreSQL",
                  },
                  { key: "start", label: "开始", placeholder: "2023-03" },
                  { key: "end", label: "结束", placeholder: "2023-08" },
                ]}
              />

              <div className="space-y-2">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  🛠 技能标签
                </label>
                <textarea
                  rows={2}
                  className="glass-input w-full p-3 text-xs"
                  placeholder="Python, React, TypeScript, PostgreSQL..."
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />
                <p className="text-[10px] text-[#52525B]">
                  用逗号或换行分隔多个技能
                </p>
              </div>

              <FormSection
                title="🏢 实习经历"
                items={internships}
                setItems={setInternships}
                fields={[
                  { key: "company", label: "公司", placeholder: "字节跳动" },
                  {
                    key: "role",
                    label: "岗位",
                    placeholder: "后端开发实习生",
                  },
                  {
                    key: "description",
                    label: "描述",
                    placeholder: "参与XX系统开发...",
                  },
                  { key: "start", label: "开始", placeholder: "2023-06" },
                  { key: "end", label: "结束", placeholder: "2023-12" },
                ]}
              />

              <button
                onClick={handleSaveExperience}
                disabled={expLoading}
                className="btn-primary w-full py-3 text-sm font-medium"
              >
                {expLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    保存中...
                  </span>
                ) : (
                  "💾 保存个人经历"
                )}
              </button>

              {error && (
                <p className="text-red-400 text-xs text-center">{error}</p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Generate */}
        {step === "generate" && (
          <div className="space-y-6 animate-slide-up">
            {/* Link IDs */}
            <div className="glass p-6 space-y-4">
              <h3 className="text-sm font-medium text-white">
                🔗 关联信息
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-[#52525B]">
                    JD 分析 ID
                  </label>
                  <input
                    className="glass-input w-full px-3 py-2 text-xs"
                    placeholder="从 JD 分析页获取"
                    value={jdId}
                    onChange={(e) => setJdId(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-[#52525B]">
                    经历 ID
                  </label>
                  <input
                    className="glass-input w-full px-3 py-2 text-xs bg-white/[0.02]"
                    placeholder="自动填入"
                    value={expId}
                    readOnly
                  />
                </div>
              </div>
              <button
                onClick={() => setStep("input")}
                className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
              >
                ← 返回修改经历
              </button>
            </div>

            {/* Generate button */}
            <div className="glass p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-brand-500/20">
                <span className="text-white text-2xl">✨</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                准备生成
              </h3>
              <p className="text-sm text-[#A1A1AA] mb-6">
                AI 将根据 JD 要求优化你的简历，使用 STAR 法则重构项目描述
              </p>
              <button
                onClick={handleGenerate}
                disabled={genLoading || !jdId || !expId}
                className="btn-primary px-10 py-3.5 text-sm font-semibold"
              >
                {genLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI 正在生成简历...
                  </span>
                ) : (
                  "🚀 AI 生成定制简历"
                )}
              </button>
              {error && (
                <p className="text-red-400 text-xs mt-4 text-center">
                  {error}
                </p>
              )}
            </div>

            {/* Results */}
            {resume && (
              <div className="space-y-4 animate-slide-up">
                {/* Self evaluation */}
                <div className="glass p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                      <span className="text-white text-[9px] font-bold">AI</span>
                    </div>
                    <span className="text-xs text-[#A1A1AA]">自我评价</span>
                  </div>
                  <p className="text-sm text-[#D4D4D8] leading-relaxed">
                    {resume.self_evaluation}
                  </p>
                </div>

                {/* Skill stack */}
                {resume.skill_stack && resume.skill_stack.length > 0 && (
                  <div className="glass p-5">
                    <p className="text-xs text-[#A1A1AA] mb-3">🛠 技能栈</p>
                    <div className="flex flex-wrap gap-2">
                      {resume.skill_stack.map((s, i) => (
                        <span key={i} className="tag">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optimized projects */}
                {resume.optimized_projects &&
                  resume.optimized_projects.length > 0 && (
                    <div className="glass p-6">
                      <p className="text-xs text-[#A1A1AA] mb-4">
                        📁 优化项目
                      </p>
                      <div className="space-y-3">
                        {resume.optimized_projects.map(
                          (p: Record<string, unknown>, i) => (
                            <div
                              key={i}
                              className="p-4 rounded-xl"
                              style={{
                                background: "rgba(255,255,255,0.02)",
                              }}
                            >
                              <h4 className="text-sm font-semibold text-white">
                                {p.name as string}
                                <span className="text-[#71717A] text-xs ml-2 font-normal">
                                  — {p.role as string}
                                </span>
                              </h4>
                              <p className="text-xs text-[#A1A1AA] mt-2 leading-relaxed">
                                {p.description as string}
                              </p>
                              {Array.isArray(p.highlights) && (
                                <ul className="mt-2 space-y-1">
                                  {p.highlights.map((h, j) => (
                                    <li
                                      key={j}
                                      className="text-xs text-[#71717A] flex items-start gap-1.5"
                                    >
                                      <span className="text-brand-400 mt-1">
                                        •
                                      </span>
                                      {h as string}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {/* Full resume markdown */}
                {resume.full_resume && (
                  <div className="glass p-6">
                    <p className="text-xs text-[#A1A1AA] mb-4">
                      📋 完整简历
                    </p>
                    <div className="prose-resume max-h-96 overflow-y-auto">
                      <ReactMarkdown>{resume.full_resume}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* Resume ID */}
                <div className="glass p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#52525B]">
                      简历 ID
                    </span>
                    <p className="text-sm font-mono text-[#A1A1AA]">
                      {resume.id}
                    </p>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(resume.id)}
                    className="btn-glass px-4 py-2 text-xs"
                  >
                    复制 ID
                  </button>
                </div>

                {/* Next steps */}
                <div className="flex gap-3 pt-4">
                  <a
                    href="/match"
                    className="btn-primary flex-1 py-3 text-sm font-medium text-center"
                  >
                    → 匹配分析
                  </a>
                  <a
                    href="/interview"
                    className="btn-glass flex-1 py-3 text-sm font-medium text-center"
                  >
                    → 模拟面试
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
