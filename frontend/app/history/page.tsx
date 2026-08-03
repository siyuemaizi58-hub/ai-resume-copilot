"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import { listProjects, ProjectSummary } from "@/lib/api";
import {
  FolderOpen,
  Plus,
  Clock,
  Target,
  FileText,
  Briefcase,
  ChevronRight,
  Inbox,
} from "lucide-react";

const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const } },
};

function HistoryContent() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listProjects()
      .then(setProjects)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  const getStatusColor = (status: string) =>
    status === "completed" ? "bg-green-400" : status === "archived" ? "bg-gray-500" : "bg-indigo-400";

  const getStatusLabel = (status: string) =>
    status === "completed" ? "已完成" : status === "archived" ? "已归档" : "进行中";

  const getProgress = (p: ProjectSummary) => {
    let done = 0;
    if (p.jd_analysis_id) done++;
    if (p.resume_id) done++;
    if (p.match_id) done++;
    if (p.interview_id) done++;
    return done;
  };

  return (
    <motion.div
      className="max-w-5xl mx-auto px-6 py-12"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={cardVariants} className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold text-white">历史记录</h1>
          </div>
          <p className="text-sm text-gray-500 ml-13">所有求职项目一览</p>
        </div>
        <motion.button
          onClick={() => router.push("/workspace")}
          className="flex items-center gap-2 text-sm bg-indigo-500/80 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl transition-colors"
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" />
          新建项目
        </motion.button>
      </motion.div>

      {/* Project cards */}
      {projects.length === 0 ? (
        <motion.div variants={cardVariants} className="glass !rounded-2xl !p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">还没有项目</h3>
          <p className="text-sm text-gray-500 mb-6">创建你的第一个求职项目，开始使用 AI 求职助手</p>
          <motion.button
            onClick={() => router.push("/workspace")}
            className="btn-primary text-sm !py-2.5 !px-5"
            whileTap={{ scale: 0.97 }}
          >
            开始使用
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
          initial="hidden"
          animate="visible"
        >
          {projects.map((p) => {
            const progress = getProgress(p);
            return (
              <motion.div
                key={p.id}
                variants={cardVariants}
                onClick={() => router.push(`/workspace?project=${p.id}`)}
                className="glass-hover !rounded-2xl !p-5 cursor-pointer group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate group-hover:text-indigo-300 transition-colors">
                      {p.name}
                    </h3>
                    {p.job_title && (
                      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1 truncate">
                        <Briefcase className="w-3 h-3 flex-shrink-0" />
                        {p.job_title}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors flex-shrink-0 mt-0.5" />
                </div>

                {/* Status & Time */}
                <div className="flex items-center gap-3 mb-3">
                  <span className={`flex items-center gap-1 text-xs`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(p.status)}`} />
                    <span className="text-gray-500">{getStatusLabel(p.status)}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-600">
                    <Clock className="w-3 h-3" />
                    {new Date(p.created_at).toLocaleDateString("zh-CN")}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>完成进度</span>
                    <span>{progress}/4</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${(progress / 4) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </div>

                {/* Match score */}
                {p.match_score != null && (
                  <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                      p.match_score >= 70
                        ? "border-green-500/30 text-green-400"
                        : p.match_score >= 40
                        ? "border-amber-500/30 text-amber-400"
                        : "border-red-500/30 text-red-400"
                    }`}>
                      {p.match_score}
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">匹配度</p>
                      <p className="text-xs text-gray-500">
                        {p.match_score >= 70 ? "较高" : p.match_score >= 40 ? "中等" : "较低"}
                      </p>
                    </div>
                  </div>
                )}

                {/* Step indicators */}
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/5">
                  {[
                    { done: !!p.jd_analysis_id, label: "JD", icon: <FileText className="w-3 h-3" /> },
                    { done: !!p.resume_id, label: "简历", icon: <FileText className="w-3 h-3" /> },
                    { done: !!p.match_id, label: "匹配", icon: <Target className="w-3 h-3" /> },
                    { done: !!p.interview_id, label: "面试", icon: <Target className="w-3 h-3" /> },
                  ].map((step, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-1 text-[10px] px-1.5 py-1 rounded-md ${
                        step.done
                          ? "bg-green-500/10 text-green-400"
                          : "bg-white/[0.02] text-gray-600"
                      }`}
                    >
                      {step.icon}
                      {step.label}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}

export default function HistoryPage() {
  return (
    <AuthGuard>
      <HistoryContent />
    </AuthGuard>
  );
}
