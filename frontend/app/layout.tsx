import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import FloatingCareerAssistant from "@/components/FloatingCareerAssistant";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Resume Copilot — 智能求职助手",
  description: "基于深度学习的智能求职平台，JD分析、AI简历生成、匹配度评估、模拟面试",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={`${inter.className} antialiased bg-[#0A0A0A] text-[#FAFAFA]`}>
        {/* Ambient background */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-brand-600/10 rounded-full blur-[120px] animate-pulse-glow" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent-500/8 rounded-full blur-[100px] animate-pulse-glow" />
          <div className="ambient-grid absolute inset-0 opacity-40" />
        </div>

        <div className="relative z-10">
          <Nav />
          {children}
        </div>

        {/* Global floating AI career advisor */}
        <FloatingCareerAssistant />
      </body>
    </html>
  );
}
