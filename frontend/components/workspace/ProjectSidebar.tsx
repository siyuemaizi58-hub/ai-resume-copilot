"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProject } from "@/lib/project-context";
import {
  Plus,
  FolderOpen,
  MoreHorizontal,
  Trash2,
  Edit3,
} from "lucide-react";

export default function ProjectSidebar() {
  const { projects, activeProjectId, switchProject, createNewProject, removeProject, loading } = useProject();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createNewProject(newName.trim());
    setNewName("");
    setCreating(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-400";
      case "archived": return "bg-gray-500";
      default: return "bg-indigo-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed": return "已完成";
      case "archived": return "已归档";
      default: return "进行中";
    }
  };

  return (
    <>
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-indigo-400" />
            求职项目
          </h2>
          <motion.button
            onClick={() => setCreating(true)}
            className="w-7 h-7 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/20 flex items-center justify-center text-indigo-400 hover:text-indigo-300 transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-3.5 h-3.5" />
          </motion.button>
        </div>

        {/* Create form */}
        <AnimatePresence>
          {creating && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex gap-2 mb-2">
                <input
                  autoFocus
                  className="flex-1 glass-input text-xs !py-1.5 !px-2.5"
                  placeholder="项目名称..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreate();
                    if (e.key === "Escape") setCreating(false);
                  }}
                />
              </div>
              <div className="flex gap-2">
                <motion.button
                  onClick={handleCreate}
                  disabled={!newName.trim()}
                  className="flex-1 text-xs bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white py-1.5 rounded-lg transition-colors"
                  whileTap={{ scale: 0.97 }}
                >
                  创建
                </motion.button>
                <motion.button
                  onClick={() => setCreating(false)}
                  className="text-xs bg-white/5 hover:bg-white/10 text-gray-400 px-3 py-1.5 rounded-lg transition-colors"
                  whileTap={{ scale: 0.97 }}
                >
                  取消
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Project List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {loading && projects.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-8">
            <FolderOpen className="w-8 h-8 text-gray-600 mx-auto mb-2" />
            <p className="text-xs text-gray-500">还没有项目</p>
            <p className="text-xs text-gray-600 mt-1">创建一个开始求职</p>
          </div>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="relative">
              <motion.div
                onClick={() => switchProject(p.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') switchProject(p.id); }}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-all group cursor-pointer ${
                  activeProjectId === p.id
                    ? "bg-indigo-500/10 border border-indigo-500/20"
                    : "hover:bg-white/[0.03] border border-transparent"
                }`}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{p.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(p.status)}`} />
                      <span className="text-[10px] text-gray-500">{getStatusLabel(p.status)}</span>
                      {p.job_title && (
                        <span className="text-[10px] text-gray-500 truncate">· {p.job_title}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(menuOpen === p.id ? null : p.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-all"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                </div>
                {p.match_score != null && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className={`text-xs font-bold ${
                      p.match_score >= 70 ? "text-green-400" : p.match_score >= 40 ? "text-amber-400" : "text-red-400"
                    }`}>
                      {p.match_score}分
                    </div>
                    <div className="flex-1 h-1 rounded-full bg-white/5">
                      <div
                        className={`h-full rounded-full transition-all ${
                          p.match_score >= 70 ? "bg-green-500" : p.match_score >= 40 ? "bg-amber-500" : "bg-red-500"
                        }`}
                        style={{ width: `${p.match_score}%` }}
                      />
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Context menu */}
              <AnimatePresence>
                {menuOpen === p.id && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-2 top-10 z-40 w-36 glass p-1 shadow-2xl"
                  >
                    <button
                      onClick={() => {
                        setMenuOpen(null);
                        removeProject(p.id);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      删除项目
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))
        )}
      </div>
    </>
  );
}
