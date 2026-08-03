"use client";

import { useState, useRef, useEffect, useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Message {
  role: "user" | "assistant";
  text: string;
}

const QUICK_PROMPTS = [
  { icon: "🔍", text: "我该如何找到AI实习？" },
  { icon: "📚", text: "AI应用开发需要学什么？" },
  { icon: "🗺️", text: "帮我规划学习路线" },
  { icon: "📝", text: "如何优化我的简历？" },
  { icon: "💬", text: "AI面试会问什么？" },
];

export default function FloatingCareerAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "你好！👋 我是你的AI职业顾问。\n\n我可以帮到你：\n• 规划AI学习路线\n• 优化简历和项目\n• 准备技术面试\n• 寻找实习机会\n\n直接提问或点击下方快捷问题开始吧！",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [typingIndex, setTypingIndex] = useState(-1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typedText]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Click outside to close
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (chatRef.current && !chatRef.current.contains(e.target as Node)) {
        // Don't close — let the floating button toggle handle it
      }
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = { role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/career-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();

      // Typing animation
      const fullReply = data.reply;
      setTypingIndex(0);
      setTypedText("");
      for (let i = 0; i <= fullReply.length; i++) {
        await new Promise((r) => setTimeout(r, 15 + Math.random() * 10));
        setTypedText(fullReply.slice(0, i));
        setTypingIndex(i);
      }
      setTypingIndex(-1);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: fullReply },
      ]);
      setTypedText("");
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "抱歉，暂时无法连接AI服务。请确认后端已启动且API Key已配置。",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed z-50 group"
        style={{ bottom: "24px", right: "24px" }}
        aria-label="AI职业顾问"
      >
        <div
          className={`relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            open
              ? "bg-white/10 rotate-45 scale-90"
              : "bg-gradient-to-br from-brand-500 to-accent-500 hover:scale-105"
          }`}
          style={{
            boxShadow: open
              ? "0 0 0 1px rgba(255,255,255,0.1)"
              : "0 0 20px rgba(79,70,229,0.4), 0 0 60px rgba(6,182,212,0.2)",
          }}
        >
          {/* Glow ring */}
          {!open && (
            <div className="absolute inset-0 rounded-2xl animate-ping opacity-20 bg-brand-400" />
          )}
          {/* Inner glow */}
          {!open && (
            <div className="absolute inset-[-1px] rounded-2xl bg-gradient-to-br from-brand-400/50 to-accent-400/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
          )}
          {/* Icon */}
          <span className={`text-xl relative z-10 transition-transform duration-300 ${open ? "rotate-[-45deg]" : "group-hover:scale-110"}`}>
            {open ? "✕" : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z" />
                <circle cx="9" cy="13" r="1" fill="white" />
                <circle cx="15" cy="13" r="1" fill="white" />
                <path d="M9 17c.85.63 1.88 1 3 1s2.15-.37 3-1" />
              </svg>
            )}
          </span>
        </div>
      </button>

      {/* Chat window */}
      {open && (
        <div
          ref={chatRef}
          className="fixed z-50 animate-slide-up"
          style={{
            bottom: "96px",
            right: "24px",
            width: "min(380px, 95vw)",
            height: "min(600px, 80vh)",
          }}
        >
          <div
            className="flex flex-col h-full overflow-hidden"
            style={{
              background: "rgba(15,15,18,0.95)",
              backdropFilter: "blur(40px)",
              WebkitBackdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "24px",
              boxShadow:
                "0 0 0 1px rgba(255,255,255,0.05), 0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(79,70,229,0.1)",
            }}
          >
            {/* Gradient border glow */}
            <div className="absolute inset-0 rounded-[24px] pointer-events-none" style={{ padding: "1px", background: "linear-gradient(135deg, rgba(79,70,229,0.3), rgba(6,182,212,0.15), rgba(79,70,229,0.1))", WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude" }} />

            {/* ===== Header ===== */}
            <div className="relative flex-shrink-0 p-5 pb-3">
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      <path d="M8 10h.01M12 10h.01M16 10h.01" />
                    </svg>
                  </div>
                  {/* Online indicator */}
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-[#0F0F12]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">AI 职业顾问</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    <span className="text-[10px] text-[#71717A]">Online · 随时在线</span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#52525B] mt-2 ml-[52px]">
                为你的求职提供专业建议
              </p>
            </div>

            {/* Divider */}
            <div className="relative flex-shrink-0 px-5">
              <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
            </div>

            {/* ===== Messages ===== */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-2.5 animate-fade-in ${
                    msg.role === "user" ? "justify-end" : ""
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-[9px] font-bold">AI</span>
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-brand-600 text-white rounded-br-md"
                        : "bg-white/[0.04] border border-white/[0.06] text-[#D4D4D8] rounded-bl-md"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-[#27272A] flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] text-[#A1A1AA] font-medium">
                      U
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {typingIndex >= 0 && typedText && (
                <div className="flex gap-2.5 animate-fade-in">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-[9px] font-bold">AI</span>
                  </div>
                  <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white/[0.04] border border-white/[0.06] text-[#D4D4D8] text-xs leading-relaxed whitespace-pre-line">
                    {typedText}
                    <span className="inline-block w-0.5 h-4 bg-brand-400 ml-0.5 animate-pulse align-text-bottom" />
                  </div>
                </div>
              )}

              {/* Loading dots */}
              {loading && typingIndex < 0 && (
                <div className="flex gap-2.5 animate-fade-in">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[9px] font-bold">AI</span>
                  </div>
                  <div className="flex gap-1.5 items-center px-3.5 py-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#52525B] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#52525B] animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#52525B] animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </div>
                </div>
              )}

              {/* Quick prompts (only show if only welcome message exists) */}
              {messages.length === 1 && !loading && (
                <div className="space-y-2 animate-fade-in pt-2">
                  <p className="text-[10px] text-[#52525B] px-1">快捷提问</p>
                  {QUICK_PROMPTS.map((qp, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickPrompt(qp.text)}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2.5 transition-all duration-200 hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/[0.1] text-[#A1A1AA] hover:text-white"
                    >
                      <span className="text-base flex-shrink-0">{qp.icon}</span>
                      <span>{qp.text}</span>
                      <span className="ml-auto text-[10px] text-[#52525B]">↗</span>
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* ===== Input ===== */}
            <div className="relative flex-shrink-0 p-4 pt-2">
              <div className="flex items-center gap-2 p-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] focus-within:border-brand-500/30 focus-within:bg-white/[0.05] transition-all duration-200">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="输入你的问题..."
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs text-white placeholder-[#52525B] px-2 py-1.5 outline-none disabled:opacity-40"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={loading || !input.trim()}
                  className="w-8 h-8 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center flex-shrink-0 transition-all duration-200"
                >
                  {loading ? (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="19" x2="12" y2="5" />
                      <polyline points="5 12 12 5 19 12" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="text-[9px] text-[#52525B] text-center mt-2">
                Powered by DeepSeek-V3 · 随时为你提供求职建议
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
