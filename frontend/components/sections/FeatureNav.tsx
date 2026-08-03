"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import {
  Briefcase,
  BookOpen,
  Building2,
  Clock,
  User,
  BarChart3,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    href: "/workspace",
    icon: Briefcase,
    title: "工作台",
    desc: "一站式求职工作流：JD分析 → 简历生成 → 匹配度评估 → 模拟面试",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    hoverBorder: "hover:border-violet-500/40",
    iconColor: "text-violet-400",
    tag: "核心功能",
  },
  {
    href: "/knowledge-base",
    icon: BookOpen,
    title: "知识库",
    desc: "173+ 八股文题目，覆盖 20 个技术分类，助你系统复习面试知识点",
    color: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    hoverBorder: "hover:border-emerald-500/40",
    iconColor: "text-emerald-400",
    tag: "学习",
  },
  {
    href: "/interview-questions",
    icon: Building2,
    title: "常见面试题",
    desc: "66 道真实面经题目，来自字节/腾讯/阿里等 9 家公司，带公司来源标注",
    color: "from-amber-500 to-orange-600",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    hoverBorder: "hover:border-amber-500/40",
    iconColor: "text-amber-400",
    tag: "牛客面经",
  },
  {
    href: "/history",
    icon: Clock,
    title: "历史记录",
    desc: "查看所有历史 JD 分析、简历生成、匹配评估和模拟面试记录",
    color: "from-sky-500 to-cyan-600",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    hoverBorder: "hover:border-sky-500/40",
    iconColor: "text-sky-400",
    tag: "回顾",
  },
  {
    href: "/profile",
    icon: User,
    title: "个人中心",
    desc: "管理你的账号信息、查看个人资料和账户设置",
    color: "from-pink-500 to-rose-600",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
    hoverBorder: "hover:border-pink-500/40",
    iconColor: "text-pink-400",
    tag: "账户",
  },
  {
    href: "/stats",
    icon: BarChart3,
    title: "使用统计",
    desc: "查看 API 调用次数、各功能使用情况和历史数据概览",
    color: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    hoverBorder: "hover:border-indigo-500/40",
    iconColor: "text-indigo-400",
    tag: "数据",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
  },
};

export default function FeatureNav() {
  return (
    <section className="relative py-24 px-6" id="feature-nav">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <ScrollReveal>
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              探索功能
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              点击下方卡片，快速进入各个功能模块
            </p>
          </div>
        </ScrollReveal>

        {/* Feature cards grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {FEATURES.map((feature) => (
            <motion.div key={feature.href} variants={cardVariants}>
              <Link
                href={feature.href}
                className={`group relative flex flex-col p-6 rounded-2xl border ${feature.border} ${feature.hoverBorder} ${feature.bg} backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20 h-full`}
              >
                {/* Tag */}
                <div className="absolute top-4 right-4">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-500 border border-white/5 group-hover:text-gray-400 transition-colors">
                    {feature.tag}
                  </span>
                </div>

                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl ${feature.bg} border ${feature.border} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 transition-all">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-500 leading-relaxed mb-4 flex-1 group-hover:text-gray-400 transition-colors">
                  {feature.desc}
                </p>

                {/* Arrow */}
                <div className="flex items-center gap-1 text-xs text-gray-600 group-hover:text-gray-400 transition-all group-hover:gap-2">
                  <span>进入</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
