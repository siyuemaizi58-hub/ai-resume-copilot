"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Hero />
      <Stats />
      <ChatPreview />
      <Features />
      <CTASection />
      <Footer />
    </div>
  );
}

/* ==================== Hero Section ==================== */
function Hero() {
  const [typed, setTyped] = useState("");
  const full = "AI 驱动的智能求职助手";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i <= full.length) {
        setTyped(full.slice(0, i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
      {/* Orbital ring decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] pointer-events-none">
        <div
          className="absolute inset-0 rounded-full border border-white/[0.03]"
          style={{
            animation: "orbit 20s linear infinite",
          }}
        />
        <div
          className="absolute inset-8 rounded-full border border-white/[0.04]"
          style={{
            animation: "orbit 25s linear infinite reverse",
          }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8 animate-fade-in">
          <div className="glow-dot" />
          <span className="text-xs text-[#A1A1AA]">最新 · DeepSeek-V3 驱动</span>
        </div>

        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
          <span className="gradient-text">Resume Copilot</span>
        </h1>

        {/* Typed subtitle */}
        <p className="text-xl md:text-2xl text-[#A1A1AA] mb-4 h-8 animate-fade-in">
          {typed}
          <span className="inline-block w-0.5 h-5 bg-brand-400 ml-0.5 animate-pulse" />
        </p>

        {/* Description */}
        <p className="text-[#71717A] max-w-xl mx-auto mb-10 text-lg leading-relaxed animate-slide-up">
          上传 JD，一键生成针对岗位优化的专业简历。
          <br />
         智能匹配分析 + AI 模拟面试，帮你拿到心仪 Offer。
        </p>

        {/* CTA Buttons */}
        <div className="flex items-center justify-center gap-4 animate-slide-up">
          <Link href="/jd-analysis" className="btn-primary px-8 py-3.5 text-sm font-semibold">
            开始使用
            <span className="ml-2 opacity-70">→</span>
          </Link>
          <Link
            href="/resume"
            className="btn-glass px-8 py-3.5 text-sm font-medium"
          >
            上传简历
          </Link>
        </div>

          {/* AI Advisor hint */}
          <p className="mt-8 text-xs text-[#52525B] animate-fade-in flex items-center justify-center gap-1.5">
            <span>💡</span>
            不知道怎么开始？
            <span className="text-brand-400">点击右下角AI职业顾问</span>
            获取建议
          </p>

        {/* Floating mini cards */}
        <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto animate-fade-in">
          {[
            { label: "JD 智能解析", time: "< 3s", icon: "📋" },
            { label: "简历定制生成", time: "< 15s", icon: "✨" },
            { label: "匹配度评分", time: "即时", icon: "🎯" },
          ].map((item, i) => (
            <div
              key={i}
              className="glass glass-hover p-4 text-center"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <div className="text-xs font-medium text-[#FAFAFA] mb-1">
                {item.label}
              </div>
              <div className="text-[10px] text-brand-400 font-mono">{item.time}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================== Stats Section ==================== */
function Stats() {
  const stats = [
    { value: "10M+", label: "JD 数据训练" },
    { value: "98%", label: "用户满意度" },
    { value: "< 15s", label: "简历生成速度" },
    { value: "50K+", label: "月活求职者" },
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="glass p-[1px]">
          <div className="bg-[#0A0A0A] rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl md:text-3xl font-bold gradient-text mb-1 tracking-tight">
                  {s.value}
                </div>
                <div className="text-xs text-[#71717A]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================== AI Chat Preview ==================== */
function ChatPreview() {
  const [visible, setVisible] = useState(0);
  const messages = [
    {
      role: "user",
      text: "帮我分析这个前端工程师 JD，并生成一份针对性的简历。",
      time: "刚刚",
    },
    {
      role: "ai",
      text: "已解析 JD 核心要求：React、TypeScript、Node.js...\n\n📋 岗位名称：高级前端工程师\n🛠 技术栈：React 18, TypeScript, Next.js, TailwindCSS\n✅ 必备技能：组件化开发、性能优化、工程化\n\n✍️ 正在为你生成定制简历...",
      time: "2s 后",
    },
  ];

  useEffect(() => {
    if (visible < messages.length) {
      const t = setTimeout(() => setVisible((v) => v + 1), 800);
      return () => clearTimeout(t);
    }
  }, [visible]);

  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-3">
            AI-Powered Workflow
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            像聊天一样<span className="gradient-text">简单</span>
          </h2>
          <p className="text-[#71717A]">输入 JD，获得一切 — 从简历到面试</p>
        </div>

        {/* Chat mock */}
        <div className="glass p-6 space-y-4">
          {messages.slice(0, visible).map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 animate-slide-up ${
                msg.role === "user" ? "justify-end" : ""
              }`}
            >
              {msg.role === "ai" && (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-[10px] font-bold">AI</span>
                </div>
              )}
              <div
                className={`max-w-[80%] ${
                  msg.role === "user" ? "order-first" : ""
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-brand-600 text-white rounded-br-md"
                      : "bg-white/[0.04] border border-white/[0.06] text-[#D4D4D8] rounded-bl-md"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#71717A] mt-1 px-1 block">
                  {msg.time}
                </span>
              </div>
              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-[#27272A] flex items-center justify-center flex-shrink-0 mt-1 text-xs text-[#A1A1AA]">
                  U
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {visible < messages.length && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-[10px] font-bold">AI</span>
              </div>
              <div className="flex gap-1.5 items-center px-4 py-3">
                <span className="w-2 h-2 rounded-full bg-[#52525B] animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-[#52525B] animate-bounce"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-[#52525B] animate-bounce"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ==================== Features Section ==================== */
function Features() {
  const features = [
    {
      title: "智能 JD 解析",
      desc: "深度 NLP 模型自动提取岗位名称、技术栈、必备技能、加分技能和关键词，精准把握用人需求。",
      gradient: "from-brand-500 to-brand-700",
      href: "/jd-analysis",
      highlights: ["技术栈提取", "关键词语义分析", "技能权重评估"],
    },
    {
      title: "AI 简历生成",
      desc: "结合 JD 要求和个人经历，AI 自动优化项目描述（STAR 法则）、技能展示、自我评价，生成高匹配度简历。",
      gradient: "from-accent-500 to-accent-700",
      href: "/resume",
      highlights: ["STAR 法则优化", "技能匹配重排", "Markdown 格式输出"],
    },
    {
      title: "匹配度分析",
      desc: "多维度对比简历与岗位需求，给出量化匹配分数，明确优势技能与缺失技能，提供具体优化建议。",
      gradient: "from-purple-500 to-purple-700",
      href: "/match",
      highlights: ["量化匹配评分", "技能差距分析", "优化建议生成"],
    },
    {
      title: "模拟面试",
      desc: "基于岗位要求和候选人背景，AI 扮演面试官生成技术题、项目题、深度追问，附带参考答案要点。",
      gradient: "from-amber-500 to-amber-700",
      href: "/interview",
      highlights: ["技术深度追问", "项目经验挖掘", "参考答案提示"],
    },
  ];

  return (
    <section className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-3">
            Features
          </p>
          <h2 className="text-3xl md:text-4xl font-bold">
            一站式<span className="gradient-text">求职引擎</span>
          </h2>
        </div>

        <div className="space-y-4">
          {features.map((f, i) => (
            <Link
              key={i}
              href={f.href}
              className="group block glass glass-hover p-6 md:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  style={{ boxShadow: `0 0 20px rgba(79,70,229,0.2)` }}
                >
                  <span className="text-white font-bold text-lg">
                    {["解析", "生成", "分析", "面试"][i]}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-white transition-colors">
                    {f.title}
                  </h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed mb-3">
                    {f.desc}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {f.highlights.map((h, j) => (
                      <span key={j} className="tag">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden md:flex items-center text-[#52525B] group-hover:text-white group-hover:translate-x-1 transition-all duration-200">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================== CTA Section ==================== */
function CTASection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="glass p-[1px] relative overflow-hidden">
          {/* Inner glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-600/20 via-accent-500/10 to-brand-600/20" />

          <div className="relative bg-[#0A0A0A] rounded-2xl p-10 md:p-16">
            <div className="w-12 h-12 rounded-full bg-brand-500/10 flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">🚀</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              准备好<span className="gradient-text">升级</span>你的求职了吗？
            </h2>
            <p className="text-[#A1A1AA] mb-8 max-w-md mx-auto">
              从 JD 分析到模拟面试，AI 全程助力，让每次投递都更有把握。
            </p>
            <Link href="/jd-analysis" className="btn-primary px-10 py-3.5 text-sm font-semibold inline-block">
              免费开始
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================== Footer ==================== */
function Footer() {
  return (
    <footer className="border-t border-white/[0.04] py-10 px-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <span className="text-white text-[8px] font-bold">R</span>
          </div>
          <span className="text-xs text-[#52525B]">AI Resume Copilot</span>
        </div>
        <p className="text-xs text-[#52525B]">
          Built with Next.js 15 · FastAPI · DeepSeek-V3 · SQLAlchemy
        </p>
      </div>
    </footer>
  );
}
