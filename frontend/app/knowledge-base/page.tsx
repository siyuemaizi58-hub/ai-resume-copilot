"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AuthGuard from "@/components/AuthGuard";
import { listKnowledge, KnowledgeEntry } from "@/lib/api";
import {
  BookOpen,
  Search,
  ChevronDown,
  ChevronUp,
  Tag,
  Library,
  X,
  Filter,
} from "lucide-react";

const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } },
};

const DIFFICULTY_CONFIG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  "初级": { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", label: "初级" },
  "中级": { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", label: "中级" },
  "高级": { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", label: "高级" },
};

const CATEGORY_ICONS: Record<string, string> = {
  JavaScript: "🟨",
  React: "⚛️",
  CSS: "🎨",
  "网络": "🌐",
  TypeScript: "🔷",
  "算法与数据结构": "🧮",
  "后端开发": "⚙️",
  "数据库": "🗄️",
  "操作系统": "💻",
  "工程化": "🔧",
};

function KnowledgeContent() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);

  // Expanded question IDs
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Fetch data
  useEffect(() => {
    setLoading(true);
    listKnowledge({
      category: activeCategory || undefined,
      search: search || undefined,
      difficulty: difficulty || undefined,
      page,
      page_size: 50,
    })
      .then((res) => {
        setEntries(res.entries);
        setCategories(res.categories);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCategory, search, difficulty, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [activeCategory, search, difficulty]);

  // Collapse all when filters change
  useEffect(() => {
    setExpanded(new Set());
  }, [activeCategory, search, difficulty]);

  const hasFilters = activeCategory || search || difficulty;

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
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Library className="w-5 h-5 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">八股知识库</h1>
        </div>
        <p className="text-sm text-gray-500 ml-13">
          技术面试常见问题与答案 · {total} 条记录 · {categories.length} 个分类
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
            全部 ({total})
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
              difficulty === d
                ? "bg-white/10 text-white"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {d || "全部难度"}
          </button>
        ))}
        {hasFilters && (
          <button
            onClick={() => { setActiveCategory(""); setSearch(""); setDifficulty(""); }}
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
            className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}

      {/* ── Empty state ── */}
      {!loading && entries.length === 0 && (
        <motion.div variants={cardVariants} className="glass !rounded-2xl !p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">没有找到匹配的内容</h3>
          <p className="text-sm text-gray-500">尝试换个关键词或清除筛选条件</p>
        </motion.div>
      )}

      {/* ── Question list ── */}
      <AnimatePresence mode="wait">
        {!loading && entries.length > 0 && (
          <motion.div
            key={`${activeCategory}-${search}-${difficulty}-${page}`}
            className="space-y-3"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
            initial="hidden"
            animate="visible"
          >
            {entries.map((entry) => {
              const isOpen = expanded.has(entry.id);
              const diff = DIFFICULTY_CONFIG[entry.difficulty] || DIFFICULTY_CONFIG["中级"];
              return (
                <motion.div
                  key={entry.id}
                  variants={cardVariants}
                  className="glass !rounded-2xl overflow-hidden cursor-pointer group"
                  onClick={() => toggleExpand(entry.id)}
                >
                  {/* Question row */}
                  <div className="flex items-start gap-3 p-5">
                    {/* Category icon */}
                    <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center text-sm">
                      {CATEGORY_ICONS[entry.category] || "📌"}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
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
                        <ChevronUp className="w-4 h-4 text-indigo-400" />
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

      {/* ── Pagination info ── */}
      {!loading && entries.length > 0 && entries.length < total && (
        <motion.div variants={cardVariants} className="mt-6 flex justify-center">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="text-sm text-indigo-400 hover:text-indigo-300 px-4 py-2 rounded-lg hover:bg-indigo-500/10 transition-colors"
          >
            加载更多 ({entries.length}/{total})
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function KnowledgeBasePage() {
  return (
    <AuthGuard>
      <KnowledgeContent />
    </AuthGuard>
  );
}
