"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProject } from "@/lib/project-context";
import { analyzeJD } from "@/lib/api";
import {
  Search,
  Sparkles,
  Briefcase,
  Zap,
  CheckCircle,
  Star,
  Tag,
  ArrowRight,
} from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const tagVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: [0, 0, 1, 1] as const } },
};

export default function StepJDAnalysis() {
  const { activeProject, refreshProject } = useProject();
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const existingResult = activeProject?.jd_analysis;

  const handleAnalyze = async () => {
    if (!jdText.trim()) return;
    setLoading(true);
    setError("");
    try {
      await analyzeJD(jdText, activeProject?.id);
      await refreshProject();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "分析失败");
    } finally {
      setLoading(false);
    }
  };

  const tags = (title: string, items: string[] | null | undefined, icon: React.ReactNode, color: string) => {
    if (!items || items.length === 0) return null;
    return (
      <motion.div variants={itemVariants}>
        <p className="flex items-center gap-2 text-sm text-gray-400 mb-2.5">{icon}{title}</p>
        <div className="flex flex-wrap gap-2">
          {items.map((item, i) => (
            <motion.span
              key={i}
              variants={tagVariants}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border ${color}`}
            >
              {item}
            </motion.span>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <motion.div
      className="max-w-3xl mx-auto px-6 py-8 space-y-5"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {/* Input card */}
      {!existingResult && (
        <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Search className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">岗位描述分析</h2>
              <p className="text-xs text-gray-500">粘贴完整的 JD 内容，AI 将自动提取关键信息</p>
            </div>
          </div>

          <textarea
            rows={10}
            className="glass-input w-full rounded-xl p-4 text-sm text-gray-200 placeholder-gray-500 outline-none resize-y min-h-[180px]"
            placeholder="请粘贴完整的岗位 JD 内容...
例如：
【岗位名称】高级前端工程师
【岗位职责】
1. 负责公司核心产品的前端架构设计与开发
2. ..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
          />

          <motion.button
            onClick={handleAnalyze}
            disabled={loading || !jdText.trim()}
            className="btn-primary w-full mt-4 !py-3 flex items-center justify-center gap-2 text-base"
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI 分析中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                开始分析
              </>
            )}
          </motion.button>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-red-400 text-sm flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
              {error}
            </motion.p>
          )}
        </motion.div>
      )}

      {/* Result */}
      <AnimatePresence>
        {existingResult && (
          <motion.div
            className="space-y-5"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
          >
            {/* Job title */}
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-0.5">岗位名称</p>
                  <p className="text-2xl font-bold text-white">
                    {existingResult.job_title || "未知岗位"}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Tags */}
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8 space-y-5">
              {tags("技术栈", existingResult.tech_stack, <Zap className="w-3.5 h-3.5 text-blue-400" />, "bg-blue-500/10 text-blue-300 border-blue-500/20")}
              {tags("必备技能", existingResult.required_skills, <CheckCircle className="w-3.5 h-3.5 text-green-400" />, "bg-green-500/10 text-green-300 border-green-500/20")}
              {tags("加分技能", existingResult.bonus_skills, <Star className="w-3.5 h-3.5 text-amber-400" />, "bg-amber-500/10 text-amber-300 border-amber-500/20")}
              {tags("关键词", existingResult.keywords, <Tag className="w-3.5 h-3.5 text-purple-400" />, "bg-purple-500/10 text-purple-300 border-purple-500/20")}
            </motion.div>

            {/* Success + redo */}
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
                <p className="text-sm text-gray-300">JD 分析完成</p>
              </div>
              <button
                onClick={() => {
                  setJdText("");
                  refreshProject();
                }}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                重新分析
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
