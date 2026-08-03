"use client";

import { motion } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

const JD_TEXT = `【岗位名称】高级前端工程师

【岗位职责】
1. 负责公司核心产品的前端架构设计与开发
2. 参与前端工程化建设，包括 CI/CD、性能监控
3. 与产品、设计、后端团队紧密协作
4. 技术方案评审，Code Review

【任职要求】
1. 5年以上前端开发经验
2. 精通 React / TypeScript / Next.js
3. 熟悉 Node.js / Express 或 FastAPI
4. 有 Docker / K8s 部署经验优先
5. 有 AI 产品开发经验优先
6. 良好的沟通能力和团队协作精神`;

const EXTRACTED = {
  title: "高级前端工程师",
  techStack: ["React", "TypeScript", "Next.js", "Node.js", "Docker", "Kubernetes"],
  required: ["5年+前端经验", "React 精通", "TypeScript", "工程化能力", "团队协作"],
  bonus: ["AI 产品经验", "K8s 部署经验", "FastAPI"],
  keywords: ["前端架构", "CI/CD", "性能监控", "Code Review", "技术方案"],
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

export default function JDAnalysisShowcase() {
  return (
    <section
      id="jd-showcase"
      className="relative min-h-screen flex items-center py-24 px-6"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Section heading */}
        <ScrollReveal className="text-center mb-16">
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-3">
            Smart Analysis
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            智能 JD 分析
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            上传岗位描述，AI 自动提取关键信息，精准匹配职位要求
          </p>
        </ScrollReveal>

        {/* Content */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {/* Left: JD text */}
          <ScrollReveal direction="left" delay={0.2}>
            <div className="glass !rounded-2xl !p-6 md:!p-8 h-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="ml-2 text-xs text-gray-500 font-mono">JD.md</span>
              </div>
              <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                {JD_TEXT}
              </pre>
            </div>
          </ScrollReveal>

          {/* Right: Extracted data */}
          <ScrollReveal direction="right" delay={0.3}>
            <div className="space-y-6">
              {/* Job title */}
              <motion.div
                className="glass !rounded-2xl !p-5"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <p className="text-xs text-indigo-400 font-medium mb-2 uppercase tracking-wider">
                  岗位名称
                </p>
                <motion.p
                  variants={itemVariants}
                  className="text-2xl font-bold text-white"
                >
                  {EXTRACTED.title}
                </motion.p>
              </motion.div>

              {/* Tech stack */}
              <motion.div
                className="glass !rounded-2xl !p-5"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <p className="text-xs text-indigo-400 font-medium mb-3 uppercase tracking-wider">
                  技术栈
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXTRACTED.techStack.map((tech, i) => (
                    <motion.span
                      key={tech}
                      variants={itemVariants}
                      custom={i}
                      className="px-3 py-1.5 rounded-full text-sm font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                      style={{
                        boxShadow: "0 0 12px rgba(99, 102, 241, 0.15)",
                      }}
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>
              </motion.div>

              {/* Required skills */}
              <motion.div
                className="glass !rounded-2xl !p-5"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <p className="text-xs text-green-400 font-medium mb-3 uppercase tracking-wider">
                  必备技能
                </p>
                <div className="space-y-2">
                  {EXTRACTED.required.map((skill, i) => (
                    <motion.div
                      key={skill}
                      variants={itemVariants}
                      custom={i}
                      className="flex items-center gap-2 text-sm text-gray-300"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      {skill}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Bonus skills */}
              <motion.div
                className="glass !rounded-2xl !p-5"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
              >
                <p className="text-xs text-amber-400 font-medium mb-3 uppercase tracking-wider">
                  加分技能
                </p>
                <div className="space-y-2">
                  {EXTRACTED.bonus.map((skill, i) => (
                    <motion.div
                      key={skill}
                      variants={itemVariants}
                      custom={i}
                      className="flex items-center gap-2 text-sm text-gray-300"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      {skill}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
