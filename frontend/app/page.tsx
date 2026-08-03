"use client";

import { LazyMotion, domAnimation } from "framer-motion";
import AuroraBackground from "@/components/AuroraBackground";
import ParticleField from "@/components/ParticleField";
import HeroSection from "@/components/sections/HeroSection";
import FeatureNav from "@/components/sections/FeatureNav";
import JDAnalysisShowcase from "@/components/sections/JDAnalysisShowcase";
import ResumeTransformation from "@/components/sections/ResumeTransformation";
import MatchAnalysisShowcase from "@/components/sections/MatchAnalysisShowcase";
import InterviewShowcase from "@/components/sections/InterviewShowcase";

export default function Home() {
  return (
    <LazyMotion features={domAnimation}>
      {/* Background layers (fixed, behind everything) */}
      <AuroraBackground />
      <ParticleField />

      {/* Content */}
      <div className="relative z-10">
        <HeroSection />
        <FeatureNav />
        <JDAnalysisShowcase />
        <ResumeTransformation />
        <MatchAnalysisShowcase />
        <InterviewShowcase />

        {/* Footer */}
        <footer className="text-center text-gray-600 text-sm py-16 border-t border-white/5">
          <p className="mb-2">Built with Next.js 15 · FastAPI · DeepSeek-V3 · PostgreSQL</p>
          <p className="text-xs text-gray-700">
            © 2026 AI Resume Copilot. All rights reserved.
          </p>
        </footer>
      </div>
    </LazyMotion>
  );
}
