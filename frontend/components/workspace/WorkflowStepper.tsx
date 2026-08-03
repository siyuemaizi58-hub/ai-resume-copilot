"use client";

import { motion } from "framer-motion";
import { FileText, FileCode, Target, MessageSquare, ChevronRight } from "lucide-react";

interface Step {
  key: string;
  label: string;
  icon: React.ReactNode;
  done: boolean;
}

interface WorkflowStepperProps {
  currentStep: string;
  steps: Step[];
  onStepClick?: (key: string) => void;
}

export default function WorkflowStepper({ currentStep, steps, onStepClick }: WorkflowStepperProps) {
  return (
    <div className="flex items-center gap-1 px-6 py-4 border-b border-white/5 overflow-x-auto">
      {steps.map((step, i) => {
        const isActive = step.key === currentStep;
        const isPast = steps.findIndex((s) => s.key === currentStep) > i;

        return (
          <div key={step.key} className="flex items-center gap-1 flex-shrink-0">
            <motion.button
              onClick={() => onStepClick?.(step.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                  : step.done
                  ? "text-green-400 hover:bg-white/5"
                  : "text-gray-600"
              }`}
              whileTap={step.done || isActive ? { scale: 0.97 } : undefined}
            >
              <span className={`${step.done ? "text-green-400" : isActive ? "text-indigo-400" : "text-gray-600"}`}>
                {step.icon}
              </span>
              <span className="hidden sm:inline font-medium">{step.label}</span>
              {step.done && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-4 h-4 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center"
                >
                  <svg className="w-2.5 h-2.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </motion.span>
              )}
            </motion.button>
            {i < steps.length - 1 && (
              <ChevronRight className="w-3.5 h-3.5 text-gray-700 flex-shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}
