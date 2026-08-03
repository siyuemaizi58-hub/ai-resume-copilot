"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import { getProfile, ProfileData } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  User,
  Mail,
  Calendar,
  Shield,
  Clock,
  Zap,
  FileText,
  FileCode,
  Target,
  MessageSquare,
  Bot,
} from "lucide-react";

const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as const } },
};

function StatItem({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <motion.div
      variants={itemVariants}
      className="text-center p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all"
    >
      <div className="flex justify-center mb-2 text-gray-400">{icon}</div>
      <motion.p
        className="text-2xl font-bold text-white"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        {value}
      </motion.p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </motion.div>
  );
}

function ProfileContent() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile()
      .then(setProfile)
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

  const stats = profile?.stats;

  return (
    <motion.div
      className="max-w-3xl mx-auto px-6 py-12"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Profile Header */}
      <motion.div variants={itemVariants} className="glass !rounded-2xl !p-8 mb-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 shadow-lg shadow-indigo-500/20">
            {user?.username?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{profile?.username || user?.username}</h1>
            <p className="text-gray-400 text-sm mt-0.5">{profile?.email || user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${
                profile?.role === "admin"
                  ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                  : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
              }`}>
                <Shield className="w-3 h-3" />
                {profile?.role === "admin" ? "管理员" : "用户"}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Account Info */}
      <motion.div variants={itemVariants} className="glass !rounded-2xl !p-8 mb-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-white mb-5">
          <User className="w-4 h-4 text-indigo-400" />
          账号信息
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
            <p className="text-xs text-gray-500 mb-1 flex items-center gap-1.5">
              <User className="w-3 h-3" /> 昵称
            </p>
            <p className="text-white font-medium">{profile?.username}</p>
          </div>
          <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
            <p className="text-xs text-gray-500 mb-1 flex items-center gap-1.5">
              <Mail className="w-3 h-3" /> 邮箱
            </p>
            <p className="text-white font-medium break-all">{profile?.email}</p>
          </div>
          <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
            <p className="text-xs text-gray-500 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> 注册时间
            </p>
            <p className="text-white font-medium">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })
                : "-"}
            </p>
          </div>
          <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
            <p className="text-xs text-gray-500 mb-1 flex items-center gap-1.5">
              <Clock className="w-3 h-3" /> 最近登录
            </p>
            <p className="text-white font-medium">
              {profile?.last_login_at
                ? new Date(profile.last_login_at).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })
                : "-"}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      {stats && (
        <motion.div variants={itemVariants} className="glass !rounded-2xl !p-8">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white mb-5">
            <Zap className="w-4 h-4 text-indigo-400" />
            AI 使用统计
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatItem label="总调用" value={stats.total_api_calls} icon={<Zap className="w-4 h-4" />} />
            <StatItem label="JD分析" value={stats.jd_count} icon={<FileText className="w-4 h-4" />} />
            <StatItem label="简历生成" value={stats.resume_count} icon={<FileCode className="w-4 h-4" />} />
            <StatItem label="匹配分析" value={stats.match_count} icon={<Target className="w-4 h-4" />} />
            <StatItem label="模拟面试" value={stats.interview_count} icon={<MessageSquare className="w-4 h-4" />} />
            <StatItem label="AI聊天" value={stats.chat_count} icon={<Bot className="w-4 h-4" />} />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileContent />
    </AuthGuard>
  );
}
