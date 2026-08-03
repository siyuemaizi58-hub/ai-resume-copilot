"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { sendChatMessage } from "@/lib/api";
import ScrollReveal from "@/components/ScrollReveal";

const EXAMPLE_PROMPTS = [
  "如何准备前端面试？",
  "Python后端需要学哪些框架？",
  "转行AI工程师需要什么技能？",
  "如何写一份优秀的简历？",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function CareerAdvisorSection() {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const message = (text || input).trim();
    if (!message || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage(message, sessionId || undefined);
      if (!sessionId) setSessionId(res.session_id);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.message },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "抱歉，AI 服务暂时不可用。请稍后重试。",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <section className="relative min-h-screen flex items-center py-24 px-6">
      <div className="max-w-4xl mx-auto w-full">
        <ScrollReveal className="text-center mb-12">
          <p className="text-indigo-400 text-sm font-medium tracking-widest uppercase mb-3">
            AI Career Advisor
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            AI 职业顾问
          </h2>
          <p className="text-gray-400 text-lg">
            随时解答你的职业困惑，提供专业的求职建议
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <div
            className="glass !rounded-3xl overflow-hidden"
            style={{
              boxShadow: "0 25px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,102,241,0.08)",
              height: "560px",
              maxHeight: "calc(100vh - 200px)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div
              className="px-6 py-4 flex items-center gap-3 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  >
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-gray-900" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-white">AI 职业顾问</h3>
                <p className="text-[11px] text-gray-400">在线 · 随时为你解答</p>
              </div>
              {!isAuthenticated && (
                <span className="text-[10px] text-gray-600 bg-white/5 px-2 py-1 rounded-full">
                  游客模式
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {!isAuthenticated && messages.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-xs text-gray-500">
                    🎯 游客模式 · 登录后可保存聊天记录
                  </p>
                </div>
              )}

              {messages.length === 0 && (
                <div className="text-center py-12">
                  <motion.div
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 flex items-center justify-center mx-auto mb-4"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="text-indigo-400"
                    >
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                  </motion.div>
                  <p className="text-base text-gray-300 mb-1">
                    你好！我是 AI 职业顾问 👋
                  </p>
                  <p className="text-sm text-gray-500 mb-6">
                    试试以下问题，或直接输入你的疑问
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {EXAMPLE_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleSend(prompt)}
                        disabled={loading}
                        className="px-3 py-1.5 text-xs rounded-full bg-white/5 text-gray-400 border border-white/5
                          hover:bg-white/10 hover:text-gray-200 hover:border-white/10
                          transition-all disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words
                      ${
                        msg.role === "user"
                          ? "bg-gradient-to-br from-indigo-500/80 to-purple-600/80 text-white rounded-br-md"
                          : "bg-white/5 text-gray-200 rounded-bl-md border border-white/5"
                      }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/5 px-4 py-3 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                      <span
                        className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                        style={{ animationDelay: "0.15s" }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                        style={{ animationDelay: "0.3s" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div
              className="px-6 py-4 shrink-0"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入你的职业问题..."
                  disabled={loading}
                  className="flex-1 px-4 py-3 rounded-xl text-sm bg-white/5 border border-white/10
                    text-white placeholder-gray-500 outline-none
                    focus:border-indigo-500/50 focus:bg-white/[0.07] transition-all
                    disabled:opacity-50"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={loading || !input.trim()}
                  className="px-5 py-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600
                    text-white text-sm font-medium
                    hover:shadow-lg hover:shadow-indigo-500/20
                    disabled:opacity-40 disabled:cursor-not-allowed
                    transition-all active:scale-95 flex items-center gap-2"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 2L11 13" />
                    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                  <span className="hidden sm:inline">发送</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
