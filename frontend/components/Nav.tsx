"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/jd-analysis", label: "JD 分析", icon: "▹" },
  { href: "/resume", label: "简历生成", icon: "▹" },
  { href: "/match", label: "匹配分析", icon: "▹" },
  { href: "/interview", label: "模拟面试", icon: "▹" },
];

export default function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-brand-500/20">
            R
          </div>
          <span className="font-semibold text-sm text-[#A1A1AA] group-hover:text-white transition-colors">
            Resume Copilot
          </span>
        </Link>

        {!isHome && (
          <div className="flex items-center gap-1">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-[#71717A] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="glow-dot" />
          <span className="text-xs text-[#71717A]">Powered by DeepSeek-V3</span>
        </div>
      </div>
    </nav>
  );
}
