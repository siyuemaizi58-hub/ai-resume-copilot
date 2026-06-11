const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export interface JDAnalysisResult {
  id: string; job_title: string | null; tech_stack: string[] | null;
  required_skills: string[] | null; bonus_skills: string[] | null;
  keywords: string[] | null; created_at: string;
}

export async function analyzeJD(jd_text: string): Promise<JDAnalysisResult> {
  return request("/api/jd/analyze", { method: "POST", body: JSON.stringify({ jd_text }) });
}
export async function getJDAnalysis(id: string): Promise<JDAnalysisResult> {
  return request(`/api/jd/${id}`);
}
export async function listJDAnalyses(): Promise<JDAnalysisResult[]> {
  return request("/api/jd/");
}

export interface UserExperienceResult {
  id: string; education: Record<string, unknown>[] | null;
  projects: Record<string, unknown>[] | null; skills: string[] | null;
  internships: Record<string, unknown>[] | null; raw_text: string | null;
  created_at: string;
}

export async function saveExperience(data: {
  education: Record<string, string>[]; projects: Record<string, string>[];
  skills: string[]; internships: Record<string, string>[]; raw_text?: string;
}): Promise<UserExperienceResult> {
  return request("/api/resume/experience", { method: "POST", body: JSON.stringify(data) });
}

export async function uploadResumeFile(file: File): Promise<UserExperienceResult> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/resume/upload-file`, { method: "POST", body: formData });
  if (!res.ok) throw new Error("File upload failed");
  return res.json();
}

// Backward compatibility
export async function uploadPDF(file: File): Promise<UserExperienceResult> {
  return uploadResumeFile(file);
}

export async function getExperience(id: string): Promise<UserExperienceResult> {
  return request(`/api/resume/experience/${id}`);
}

export interface ResumeResult {
  id: string; jd_analysis_id: string; user_experience_id: string;
  self_evaluation: string | null; skill_stack: string[] | null;
  optimized_projects: Record<string, unknown>[] | null;
  full_resume: string | null; created_at: string;
}

export async function generateResume(jd_analysis_id: string, user_experience_id: string): Promise<ResumeResult> {
  return request("/api/resume/generate", { method: "POST", body: JSON.stringify({ jd_analysis_id, user_experience_id }) });
}
export async function getResume(id: string): Promise<ResumeResult> {
  return request(`/api/resume/${id}`);
}

export interface MatchResult {
  id: string; match_score: number | null; advantage_skills: string[] | null;
  missing_skills: string[] | null; optimization_tips: string[] | null; created_at: string;
}

export async function analyzeMatch(jd_analysis_id: string, resume_id: string): Promise<MatchResult> {
  return request("/api/match/analyze", { method: "POST", body: JSON.stringify({ jd_analysis_id, resume_id }) });
}
export async function getMatch(id: string): Promise<MatchResult> {
  return request(`/api/match/${id}`);
}

export interface InterviewResult {
  id: string;
  tech_questions: { question: string; answer_hint: string }[] | null;
  project_questions: { question: string; answer_hint: string }[] | null;
  deep_questions: { question: string; answer_hint: string }[] | null;
  created_at: string;
}

export async function generateInterview(jd_analysis_id: string, resume_id: string): Promise<InterviewResult> {
  return request("/api/interview/generate", { method: "POST", body: JSON.stringify({ jd_analysis_id, resume_id }) });
}
export interface CareerChatResponse {
  reply: string;
}

export async function careerChat(message: string): Promise<CareerChatResponse> {
  return request("/api/career-chat", { method: "POST", body: JSON.stringify({ message }) });
}

export async function getInterview(id: string): Promise<InterviewResult> {
  return request(`/api/interview/${id}`);
}
