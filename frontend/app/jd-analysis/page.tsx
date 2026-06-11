"use client";

import { useState } from "react";
import { analyzeJD, JDAnalysisResult } from "@/lib/api";

export default function JDAnalysisPage() {
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JDAnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [analyzed, setAnalyzed] = useState(false);

  const handleAnalyze = async () => {
    if (!jdText.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await analyzeJD(jdText);
      setResult(data);
      setAnalyzed(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "分析失败，请检查 API 配置");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-2">
            Step 1
          </p>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">JD 智能解析</span>
          </h1>
          <p className="text-[#71717A] text-sm">
            粘贴岗位描述，AI 自动提取技术栈、技能要求和关键词
          </p>
        </div>

        {/* Input area */}
        <div className="glass p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <span className="text-white text-[9px] font-bold">AI</span>
            </div>
            <span className="text-xs text-[#A1A1AA]">粘贴 JD 内容，我将为你分析</span>
          </div>

          <textarea
            rows={8}
            className="glass-input w-full p-4 text-sm resize-none"
            placeholder="请粘贴完整的岗位 JD 内容...&#10;&#10;例如：&#10;岗位职责：&#10;1. 负责前端架构设计和核心功能开发...&#10;&#10;任职要求：&#10;1. 3年以上前端开发经验...&#10;2. 精通 React、TypeScript..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
          />

          <div className="flex items-center justify-between mt-4">
            <span className="text-[10px] text-[#52525B]">
              {jdText.length} 字符 · 支持中英文 JD
            </span>
            <button
              onClick={handleAnalyze}
              disabled={loading || !jdText.trim()}
              className="btn-primary px-6 py-2.5 text-sm font-medium flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  分析中...
                </>
              ) : (
                <>
                  <span>⚡</span> 开始分析
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
              {error}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="glass p-8 text-center animate-fade-in">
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
            <p className="text-sm text-[#A1A1AA]">AI 正在解析 JD 内容...</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-4 animate-slide-up">
            {/* AI response header */}
            <div className="flex items-center gap-2 px-1">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                <span className="text-white text-[9px] font-bold">AI</span>
              </div>
              <span className="text-xs text-[#A1A1AA]">分析完成</span>
            </div>

            {/* Job title */}
            <div className="glass p-6">
              <p className="text-[10px] font-mono text-[#52525B] uppercase tracking-wider mb-2">
                岗位名称
              </p>
              <h2 className="text-2xl font-bold text-white">
                {result.job_title || "未识别"}
              </h2>
            </div>

            {/* Tech stack */}
            <ResultSection
              title="技术栈"
              items={result.tech_stack}
              color="brand"
            />

            {/* Required skills */}
            <ResultSection
              title="必备技能"
              items={result.required_skills}
              color="red"
            />

            {/* Bonus skills */}
            <ResultSection
              title="加分技能"
              items={result.bonus_skills}
              color="accent"
            />

            {/* Keywords */}
            <ResultSection
              title="关键词"
              items={result.keywords}
              color="purple"
            />

            {/* ID display */}
            <div className="glass p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#52525B]">分析 ID</span>
                <p className="text-sm font-mono text-[#A1A1AA]">{result.id}</p>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(result.id);
                }}
                className="btn-glass px-4 py-2 text-xs"
              >
                复制 ID
              </button>
            </div>

            {/* Next step */}
            <div className="text-center pt-4">
              <a
                href="/resume"
                className="btn-primary px-8 py-3 text-sm font-medium inline-flex items-center gap-2"
              >
                下一步：录入个人经历
                <span className="opacity-70">→</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultSection({
  title,
  items,
  color,
}: {
  title: string;
  items: string[] | null;
  color: "brand" | "accent" | "red" | "purple";
}) {
  if (!items || items.length === 0) return null;

  const colorMap = {
    brand: {
      bg: "rgba(79,70,229,0.1)",
      text: "#A5B4FC",
      border: "rgba(79,70,229,0.2)",
      dot: "#4F46E5",
    },
    accent: {
      bg: "rgba(6,182,212,0.1)",
      text: "#67E8F9",
      border: "rgba(6,182,212,0.2)",
      dot: "#06B6D4",
    },
    red: {
      bg: "rgba(239,68,68,0.1)",
      text: "#FCA5A5",
      border: "rgba(239,68,68,0.2)",
      dot: "#EF4444",
    },
    purple: {
      bg: "rgba(168,85,247,0.1)",
      text: "#C4B5FD",
      border: "rgba(168,85,247,0.2)",
      dot: "#A855F7",
    },
  };

  const c = colorMap[color];

  return (
    <div className="glass p-5">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: c.dot }}
        />
        <span className="text-xs text-[#A1A1AA]">{title}</span>
        <span className="text-[10px] text-[#52525B] ml-auto">
          {items.length} 项
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span
            key={i}
            className="text-xs font-medium px-3 py-1.5 rounded-full transition-all hover:scale-105"
            style={{
              background: c.bg,
              color: c.text,
              border: `1px solid ${c.border}`,
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
