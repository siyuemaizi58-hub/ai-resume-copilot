"use client";

import { useEffect, useRef, useState } from "react";
import { motion, animate, useMotionValue, useTransform } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

const ADVANTAGE_SKILLS = [
  "React / TypeScript 精通",
  "5年+前端架构经验",
  "团队管理能力",
  "工程化建设经验",
];

const MISSING_SKILLS = [
  "Docker / K8s 部署经验",
  "AI 产品开发背景",
  "Node.js 后端经验",
];

const OPTIMIZATION_TIPS = [
  "补充 Docker/K8s 项目经验，可参加开源项目快速积累",
  "在简历中突出 AI 相关项目或学习经历",
  "增加 Node.js/FastAPI 后端开发案例",
  "量化项目成果：使用具体数据展示影响力和贡献度",
];

export default function MatchAnalysisShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const circumference = 2 * Math.PI * 140; // r=140
  const progress = useMotionValue(circumference);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(count, 95, { duration: 2.5, ease: "easeOut" });
    const ringControls = animate(progress, circumference * 0.05, {
      duration: 2.5,
      ease: "easeOut",
    });
    return () => {
      controls.stop();
      ringControls.stop();
    };
  }, [inView, count, progress, circumference]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center py-24 px-6">
      <div className="max-w-5xl mx-auto w-full text-center">
        <ScrollReveal>
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-3">
            Match Analysis
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-16">
            匹配度分析
          </h2>
        </ScrollReveal>

        {/* Match score */}
        <ScrollReveal delay={0.2}>
          <div className="relative inline-flex items-center justify-center mb-16">
            {/* SVG Ring */}
            <svg
              width="340"
              height="340"
              viewBox="0 0 340 340"
              className="transform -rotate-90"
            >
              {/* Background ring */}
              <circle
                cx="170"
                cy="170"
                r="140"
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth="6"
              />
              {/* Progress ring */}
              <motion.circle
                cx="170"
                cy="170"
                r="140"
                fill="none"
                stroke="url(#matchGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={progress}
              />
              <defs>
                <linearGradient id="matchGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center number */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span className="counter-number">
                {rounded}
              </motion.span>
              <motion.span
                className="text-2xl font-light text-indigo-400/80 -mt-2"
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 2 }}
              >
                匹配度
              </motion.span>
            </div>
          </div>
        </ScrollReveal>

        {/* Details */}
        <div className="grid md:grid-cols-3 gap-6 text-left">
          {/* Advantage skills */}
          <ScrollReveal direction="left" delay={0.3}>
            <div className="glass !rounded-2xl !p-6 h-full">
              <p className="text-sm text-green-400 font-medium mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                优势技能
              </p>
              <div className="space-y-2">
                {ADVANTAGE_SKILLS.map((s, i) => (
                  <motion.div
                    key={s}
                    className="text-sm text-gray-300"
                    initial={{ opacity: 0, x: -10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 2.5 + i * 0.15 }}
                  >
                    <span className="text-green-400 mr-2">+</span>
                    {s}
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Missing skills */}
          <ScrollReveal direction="up" delay={0.4}>
            <div className="glass !rounded-2xl !p-6 h-full">
              <p className="text-sm text-amber-400 font-medium mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                缺失技能
              </p>
              <div className="space-y-2">
                {MISSING_SKILLS.map((s, i) => (
                  <motion.div
                    key={s}
                    className="text-sm text-gray-300"
                    initial={{ opacity: 0, x: -10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 2.5 + i * 0.15 }}
                  >
                    <span className="text-amber-400 mr-2">−</span>
                    {s}
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Optimization tips */}
          <ScrollReveal direction="right" delay={0.5}>
            <div className="glass !rounded-2xl !p-6 h-full">
              <p className="text-sm text-indigo-400 font-medium mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                优化建议
              </p>
              <div className="space-y-2">
                {OPTIMIZATION_TIPS.map((tip, i) => (
                  <motion.p
                    key={i}
                    className="text-sm text-gray-300 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : {}}
                    transition={{ delay: 2.8 + i * 0.2 }}
                  >
                    {i + 1}. {tip}
                  </motion.p>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
