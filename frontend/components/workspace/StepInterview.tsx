"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProject } from "@/lib/project-context";
import { generateInterview, evaluateAnswer } from "@/lib/api";
import {
  Code2,
  FolderGit2,
  Brain,
  CheckCircle,
  Send,
  ChevronRight,
  Star,
  Lightbulb,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] } },
};

type QItem = {
  question: string;
  answer_hint?: string;
  category: string;
  categoryIcon: string; // 'tech' | 'project' | 'deep'
};

function categoryMeta(cat: string) {
  switch (cat) {
    case "tech":
      return { label: "技术面试", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", icon: <Code2 className="w-4 h-4" /> };
    case "project":
      return { label: "项目面试", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", icon: <FolderGit2 className="w-4 h-4" /> };
    case "deep":
      return { label: "深度追问", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", icon: <Brain className="w-4 h-4" /> };
    default:
      return { label: "面试", color: "text-gray-400", bg: "bg-gray-500/10", border: "border-gray-500/20", icon: <Brain className="w-4 h-4" /> };
  }
}

export default function StepInterview() {
  const { activeProject, refreshProject } = useProject();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const existingResult = activeProject?.interview;
  const jdId = activeProject?.jd_analysis?.id;

  // Q&A state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [answers, setAnswers] = useState<Record<number, {
    answer: string;
    score: number;
    feedback: string;
    strength: string;
    improvement: string;
  }>>({});
  const [completed, setCompleted] = useState(false);

  // Flatten all questions into one array
  const questions: QItem[] = useMemo(() => {
    if (!existingResult) return [];
    const all: QItem[] = [];
    (existingResult.tech_questions || []).forEach((q: any) =>
      all.push({ question: q.question, answer_hint: q.answer_hint, category: "tech", categoryIcon: "tech" })
    );
    (existingResult.project_questions || []).forEach((q: any) =>
      all.push({ question: q.question, answer_hint: q.answer_hint, category: "project", categoryIcon: "project" })
    );
    (existingResult.deep_questions || []).forEach((q: any) =>
      all.push({ question: q.question, answer_hint: q.answer_hint, category: "deep", categoryIcon: "deep" })
    );
    return all;
  }, [existingResult]);

  const total = questions.length;
  const currentQ = questions[currentIdx];
  const currentAnswer = answers[currentIdx];

  const handleGenerate = async () => {
    const jdAnalysisId = activeProject?.jd_analysis?.id;
    const resumeId = activeProject?.resume?.id;
    if (!jdAnalysisId || !resumeId) return;
    setLoading(true);
    setError("");
    try {
      await generateInterview(jdAnalysisId, resumeId, activeProject?.id);
      await refreshProject();
      // Reset Q&A state
      setCurrentIdx(0);
      setUserAnswer("");
      setAnswers({});
      setCompleted(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "生成失败");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!userAnswer.trim() || !jdId || !currentQ) return;
    setEvaluating(true);
    setError("");
    try {
      const evalResult = await evaluateAnswer(currentQ.question, userAnswer.trim(), jdId);
      setAnswers(prev => ({
        ...prev,
        [currentIdx]: {
          answer: userAnswer.trim(),
          score: evalResult.score,
          feedback: evalResult.feedback,
          strength: evalResult.strength,
          improvement: evalResult.improvement,
        },
      }));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "评估失败");
    } finally {
      setEvaluating(false);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < total) {
      setCurrentIdx(currentIdx + 1);
      setUserAnswer("");
    } else {
      setCompleted(true);
    }
  };

  // Calculate summary stats
  const answeredCount = Object.keys(answers).length;
  const avgScore = answeredCount > 0
    ? Math.round(Object.values(answers).reduce((s, a) => s + a.score, 0) / answeredCount)
    : 0;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  const meta = currentQ ? categoryMeta(currentQ.category) : categoryMeta("");

  return (
    <motion.div
      className="max-w-3xl mx-auto px-6 py-8 space-y-5"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
    >
      {/* ── Generate card ── */}
      {!existingResult && (
        <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Brain className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">模拟面试</h2>
              <p className="text-xs text-gray-500">AI 基于 JD 和简历生成面试题，你逐题作答并获取实时评分反馈</p>
            </div>
          </div>

          {(!activeProject?.jd_analysis?.id || !activeProject?.resume?.id) ? (
            <p className="text-amber-400 text-sm">请先完成 JD 分析和简历生成</p>
          ) : (
            <motion.button
              onClick={handleGenerate}
              disabled={loading}
              className="btn-primary w-full !py-3.5 flex items-center justify-center gap-2 text-base !bg-purple-500/80 hover:!bg-purple-500"
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />AI 生成中...</>
              ) : (
                <><Brain className="w-4 h-4" />生成面试问题</>
              )}
            </motion.button>
          )}
        </motion.div>
      )}

      {/* ── Completed summary ── */}
      <AnimatePresence>
        {completed && (
          <motion.div className="space-y-5" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-6 md:!p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">面试完成！</h2>
              <div className="flex items-center justify-center gap-2 mb-4">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="text-3xl font-bold text-amber-400">{avgScore}</span>
                <span className="text-sm text-gray-400">/ 10 分</span>
              </div>
              <p className="text-sm text-gray-400 mb-6">共回答 {answeredCount}/{total} 题</p>

              {/* Per-question summary */}
              <div className="space-y-3 text-left">
                {questions.map((q, i) => {
                  const ans = answers[i];
                  const cm = categoryMeta(q.category);
                  return (
                    <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${cm.bg} ${cm.color} border ${cm.border}`}>{cm.label}</span>
                          <span className="text-sm text-gray-300">Q{i + 1}: {q.question.slice(0, 40)}...</span>
                        </div>
                        {ans && (
                          <span className={`text-sm font-bold flex-shrink-0 ${ans.score >= 7 ? "text-green-400" : ans.score >= 5 ? "text-amber-400" : "text-red-400"}`}>
                            {ans.score}分
                          </span>
                        )}
                      </div>
                      {ans && (
                        <div className="text-xs text-gray-500 pl-2 border-l-2 border-white/10">
                          <span className="text-green-400/70">✓ {ans.strength}</span>
                          <span className="text-gray-600 mx-2">|</span>
                          <span className="text-amber-400/70">→ {ans.improvement}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <motion.button
                onClick={handleGenerate}
                disabled={loading}
                className="mt-6 flex items-center gap-2 mx-auto text-sm text-purple-400 hover:text-purple-300 transition-colors px-4 py-2 rounded-lg hover:bg-purple-500/10"
                whileTap={{ scale: 0.97 }}
              >
                <RefreshCw className="w-4 h-4" />重新生成面试题
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Q&A flow ── */}
      <AnimatePresence>
        {existingResult && total > 0 && !completed && (
          <motion.div className="space-y-5" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
            {/* Progress bar */}
            <motion.div variants={itemVariants} className="glass !rounded-2xl !p-4">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-medium ${meta.color} flex items-center gap-1.5`}>
                  {meta.icon}
                  {meta.label}
                </span>
                <span className="text-xs text-gray-500">{currentIdx + 1} / {total} 题</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </motion.div>

            {/* Question card */}
            <motion.div
              key={`q-${currentIdx}`}
              variants={itemVariants}
              className="glass !rounded-2xl !p-6 md:!p-8"
            >
              <div className="flex items-start gap-3 mb-5">
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${meta.bg} border ${meta.border} flex items-center justify-center text-sm font-bold ${meta.color}`}>
                  {currentIdx + 1}
                </div>
                <div className="flex-1">
                  <p className="text-white text-base leading-relaxed">{currentQ.question}</p>
                </div>
              </div>

              {/* Answer input or result */}
              {!currentAnswer ? (
                <div className="space-y-3">
                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="在此输入你的回答..."
                    rows={4}
                    className="glass-input w-full !py-3 !px-4 text-sm resize-none"
                    disabled={evaluating}
                  />
                  <div className="flex justify-end">
                    <motion.button
                      onClick={handleSubmit}
                      disabled={!userAnswer.trim() || evaluating}
                      className="flex items-center gap-2 text-sm bg-purple-500/80 hover:bg-purple-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl transition-colors"
                      whileTap={{ scale: 0.97 }}
                    >
                      {evaluating ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />评估中...</>
                      ) : (
                        <><Send className="w-4 h-4" />提交回答</>
                      )}
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Score */}
                  <div className="flex items-center gap-2">
                    <Star className={`w-5 h-5 ${currentAnswer.score >= 7 ? "text-amber-400 fill-amber-400" : currentAnswer.score >= 5 ? "text-amber-400" : "text-red-400"}`} />
                    <span className={`text-lg font-bold ${currentAnswer.score >= 7 ? "text-green-400" : currentAnswer.score >= 5 ? "text-amber-400" : "text-red-400"}`}>
                      {currentAnswer.score} / 10 分
                    </span>
                  </div>

                  {/* Feedback */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3 text-amber-400" />AI 点评
                    </p>
                    <p className="text-sm text-gray-300 leading-relaxed">{currentAnswer.feedback}</p>
                  </div>

                  {/* Strength & Improvement */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-green-500/5 border border-green-500/10 rounded-lg p-3">
                      <p className="text-xs text-green-400/70 mb-1">亮点</p>
                      <p className="text-sm text-gray-300">{currentAnswer.strength}</p>
                    </div>
                    <div className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-3">
                      <p className="text-xs text-amber-400/70 mb-1">改进</p>
                      <p className="text-sm text-gray-300">{currentAnswer.improvement}</p>
                    </div>
                  </div>

                  {/* Answer hint (hidden reference) */}
                  {currentQ.answer_hint && (
                    <details className="text-xs text-gray-500 cursor-pointer">
                      <summary className="hover:text-gray-400">查看参考答案</summary>
                      <p className="mt-2 text-gray-500 bg-white/[0.02] p-3 rounded-lg">{currentQ.answer_hint}</p>
                    </details>
                  )}

                  {/* Next button */}
                  <div className="flex justify-end pt-2">
                    <motion.button
                      onClick={handleNext}
                      className="flex items-center gap-2 text-sm bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-xl transition-colors"
                      whileTap={{ scale: 0.97 }}
                    >
                      {currentIdx + 1 < total ? (
                        <>下一题<ChevronRight className="w-4 h-4" /></>
                      ) : (
                        <>查看总结<CheckCircle className="w-4 h-4" /></>
                      )}
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Quick navigation dots */}
            <motion.div variants={itemVariants} className="flex items-center justify-center gap-1.5 flex-wrap">
              {questions.map((q, i) => {
                const ans = answers[i];
                const isCurrent = i === currentIdx;
                const cm = categoryMeta(q.category);
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (ans || i <= currentIdx) {
                        setCurrentIdx(i);
                        setUserAnswer(answers[i]?.answer || "");
                      }
                    }}
                    className={`w-3 h-3 rounded-full transition-all ${
                      isCurrent
                        ? `${cm.bg} border ${cm.border} scale-125`
                        : ans
                        ? `${ans.score >= 7 ? "bg-green-500/50" : ans.score >= 5 ? "bg-amber-500/50" : "bg-red-500/50"}`
                        : "bg-white/10"
                    }`}
                    title={`Q${i + 1}: ${q.question.slice(0, 30)}...`}
                  />
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />{error}
        </motion.p>
      )}
    </motion.div>
  );
}
