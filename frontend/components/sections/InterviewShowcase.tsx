"use client";

import { motion } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

const INTERVIEW_MESSAGES = [
  {
    role: "interviewer",
    delay: 0,
    text: "欢迎参加本次模拟面试。首先，请简单介绍一下你自己和你最有挑战性的项目。",
  },
  {
    role: "candidate",
    delay: 0.4,
    text: "我是一名资深前端工程师，有5年+ React/TypeScript开发经验。最有挑战性的是主导公司AI中台的前端架构重构，我们从传统的Webpack迁移到Vite+React Server Components，首屏加载时间从4.2s优化到1.1s。",
  },
  {
    role: "interviewer",
    delay: 1.0,
    text: "在架构重构过程中，你遇到了哪些具体的技术难题？如何解决的？",
  },
  {
    role: "candidate",
    delay: 1.4,
    text: "最大的挑战是微前端子应用的沙箱隔离。我们采用了qiankun方案，但遇到了CSS污染和JS全局变量冲突。我设计了基于Shadow DOM的样式隔离方案，并通过Proxy拦截全局变量访问，最终实现了完全的沙箱隔离。",
  },
  {
    role: "interviewer",
    delay: 2.0,
    text: "如果让你重新设计这个系统，你会做哪些不同的选择？",
  },
  {
    role: "candidate",
    delay: 2.4,
    text: "我会优先考虑Module Federation而不是qiankun。Webpack5的Module Federation提供了更原生的模块共享能力，避免了iframe带来的通信开销。另外，我会从一开始就引入E2E测试，而不是在后期补测试用例。",
  },
  {
    role: "interviewer",
    delay: 3.0,
    text: "很好。最后一个问题：你如何看待AI对前端开发的影响？",
  },
  {
    role: "candidate",
    delay: 3.4,
    text: "我认为AI不会取代前端工程师，但会极大提升效率。比如用AI辅助Code Review、自动生成单元测试、辅助UI组件开发。我目前就在用AI Resume Copilot来优化我的技术简历，效果非常好 😄",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.5, delayChildren: 0.3 },
  },
};

const messageVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

export default function InterviewShowcase() {
  return (
    <section className="relative min-h-screen flex items-center py-24 px-6">
      <div className="max-w-3xl mx-auto w-full">
        <ScrollReveal className="text-center mb-12">
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-3">
            Mock Interview
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            模拟面试
          </h2>
          <p className="text-gray-400 text-lg">
            AI 基于你的简历和岗位JD，生成个性化面试题
          </p>
        </ScrollReveal>

        {/* Chat window */}
        <ScrollReveal delay={0.2}>
          <div
            className="glass !rounded-3xl overflow-hidden"
            style={{
              boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
            }}
          >
            {/* Chat header */}
            <div
              className="px-6 py-4 flex items-center gap-3"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  >
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-gray-900" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">AI 面试官</p>
                <p className="text-[11px] text-gray-500">高级前端工程师 · 模拟面试中</p>
              </div>
            </div>

            {/* Messages */}
            <motion.div
              className="px-6 py-6 space-y-5 max-h-[480px] overflow-y-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
            >
              {INTERVIEW_MESSAGES.map((msg, i) => (
                <motion.div
                  key={i}
                  variants={messageVariants}
                  className={`flex ${msg.role === "interviewer" ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed
                      ${
                        msg.role === "interviewer"
                          ? "bg-white/5 text-gray-200 rounded-bl-md border border-white/5"
                          : "bg-gradient-to-br from-indigo-500/80 to-purple-600/80 text-white rounded-br-md"
                      }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
