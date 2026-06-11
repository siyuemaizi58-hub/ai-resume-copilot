"use client";

import { useState } from "react";
import { analyzeMatch, MatchResult } from "@/lib/api";

export default function MatchPage() {
  const [jdId, setJdId] = useState("");
  const [resumeId, setResumeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!jdId || !resumeId) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await analyzeMatch(jdId, resumeId);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "分析失败");
    } finally {
      setLoading(false);
    }
  };

  const score = result?.match_score ?? 0;
  const getScoreInfo = () => {
    if (score >= 80)
      return { color: "#22C55E", label: "高度匹配", glow: "rgba(34,197,94,0.3)" };
    if (score >= 60)
      return { color: "#F59E0B", label: "中等匹配", glow: "rgba(245,158,11,0.3)" };
    return { color: "#EF4444", label: "差距较大", glow: "rgba(239,68,68,0.3)" };
  };
  const scoreInfo = getScoreInfo();
  const circumference = 2 * Math.PI * 80;
  const dashOffset =
    circumference - (score / 100) * circumference;

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-10">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-2">
            Step 3
          </p>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">匹配度分析</span>
          </h1>
          <p className="text-[#71717A] text-sm">
            多维度对比简历与岗位需求，量化匹配程度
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
            onClick={handleAnalyze}
            disabled={loading || !jdId || !resumeId}
            className="btn-primary w-full py-3 text-sm font-medium flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI 分析中...
              </>
            ) : (
              <>
                <span>🎯</span> 开始匹配分析
              </>
            )}
          </button>
          {error && (
            <p className="text-red-400 text-xs mt-4 text-center">{error}</p>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="glass p-16 text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-6 relative">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="6"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${circumference}`}
                  strokeDashoffset={`${circumference * 0.75}`}
                  className="animate-spin"
                  style={{ transformOrigin: "center", animationDuration: "2s" }}
                />
              </svg>
            </div>
            <p className="text-sm text-[#A1A1AA]">正在分析简历与 JD 的匹配度...</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-5 animate-slide-up">
            {/* Score card */}
            <div className="glass p-8 text-center relative overflow-hidden">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse at center, ${scoreInfo.glow} 0%, transparent 70%)`,
                  opacity: 0.3,
                }}
              />
              <div className="relative">
                <p className="text-xs text-[#52525B] uppercase tracking-wider mb-4">
                  匹配度评分
                </p>
                <div className="relative w-44 h-44 mx-auto mb-4">
                  <svg className="w-44 h-44 -rotate-90" viewBox="0 0 200 200">
                    {/* Background ring */}
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      fill="none"
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="8"
                    />
                    {/* Score ring */}
                    <circle
                      cx="100"
                      cy="100"
                      r="80"
                      fill="none"
                      stroke={scoreInfo.color}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-1000"
                      style={{
                        filter: `drop-shadow(0 0 12px ${scoreInfo.glow})`,
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="text-5xl font-bold tracking-tighter"
                      style={{ color: scoreInfo.color }}
                    >
                      {score}
                    </span>
                    <span className="text-sm text-[#71717A]">分</span>
                  </div>
                </div>
                <p
                  className="text-lg font-semibold"
                  style={{ color: scoreInfo.color }}
                >
                  {scoreInfo.label}
                </p>
                <p className="text-xs text-[#52525B] mt-2">
                  {score >= 80
                    ? "简历与岗位高度匹配，投递成功率很高"
                    : score >= 60
                    ? "有一定匹配度，建议针对性优化后再投递"
                    : "匹配度偏低，请重点补充缺失技能"}
                </p>
              </div>
            </div>

            {/* Advantage skills */}
            <div className="glass p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-xs font-medium text-[#A1A1AA]">
                  优势技能
                </span>
                <span className="text-[10px] text-[#52525B]">
                  {result.advantage_skills?.length ?? 0} 项
                </span>
              </div>
              {result.advantage_skills && result.advantage_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.advantage_skills.map((s, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium px-3 py-1.5 rounded-full"
                      style={{
                        background: "rgba(34,197,94,0.1)",
                        color: "#86EFAC",
                        border: "1px solid rgba(34,197,94,0.2)",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#52525B]">暂无</p>
              )}
            </div>

            {/* Missing skills */}
            <div className="glass p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-xs font-medium text-[#A1A1AA]">
                  缺失技能
                </span>
                <span className="text-[10px] text-[#52525B]">
                  {result.missing_skills?.length ?? 0} 项
                </span>
              </div>
              {result.missing_skills && result.missing_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map((s, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium px-3 py-1.5 rounded-full"
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        color: "#FCA5A5",
                        border: "1px solid rgba(239,68,68,0.2)",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-green-400">🎉 没有明显缺失技能</p>
              )}
            </div>

            {/* Optimization tips */}
            <div className="glass p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="text-xs font-medium text-[#A1A1AA]">
                  优化建议
                </span>
                <span className="text-[10px] text-[#52525B]">
                  {result.optimization_tips?.length ?? 0} 条
                </span>
              </div>
              <div className="space-y-3">
                {result.optimization_tips?.map((tip, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-brand-400 font-mono text-xs mt-0.5 flex-shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm text-[#D4D4D8] leading-relaxed">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Next step */}
            <div className="text-center pt-4">
              <a
                href="/interview"
                className="btn-primary px-8 py-3 text-sm font-medium inline-flex items-center gap-2"
              >
                下一步：模拟面试
                <span className="opacity-70">→</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
