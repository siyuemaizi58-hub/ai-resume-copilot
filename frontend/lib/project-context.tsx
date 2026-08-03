"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  ProjectSummary,
  ProjectDetail,
  listProjects,
  getProject,
  createProject,
  deleteProject,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface ProjectContextValue {
  projects: ProjectSummary[];
  activeProject: ProjectDetail | null;
  activeProjectId: string | null;
  loading: boolean;

  createNewProject: (name: string, description?: string) => Promise<ProjectDetail>;
  switchProject: (id: string) => void;
  refreshProject: () => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  reloadProjects: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

function ProjectProviderInner({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(false);

  const projectIdFromUrl = searchParams.get("project");

  const reloadProjects = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const list = await listProjects();
      setProjects(list);
    } catch {
      // silently fail
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      reloadProjects();
    }
  }, [authLoading, isAuthenticated, reloadProjects]);

  useEffect(() => {
    if (!projectIdFromUrl) {
      setActiveProject(null);
      return;
    }
    if (activeProject && activeProject.id === projectIdFromUrl) return;

    setLoading(true);
    getProject(projectIdFromUrl)
      .then(setActiveProject)
      .catch(() => setActiveProject(null))
      .finally(() => setLoading(false));
  }, [projectIdFromUrl]);

  const switchProject = useCallback(
    (id: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("project", id);
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const refreshProject = useCallback(async () => {
    if (!projectIdFromUrl) return;
    try {
      const data = await getProject(projectIdFromUrl);
      setActiveProject(data);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === data.id
            ? {
                ...p,
                job_title: data.jd_analysis?.job_title ?? p.job_title,
                match_score: data.match?.match_score ?? p.match_score,
                jd_analysis_id: data.jd_analysis?.id ?? p.jd_analysis_id,
                resume_id: data.resume?.id ?? p.resume_id,
                match_id: data.match?.id ?? p.match_id,
                interview_id: data.interview?.id ?? p.interview_id,
              }
            : p
        )
      );
    } catch {
      // ignore
    }
  }, [projectIdFromUrl]);

  const createNewProject = useCallback(
    async (name: string, description?: string) => {
      const project = await createProject(name, description);
      await reloadProjects();
      switchProject(project.id);
      return project;
    },
    [reloadProjects, switchProject]
  );

  const removeProject = useCallback(
    async (id: string) => {
      await deleteProject(id);
      if (projectIdFromUrl === id) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("project");
        router.push(`${pathname}?${params.toString()}`);
      }
      await reloadProjects();
    },
    [projectIdFromUrl, reloadProjects, router, pathname, searchParams]
  );

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId: projectIdFromUrl,
        loading,
        createNewProject,
        switchProject,
        refreshProject,
        removeProject,
        reloadProjects,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

// Only activate project context on workspace/history pages to avoid
// calling useSearchParams on pages that don't need it.
export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isProjectPage = pathname === "/workspace" || pathname === "/history";

  if (!isProjectPage) {
    return <>{children}</>;
  }

  return (
    <Suspense fallback={null}>
      <ProjectProviderInner>{children}</ProjectProviderInner>
    </Suspense>
  );
}

export function useProject() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    // Return a no-op version when outside workspace pages
    return {
      projects: [] as ProjectSummary[],
      activeProject: null as ProjectDetail | null,
      activeProjectId: null as string | null,
      loading: false,
      createNewProject: async () => {
        throw new Error("useProject called outside ProjectProvider");
      },
      switchProject: () => {},
      refreshProject: async () => {},
      removeProject: async () => {},
      reloadProjects: async () => {},
    } as ProjectContextValue;
  }
  return ctx;
}
