"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import { getStats, StatsData } from "@/lib/api";
import {
  Zap,
  FileText,
  FileCode,
  Target,
  MessageSquare,
  Bot,
  TrendingUp,
} from "lucide-react";

const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const } },
};

function StatsContent() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(setStats)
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

  const statItems = [
    { label: "累计调用", value: stats?.total_api_calls ?? 0, icon: <Zap className="w-5 h-5" />, color: "from-indigo-500/20 to-purple-500/10", iconColor: "text-indigo-400" },
    { label: "JD分析", value: stats?.jd_count ?? 0, icon: <FileText className="w-5 h-5" />, color: "from-blue-500/20 to-cyan-500/10", iconColor: "text-blue-400" },
    { label: "简历生成", value: stats?.resume_count ?? 0, icon: <FileCode className="w-5 h-5" />, color: "from-emerald-500/20 to-green-500/10", iconColor: "text-emerald-400" },
    { label: "匹配分析", value: stats?.match_count ?? 0, icon: <Target className="w-5 h-5" />, color: "from-amber-500/20 to-yellow-500/10", iconColor: "text-amber-400" },
    { label: "模拟面试", value: stats?.interview_count ?? 0, icon: <MessageSquare className="w-5 h-5" />, color: "from-purple-500/20 to-pink-500/10", iconColor: "text-purple-400" },
    { label: "AI聊天", value: stats?.chat_count ?? 0, icon: <Bot className="w-5 h-5" />, color: "from-rose-500/20 to-red-500/10", iconColor: "text-rose-400" },
  ];

  return (
    <motion.div
      className="max-w-4xl mx-auto px-6 py-12"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={cardVariants} className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">使用统计</h1>
        </div>
        <p className="text-gray-500 text-sm ml-13">查看你的 AI Resume Copilot 使用数据</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
        initial="hidden"
        animate="visible"
      >
        {statItems.map((item) => (
          <motion.div
            key={item.label}
            variants={cardVariants}
            className="glass-hover !rounded-2xl !p-6 relative overflow-hidden group"
          >
            {/* Gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">{item.label}</p>
                <span className={item.iconColor}>{item.icon}</span>
              </div>
              <motion.p
                className="text-5xl font-black text-white tracking-tight"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0, 0, 1, 1] as const }}
              >
                {item.value}
              </motion.p>
              <div className="mt-3 h-1 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (item.value / Math.max(1, stats?.total_api_calls ?? 1)) * 100)}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: [0, 0, 1, 1] as const }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Summary bar */}
      <motion.div
        variants={cardVariants}
        className="glass !rounded-2xl !p-6 mt-8 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm text-gray-400">总 API 调用次数</p>
            <p className="text-2xl font-bold text-white">{stats?.total_api_calls ?? 0}</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-sm text-gray-500">
          <span>JD {(stats?.jd_count ?? 0) > 0 ? ((stats?.jd_count ?? 1) / Math.max(1, stats?.total_api_calls ?? 1) * 100).toFixed(0) : 0}%</span>
          <span>简历 {(stats?.resume_count ?? 0) > 0 ? ((stats?.resume_count ?? 1) / Math.max(1, stats?.total_api_calls ?? 1) * 100).toFixed(0) : 0}%</span>
          <span>匹配 {(stats?.match_count ?? 0) > 0 ? ((stats?.match_count ?? 1) / Math.max(1, stats?.total_api_calls ?? 1) * 100).toFixed(0) : 0}%</span>
          <span>面试 {(stats?.interview_count ?? 0) > 0 ? ((stats?.interview_count ?? 1) / Math.max(1, stats?.total_api_calls ?? 1) * 100).toFixed(0) : 0}%</span>
          <span>聊天 {(stats?.chat_count ?? 0) > 0 ? ((stats?.chat_count ?? 1) / Math.max(1, stats?.total_api_calls ?? 1) * 100).toFixed(0) : 0}%</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function StatsPage() {
  return (
    <AuthGuard>
      <StatsContent />
    </AuthGuard>
  );
}
