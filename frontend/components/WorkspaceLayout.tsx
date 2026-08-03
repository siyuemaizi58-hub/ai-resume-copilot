"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useProject } from "@/lib/project-context";
import ProjectSidebar from "./workspace/ProjectSidebar";
import WorkflowStepper from "./workspace/WorkflowStepper";
import StepJDAnalysis from "./workspace/StepJDAnalysis";
import StepResume from "./workspace/StepResume";
import StepMatch from "./workspace/StepMatch";
import StepInterview from "./workspace/StepInterview";
import { FileText, FileCode, Target, MessageSquare, FolderOpen } from "lucide-react";

const STEPS = [
  { key: "jd", label: "JD分析", icon: <FileText className="w-4 h-4" /> },
  { key: "resume", label: "简历生成", icon: <FileCode className="w-4 h-4" /> },
  { key: "match", label: "匹配分析", icon: <Target className="w-4 h-4" /> },
  { key: "interview", label: "模拟面试", icon: <MessageSquare className="w-4 h-4" /> },
] as const;

type StepKey = (typeof STEPS)[number]["key"];

function deriveDefaultStep(project: {
  jd_analysis?: unknown;
  resume?: unknown;
  match?: unknown;
  interview?: unknown;
} | null): StepKey {
  if (!project) return "jd";
  if (!project.jd_analysis) return "jd";
  if (!project.resume) return "resume";
  if (!project.match) return "match";
  // all done — show interview as the final review
  return "interview";
}

export default function WorkspaceLayout({ children }: { children?: React.ReactNode }) {
  const { activeProject, loading } = useProject();
  const [currentStep, setCurrentStep] = useState<StepKey>("jd");

  // When switching projects, reset to the recommended step
  useEffect(() => {
    if (activeProject) {
      setCurrentStep(deriveDefaultStep(activeProject));
    }
  }, [activeProject?.id]); // only on project switch

  const handleStepClick = useCallback((key: string) => {
    setCurrentStep(key as StepKey);
  }, []);

  const stepDone = {
    jd: !!activeProject?.jd_analysis,
    resume: !!activeProject?.resume,
    match: !!activeProject?.match,
    interview: !!activeProject?.interview,
  };

  const stepsWithStatus = STEPS.map((s) => ({ ...s, done: stepDone[s.key] }));

  const renderStepContent = () => {
    if (!activeProject) return null;
    switch (currentStep) {
      case "jd": return <StepJDAnalysis />;
      case "resume": return <StepResume />;
      case "match": return <StepMatch />;
      case "interview": return <StepInterview />;
      default: return <StepJDAnalysis />;
    }
  };

  // Build next-step hint in the header
  const nextStepHint = () => {
    if (!stepDone.jd) return { text: "开始 JD 分析 →", target: "jd" as StepKey };
    if (!stepDone.resume) return { text: "继续：生成简历 →", target: "resume" as StepKey };
    if (!stepDone.match) return { text: "继续：匹配分析 →", target: "match" as StepKey };
    if (!stepDone.interview) return { text: "继续：模拟面试 →", target: "interview" as StepKey };
    return null;
  };

  const hint = nextStepHint();

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* ── Left Sidebar: Project List + Step Navigation ── */}
      <aside className="w-64 flex-shrink-0 border-r border-white/5 flex flex-col h-full bg-black/20">
        {/* Project list (top section) */}
        <div className="flex-shrink-0">
          <ProjectSidebar />
        </div>

        {/* Step navigation (bottom section) — only when a project is active */}
        {activeProject && (
          <div className="flex-1 flex flex-col border-t border-white/5 min-h-0 overflow-y-auto">
            <div className="px-4 py-3">
              <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-2">步骤导航</p>
              <nav className="space-y-0.5">
                {stepsWithStatus.map((step) => {
                  const isActive = step.key === currentStep;
                  return (
                    <motion.button
                      key={step.key}
                      onClick={() => handleStepClick(step.key)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${
                        isActive
                          ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/25"
                          : step.done
                          ? "text-gray-400 hover:bg-white/[0.03] hover:text-gray-300"
                          : "text-gray-600 hover:bg-white/[0.03] hover:text-gray-400"
                      }`}
                      whileTap={{ scale: 0.97 }}
                    >
                      {/* Step icon */}
                      <span
                        className={`flex-shrink-0 ${
                          isActive
                            ? "text-indigo-400"
                            : step.done
                            ? "text-green-400"
                            : "text-gray-600"
                        }`}
                      >
                        {step.icon}
                      </span>

                      {/* Step label */}
                      <span className="flex-1 font-medium text-xs">{step.label}</span>

                      {/* Status indicator */}
                      {step.done ? (
                        <span className="w-5 h-5 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-2.5 h-2.5 text-green-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </span>
                      ) : isActive ? (
                        <span className="w-5 h-5 rounded-full border-2 border-indigo-400/50 flex items-center justify-center flex-shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full border border-white/10 flex items-center justify-center flex-shrink-0">
                          <span className="w-1 h-1 rounded-full bg-gray-600" />
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeProject ? (
          <>
            {/* Project header */}
            <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
              <div>
                <h1 className="text-lg font-bold text-white">{activeProject.name}</h1>
                {activeProject.jd_analysis?.job_title && (
                  <p className="text-xs text-gray-500">{activeProject.jd_analysis.job_title}</p>
                )}
              </div>

              {/* Next step hint / all done */}
              <div className="ml-auto flex items-center gap-2">
                {hint && currentStep !== hint.target && (
                  <motion.button
                    onClick={() => handleStepClick(hint.target)}
                    className="text-xs bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 px-3 py-1.5 rounded-lg transition-colors"
                    whileTap={{ scale: 0.97 }}
                  >
                    {hint.text}
                  </motion.button>
                )}
                {!hint && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    全部完成
                  </span>
                )}
              </div>
            </div>

            {/* Top stepper bar (horizontal, quick-switch) */}
            <WorkflowStepper
              currentStep={currentStep}
              steps={stepsWithStatus}
              onStepClick={handleStepClick}
            />

            {/* Step content */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                renderStepContent()
              )}
            </div>
          </>
        ) : (
          /* Empty state — no project selected */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-5">
                <FolderOpen className="w-10 h-10 text-indigo-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">开始你的求职之旅</h2>
              <p className="text-sm text-gray-500 mb-6 max-w-sm">
                在左侧创建一个求职项目，然后按照引导完成 JD分析 → 简历生成 → 匹配分析 → 模拟面试
              </p>
              <div className="flex items-center gap-2 justify-center text-xs text-gray-600">
                <span className="flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-[10px] text-indigo-400">1</span>
                  JD分析
                </span>
                <span>→</span>
                <span className="flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[10px] text-emerald-400">2</span>
                  简历生成
                </span>
                <span>→</span>
                <span className="flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[10px] text-amber-400">3</span>
                  匹配分析
                </span>
                <span>→</span>
                <span className="flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-[10px] text-purple-400">4</span>
                  模拟面试
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
