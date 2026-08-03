"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import { listInterviewQuestions, InterviewQuestion } from "@/lib/api";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Tag,
  X,
  Filter,
  Building2,
  ExternalLink,
} from "lucide-react";

const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const DIFFICULTY_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  "初级": { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20" },
  "中级": { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
  "高级": { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
};

const COMPANY_CONFIG: Record<string, { color: string; bg: string; border: string; icon: string }> = {
  "字节跳动": { color: "#3370FF", bg: "bg-[#3370FF]/10", border: "border-[#3370FF]/30", icon: "🟦" },
  "腾讯": { color: "#00C853", bg: "bg-[#00C853]/10", border: "border-[#00C853]/30", icon: "🟩" },
  "阿里巴巴": { color: "#FF6A00", bg: "bg-[#FF6A00]/10", border: "border-[#FF6A00]/30", icon: "🟧" },
  "美团": { color: "#FFC800", bg: "bg-[#FFC800]/10", border: "border-[#FFC800]/30", icon: "🟨" },
  "快手": { color: "#FF4906", bg: "bg-[#FF4906]/10", border: "border-[#FF4906]/30", icon: "🟥" },
  "百度": { color: "#2932E1", bg: "bg-[#2932E1]/10", border: "border-[#2932E1]/30", icon: "🔵" },
  "京东": { color: "#E2231A", bg: "bg-[#E2231A]/10", border: "border-[#E2231A]/30", icon: "🔴" },
  "拼多多": { color: "#E53E30", bg: "bg-[#E53E30]/10", border: "border-[#E53E30]/30", icon: "🍎" },
  "通用": { color: "#6366F1", bg: "bg-indigo-500/10", border: "border-indigo-500/30", icon: "📌" },
};

const CATEGORY_ICONS: Record<string, string> = {
  JavaScript: "🟨",
  React: "⚛️",
  CSS: "🎨",
  "网络": "🌐",
  TypeScript: "🔷",
  "算法": "🧮",
  "Vue": "💚",
  "工程化": "🔧",
  "浏览器": "🌍",
  "性能优化": "⚡",
  "后端": "⚙️",
  "安全性": "🔒",
  "AI/Agent": "🤖",
  "跨端": "📱",
  "DevOps": "🚀",
};

function InterviewQuestionsContent() {
  const [entries, setEntries] = useState<InterviewQuestion[]>([]);
  const [companies, setCompanies] = useState<{ name: string; count: number }[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [activeCompany, setActiveCompany] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    setLoading(true);
    listInterviewQuestions({
      company: activeCompany || undefined,
      category: activeCategory || undefined,
      search: search || undefined,
      difficulty: difficulty || undefined,
      page,
      page_size: 50,
    })
      .then((res) => {
        setEntries(res.entries);
        setCompanies(res.companies);
        setCategories(res.categories);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCompany, activeCategory, search, difficulty, page]);

  useEffect(() => { setPage(1); }, [activeCompany, activeCategory, search, difficulty]);
  useEffect(() => { setExpanded(new Set()); }, [activeCompany, activeCategory, search, difficulty]);

  const hasFilters = activeCompany || activeCategory || search || difficulty;

  return (
    <motion.div
      className="max-w-4xl mx-auto px-6 py-12"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header ── */}
      <motion.div variants={cardVariants} className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">常见面试题</h1>
        </div>
        <p className="text-sm text-gray-500 ml-13">
          来源于牛客网真实面经 · {total} 道题目 · {companies.length} 家公司 · {categories.length} 个分类
        </p>
      </motion.div>

      {/* ── Search ── */}
      <motion.div variants={cardVariants} className="mb-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索问题或答案关键词..."
            className="glass-input w-full !pl-11 !pr-10 !py-3 text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* ── Company tabs (prominent) ── */}
      <motion.div variants={cardVariants} className="mb-5">
        <p className="text-xs text-gray-600 mb-2.5 flex items-center gap-1.5">
          <Building2 className="w-3 h-3" /> 按公司筛选
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveCompany("")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              !activeCompany
                ? "bg-white/10 border-white/20 text-white"
                : "border-white/5 text-gray-400 hover:text-gray-300 hover:border-white/10"
            }`}
          >
            全部公司 ({total})
          </button>
          {companies.map((comp) => {
            const cfg = COMPANY_CONFIG[comp.name] || COMPANY_CONFIG["通用"];
            return (
              <button
                key={comp.name}
                onClick={() => setActiveCompany(comp.name)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  activeCompany === comp.name
                    ? `${cfg.bg} ${cfg.border} text-white`
                    : "border-white/5 text-gray-400 hover:text-gray-300 hover:border-white/10"
                }`}
                style={activeCompany === comp.name ? { color: cfg.color } : undefined}
              >
                {cfg.icon} {comp.name} ({comp.count})
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* ── Category tabs ── */}
      <motion.div variants={cardVariants} className="mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveCategory("")}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
              !activeCategory
                ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                : "border-white/5 text-gray-400 hover:text-gray-300 hover:border-white/10"
            }`}
          >
            全部分类
          </button>
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                activeCategory === cat.name
                  ? "bg-indigo-500/20 border-indigo-500/30 text-indigo-300"
                  : "border-white/5 text-gray-400 hover:text-gray-300 hover:border-white/10"
              }`}
            >
              {CATEGORY_ICONS[cat.name] || "📌"} {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Difficulty filter ── */}
      <motion.div variants={cardVariants} className="mb-6 flex items-center gap-2">
        <Filter className="w-3.5 h-3.5 text-gray-600" />
        {["", "初级", "中级", "高级"].map((d) => (
          <button
            key={d}
            onClick={() => setDifficulty(d)}
            className={`text-xs px-2.5 py-1 rounded-md transition-all ${
              difficulty === d ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {d || "全部难度"}
          </button>
        ))}
        {hasFilters && (
          <button
            onClick={() => { setActiveCompany(""); setActiveCategory(""); setSearch(""); setDifficulty(""); }}
            className="text-xs text-gray-500 hover:text-gray-300 ml-auto flex items-center gap-1"
          >
            <X className="w-3 h-3" /> 清除筛选
          </button>
        )}
      </motion.div>

      {/* ── Loading ── */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <motion.div
            className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* ── Empty state ── */}
      {!loading && entries.length === 0 && (
        <motion.div variants={cardVariants} className="glass !rounded-2xl !p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">没有找到匹配的面试题</h3>
          <p className="text-sm text-gray-500">尝试换个关键词或清除筛选条件</p>
        </motion.div>
      )}

      {/* ── Question list ── */}
      <AnimatePresence mode="wait">
        {!loading && entries.length > 0 && (
          <motion.div
            key={`${activeCompany}-${activeCategory}-${search}-${difficulty}-${page}`}
            className="space-y-3"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
            initial="hidden"
            animate="visible"
          >
            {entries.map((entry) => {
              const isOpen = expanded.has(entry.id);
              const diff = DIFFICULTY_CONFIG[entry.difficulty] || DIFFICULTY_CONFIG["中级"];
              const compCfg = COMPANY_CONFIG[entry.company] || COMPANY_CONFIG["通用"];
              return (
                <motion.div
                  key={entry.id}
                  variants={cardVariants}
                  className="glass !rounded-2xl overflow-hidden cursor-pointer group"
                  onClick={() => toggleExpand(entry.id)}
                >
                  {/* Question row */}
                  <div className="flex items-start gap-3 p-5">
                    {/* Company badge */}
                    <div
                      className="flex-shrink-0 w-9 h-9 rounded-lg border flex items-center justify-center text-sm"
                      style={{ backgroundColor: compCfg.color + "15", borderColor: compCfg.color + "30" }}
                    >
                      {compCfg.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        {/* Company name with color */}
                        <span
                          className="text-[11px] px-2 py-0.5 rounded-full border"
                          style={{
                            color: compCfg.color,
                            backgroundColor: compCfg.color + "15",
                            borderColor: compCfg.color + "30",
                          }}
                        >
                          {entry.company}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.03] text-gray-400 border border-white/5">
                          {entry.category}
                        </span>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full ${diff.bg} ${diff.color} border ${diff.border}`}>
                          {entry.difficulty}
                        </span>
                        {entry.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-[11px] text-gray-600 flex items-center gap-0.5">
                            <Tag className="w-2.5 h-2.5" />{tag}
                          </span>
                        ))}
                      </div>
                      <p className={`text-sm leading-relaxed transition-colors ${isOpen ? "text-white" : "text-gray-300 group-hover:text-white"}`}>
                        {entry.question}
                      </p>
                    </div>

                    {/* Expand chevron */}
                    <div className="flex-shrink-0 mt-1">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-amber-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-600 group-hover:text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Answer (expanded) */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-0 border-t border-white/5 mx-5">
                          <div className="pt-4">
                            <p className="text-xs text-gray-500 mb-2">📝 答案</p>
                            <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                              {entry.answer}
                            </div>

                            {/* Source link */}
                            {entry.source && (
                              <div className="mt-3 flex items-center gap-1.5">
                                <ExternalLink className="w-3 h-3 text-gray-600" />
                                <a
                                  href="#"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-xs text-gray-500 hover:text-gray-400 transition-colors"
                                >
                                  {entry.source}
                                </a>
                              </div>
                            )}

                            {/* All tags */}
                            {entry.tags.length > 0 && (
                              <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-white/5 flex-wrap">
                                <Tag className="w-3 h-3 text-gray-600" />
                                {entry.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.03] text-gray-400 border border-white/5"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Pagination ── */}
      {!loading && entries.length > 0 && entries.length < total && (
        <motion.div variants={cardVariants} className="mt-6 flex justify-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="text-sm text-amber-400 hover:text-amber-300 px-4 py-2 rounded-lg hover:bg-amber-500/10 transition-colors"
          >
            加载更多 ({entries.length}/{total})
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function InterviewQuestionsPage() {
  return (
    <AuthGuard>
      <InterviewQuestionsContent />
    </AuthGuard>
  );
}
