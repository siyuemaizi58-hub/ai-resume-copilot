"use client";

import { useState } from "react";
import { generateInterview, InterviewResult } from "@/lib/api";

export default function InterviewPage() {
  const [jdId, setJdId] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InterviewResult | null>(null);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const handleGenerate = async () => {
    if (!jdId || !resumeId) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await generateInterview(jdId, resumeId);
      setResult(data);
      // Auto-expand first question
      if (data.tech_questions?.[0]) {
        setExpanded({ "tech-0": true });
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (key: string) =>
    setExpanded((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-2">
            Step 4
          </p>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">AI 模拟面试</span>
          </h1>
          <p className="text-[#71717A] text-sm">
            基于岗位和简历，AI 扮演面试官生成专业面试题
          </p>
        </div>

        {/* Input */}
        <div className="glass p-6 mb-8">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="space-y-1.5">
              <label className="text-[10px] text-[#52525B]">JD 分析 ID</label>
              <input
                className="glass-input w-full px-3 py-2 text-xs"
                placeholder="JD 分析结果 ID"
                value={jdId}
                onChange={(e) => setJdId(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] text-[#52525B]">简历 ID</label>
              <input
                className="glass-input w-full px-3 py-2 text-xs"
                placeholder="生成简历 ID"
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
              />
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || !jdId || !resumeId}
            className="btn-primary w-full py-3 text-sm font-medium flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI 正在生成面试题...
              </>
            ) : (
              <>
                <span>💬</span> 生成模拟面试题
              </>
            )}
          </button>
          {error && (
            <p className="text-red-400 text-xs mt-4 text-center">{error}</p>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="glass p-12 text-center animate-fade-in">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" />
              <div
                className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"
                style={{ animationDelay: "0.15s" }}
              />
              <div
                className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"
                style={{ animationDelay: "0.3s" }}
              />
            </div>
            <p className="text-sm text-[#A1A1AA]">
              AI 面试官正在准备题目...
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-slide-up">
            {/* Tech questions */}
            <QuestionSection
              title="🔧 技术面试题"
              subtitle={`${result.tech_questions?.length ?? 0} 题`}
              accentColor="#4F46E5"
              questions={result.tech_questions}
              expanded={expanded}
              toggle={toggle}
              prefix="tech"
            />

            {/* Project questions */}
            <QuestionSection
              title="📂 项目面试题"
              subtitle={`${result.project_questions?.length ?? 0} 题`}
              accentColor="#06B6D4"
              questions={result.project_questions}
              expanded={expanded}
              toggle={toggle}
              prefix="proj"
            />

            {/* Deep questions */}
            <QuestionSection
              title="🔍 深度追问"
              subtitle={`${result.deep_questions?.length ?? 0} 题`}
              accentColor="#A855F7"
              questions={result.deep_questions}
              expanded={expanded}
              toggle={toggle}
              prefix="deep"
            />

            {/* Done */}
            <div className="text-center pt-4">
              <a
                href="/"
                className="btn-glass px-8 py-3 text-sm font-medium inline-flex items-center gap-2"
              >
                ← 返回首页
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionSection({
  title,
  subtitle,
  accentColor,
  questions,
  expanded,
  toggle,
  prefix,
}: {
  title: string;
  subtitle: string;
  accentColor: string;
  questions: { question: string; answer_hint: string }[] | null;
  expanded: Record<string, boolean>;
  toggle: (key: string) => void;
  prefix: string;
}) {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: accentColor }}
        />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <span className="text-[10px] text-[#52525B]">{subtitle}</span>
      </div>

      <div className="space-y-2">
        {questions.map((q, i) => {
          const key = `${prefix}-${i}`;
          const isOpen = expanded[key];

          return (
            <div
              key={key}
              className="glass overflow-hidden transition-all duration-200"
              style={{
                borderLeft: isOpen
                  ? `2px solid ${accentColor}`
                  : "2px solid transparent",
              }}
            >
              <button
                onClick={() => toggle(key)}
                className="w-full text-left px-5 py-4 flex items-start gap-3 hover:bg-white/[0.02] transition-colors"
              >
                <span
                  className="text-xs font-mono flex-shrink-0 mt-0.5"
                  style={{ color: accentColor }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-[#D4D4D8] flex-1 leading-relaxed">
                  {q.question}
                </span>
                <span
                  className={`text-[10px] text-[#52525B] flex-shrink-0 mt-1 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              {isOpen && (
                <div
                  className="px-5 pb-5 animate-slide-up"
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.04)",
                    background: "rgba(255,255,255,0.01)",
                  }}
                >
                  <div className="flex items-start gap-2 mt-4">
                    <span className="text-[10px] mt-0.5">💡</span>
                    <div>
                      <p className="text-[10px] text-[#52525B] uppercase tracking-wider mb-1.5">
                        参考答案
                      </p>
                      <p className="text-sm text-[#A1A1AA] leading-relaxed">
                        {q.answer_hint}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
