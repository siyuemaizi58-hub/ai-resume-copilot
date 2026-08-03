"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import Spotlight from "@/components/Spotlight";

export default function HeroSection() {
  const { isAuthenticated, user } = useAuth();

  const scrollToFeatures = () => {
    document.getElementById("feature-nav")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <Spotlight />

      <div className="relative z-20 text-center px-6 max-w-4xl mx-auto">
        {/* Subtitle */}
        <motion.p
          className="text-lg md:text-xl text-indigo-400/80 mb-4 tracking-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const }}
        >
          基于大模型的智能求职助手
        </motion.p>

        {/* Main title */}
        <motion.h1
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-none mb-6 tracking-tight"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] as const }}
        >
          <span className="text-gradient-animated">AI Resume Copilot</span>
        </motion.h1>

        {/* Description */}
        <motion.p
          className="text-xl md:text-2xl text-gray-200/90 mb-3 max-w-2xl mx-auto font-medium"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.25, 0.1, 0.25, 1] as const }}
        >
          你的AI职业成长伙伴
        </motion.p>

        <motion.p
          className="text-base md:text-lg text-gray-400 max-w-xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }}
        >
          JD分析 · AI简历生成 · 匹配度评估 · 模拟面试 — 一站式求职准备，AI驱动你的职业生涯
        </motion.p>

        {/* Auth greeting */}
        {isAuthenticated && user && (
          <motion.p
            className="mt-6 text-indigo-400 text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            欢迎回来，{user.username} 👋
          </motion.p>
        )}

        {/* CTAs */}
        <motion.div
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8, ease: [0.25, 0.1, 0.25, 1] as const }}
        >
          {isAuthenticated ? (
            <Link href="/workspace" className="btn-primary text-lg !px-10 !py-4">
              进入工作台
            </Link>
          ) : (
            <Link href="/register" className="btn-primary text-lg !px-10 !py-4">
              免费注册
            </Link>
          )}
          <button
            onClick={scrollToFeatures}
            className="btn-ghost text-lg !px-10 !py-4"
          >
            了解更多
          </button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToFeatures}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.2, duration: 0.5 },
          y: { delay: 1.2, duration: 2, repeat: Infinity, ease: "easeInOut" },
        }}
        aria-label="向下滚动"
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </motion.button>
    </section>
  );
}
