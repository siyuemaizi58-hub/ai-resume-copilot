"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

const ORIGINAL_RESUME = {
  self_eval: "有5年前端开发经验，熟悉React和Vue，参与过多个项目开发。",
  skills: ["React", "Vue", "JavaScript", "CSS", "HTML"],
  projects: [
    {
      name: "后台管理系统",
      desc: "负责前端页面开发，使用React+Ant Design完成页面搭建。",
    },
    {
      name: "移动端H5",
      desc: "开发了公司活动的H5页面。",
    },
  ],
};

const OPTIMIZED_RESUME = {
  self_eval:
    "5年+资深前端工程师，主攻React/TypeScript/Next.js技术栈。主导过3个从0到1的核心产品，带领4人前端团队。擅长前端工程化、性能优化、AI产品落地。",
  skills: [
    "React · TypeScript · Next.js",
    "Node.js · Express · Python",
    "Docker · CI/CD · AWS",
    "AI产品开发 · 性能优化",
  ],
  projects: [
    {
      name: "企业级后台管理系统",
      desc: "主导前端架构设计，从0搭建React+TypeScript+Next.js项目，实现微前端架构，首屏加载优化60%，支撑日均10万+ UV。带领3人团队交付。",
    },
    {
      name: "AI智能营销H5平台",
      desc: "独立负责前端架构，使用Canvas+WebGL实现交互式数据可视化，集成AI推荐引擎，用户转化率提升35%。获公司年度最佳技术项目。",
    },
  ],
};

export default function ResumeTransformation() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const leftX = useTransform(scrollYProgress, [0, 0.5, 1], [0, -15, 0]);
  const rightX = useTransform(scrollYProgress, [0, 0.5, 1], [0, 15, 0]);
  const centerScale = useTransform(scrollYProgress, [0.2, 0.6], [0, 1]);
  const centerOpacity = useTransform(scrollYProgress, [0.2, 0.4, 0.8, 1], [0, 1, 1, 0]);

  return (
    <section ref={sectionRef} className="relative min-h-screen py-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <ScrollReveal className="text-center mb-16">
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-3">
            AI Resume Generation
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            AI 简历生成
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            AI 深度分析岗位JD，针对性优化你的简历，让每次投递都脱颖而出
          </p>
        </ScrollReveal>

        <div className="relative grid md:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left: Original */}
          <motion.div
            className="glass !rounded-2xl !p-6 md:!p-8"
            style={{ x: leftX }}
          >
            <p className="text-sm text-gray-500 font-medium mb-4 uppercase tracking-wider">
              原始简历
            </p>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-600 mb-1">自我评价</p>
                <p className="text-sm text-gray-400">{ORIGINAL_RESUME.self_eval}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-2">技能</p>
                <div className="flex flex-wrap gap-1.5">
                  {ORIGINAL_RESUME.skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-1 text-xs rounded bg-white/5 text-gray-400"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-2">项目经历</p>
                {ORIGINAL_RESUME.projects.map((p) => (
                  <div key={p.name} className="mb-2">
                    <p className="text-sm font-medium text-gray-300">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Center: AI indicator */}
          <motion.div
            className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex-col items-center gap-2"
            style={{ scale: centerScale, opacity: centerOpacity }}
          >
            <div
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
              style={{
                boxShadow: "0 0 30px rgba(99, 102, 241, 0.5)",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="text-xs text-indigo-400 font-medium">AI 优化中</p>
          </motion.div>

          {/* Right: Optimized */}
          <motion.div
            className="glass !rounded-2xl !p-6 md:!p-8"
            style={{
              x: rightX,
              boxShadow: "0 0 30px rgba(99, 102, 241, 0.1)",
              borderColor: "rgba(99, 102, 241, 0.3)",
            }}
          >
            <p className="text-sm text-indigo-400 font-medium mb-4 uppercase tracking-wider">
              AI 优化后
            </p>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-indigo-400/60 mb-1">自我评价</p>
                <p className="text-sm text-gray-200 leading-relaxed">
                  {OPTIMIZED_RESUME.self_eval}
                </p>
              </div>
              <div>
                <p className="text-xs text-indigo-400/60 mb-2">技能</p>
                <div className="flex flex-wrap gap-1.5">
                  {OPTIMIZED_RESUME.skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-1 text-xs rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                      style={{
                        boxShadow: "0 0 10px rgba(99, 102, 241, 0.15)",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-indigo-400/60 mb-2">项目经历</p>
                {OPTIMIZED_RESUME.projects.map((p) => (
                  <div key={p.name} className="mb-3">
                    <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                      {p.name}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                        STAR
                      </span>
                    </p>
                    <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
