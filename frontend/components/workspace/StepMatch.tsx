"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProject } from "@/lib/project-context";
import { analyzeMatch } from "@/lib/api";
import {
  Target,
  Crosshair,
  TrendingUp,
  CheckCircle,
  XCircle,
  Lightbulb,
  Trophy,
} from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const tagVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0, 0, 1, 1] as const } },
};

function ScoreRing({ score }: { score: number | null | undefined }) {
  const s = score ?? 0;
  const color = s >= 70 ? "#22c55e" : s >= 40 ? "#f59e0b" : "#ef4444";
  const textColor = s >= 70 ? "text-green-400" : s >= 40 ? "text-amber-400" : "text-red-400";
  const label = s >= 70 ? "匹配度较高" : s >= 40 ? "有优化空间" : "差距较大";
  const circumference = 264;

  return (
    <motion.div variants={itemVariants} className="glass !rounded-2xl !p-8 text-center">
      <div className="relative w-28 h-28 mx-auto mb-5">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - (s / 100) * circumference }}
            transition={{ duration: 1.5, ease: [0, 0, 1, 1] as const, delay: 0.3 }}
          />
        </svg>
        <motion.span
          className="absolute inset-0 flex items-center justify-center text-3xl font-black text-white"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          {score ?? "?"}
        </motion.span>
      </div>
      <motion.p className={`text-lg font-bold ${textColor} mb-1`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
        {s} 分
      </motion.p>
      <motion.p className="text-sm text-gray-500" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
        {label}
      </motion.p>
    </motion.div>
  );
}

export default function StepMatch() {
  const { activeProject, refreshProject } = useProject();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const existingResult = activeProject?.match;
  const jdId = activeProject?.jd_analysis?.id;
  const resumeId = activeProject?.resume?.id;

  const handleAnalyze = async () => {
    if (!jdId || !resumeId) return;
    setLoading(true);
    setError("");
    try {
      await analyzeMatch(jdId, resumeId, activeProject?.id);
      await refreshProject();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "分析失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="max-w-3xl mx-auto px-6 py-8 space-y-5"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {/* Input / Launch */}
      {!existingResult && (
        <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Crosshair className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">匹配分析</h2>
              <p className="text-xs text-gray-500">AI 评估你的简历与岗位的匹配度</p>
            </div>
          </div>

          {(!jdId || !resumeId) ? (
            <p className="text-amber-400 text-sm">请先完成 JD 分析和简历生成</p>
          ) : (
            <motion.button
              onClick={handleAnalyze}
              disabled={loading}
              className="btn-primary w-full !py-3.5 flex items-center justify-center gap-2 text-base"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />AI 分析中...</>
              ) : (
                <><TrendingUp className="w-4 h-4" />开始匹配分析</>
              )}
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Result */}
      <AnimatePresence>
        {existingResult && (
          <motion.div className="space-y-5" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
            <ScoreRing score={existingResult.match_score} />

            {existingResult.advantage_skills && existingResult.advantage_skills.length > 0 && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-green-400 font-semibold mb-3"><Trophy className="w-4 h-4" />优势技能</h3>
                <div className="flex flex-wrap gap-2">
                  {existingResult.advantage_skills.map((s, i) => (
                    <motion.span key={i} variants={tagVariants} className="px-3 py-1.5 rounded-full text-xs font-medium bg-green-500/10 text-green-300 border border-green-500/20">{s}</motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {existingResult.missing_skills && existingResult.missing_skills.length > 0 && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-red-400 font-semibold mb-3"><XCircle className="w-4 h-4" />缺失技能</h3>
                <div className="flex flex-wrap gap-2">
                  {existingResult.missing_skills.map((s, i) => (
                    <motion.span key={i} variants={tagVariants} className="px-3 py-1.5 rounded-full text-xs font-medium bg-red-500/10 text-red-300 border border-red-500/20">{s}</motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {existingResult.optimization_tips && existingResult.optimization_tips.length > 0 && (
              <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
                <h3 className="flex items-center gap-2 text-indigo-400 font-semibold mb-4"><Lightbulb className="w-4 h-4" />优化建议</h3>
                <div className="space-y-3">
                  {existingResult.optimization_tips.map((t, i) => (
                    <motion.div key={i} variants={itemVariants} className="flex gap-3 text-sm text-gray-300 bg-white/[0.02] rounded-xl p-3.5 border border-white/5">
                      <span className="text-indigo-400 font-bold flex-shrink-0">{i + 1}.</span>{t}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <CheckCircle className="w-4 h-4 text-green-400" /> 匹配分析完成
              </div>
              <button onClick={() => refreshProject()} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">重新分析</button>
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
