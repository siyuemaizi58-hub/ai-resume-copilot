export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("auth_tokens");
    if (!raw) return {};
    const tokens = JSON.parse(raw);
    if (tokens.access_token) {
      return { Authorization: `Bearer ${tokens.access_token}` };
    }
  } catch {}
  return {};
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// ══════════════════════════════════════════════════════════════
// Auth
// ══════════════════════════════════════════════════════════════

export interface UserBrief {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserBrief;
}

export async function loginAPI(email: string, password: string): Promise<TokenResponse> {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerAPI(
  username: string,
  email: string,
  password: string
): Promise<TokenResponse> {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
}

export async function refreshToken(refresh_token: string): Promise<{
  access_token: string;
  refresh_token: string;
}> {
  return request("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refresh_token }),
  });
}

// ══════════════════════════════════════════════════════════════
// Profile & Stats
// ══════════════════════════════════════════════════════════════

export interface ProfileData {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
  stats: StatsData | null;
}

export interface StatsData {
  total_api_calls: number;
  jd_count: number;
  resume_count: number;
  match_count: number;
  interview_count: number;
  chat_count: number;
}

export async function getProfile(): Promise<ProfileData> {
  return request("/api/profile");
}

export async function getStats(): Promise<StatsData> {
  return request("/api/stats");
}

// ══════════════════════════════════════════════════════════════
// History
// ══════════════════════════════════════════════════════════════

export async function getHistoryJDAnalyses(): Promise<JDAnalysisResult[]> {
  return request("/api/history/jd");
}

export async function getHistoryResumes(): Promise<ResumeResult[]> {
  return request("/api/history/resume");
}

export async function getHistoryMatches(): Promise<MatchResult[]> {
  return request("/api/history/match");
}

export async function getHistoryInterviews(): Promise<InterviewResult[]> {
  return request("/api/history/interview");
}

export interface ChatHistoryItem {
  id: string;
  session_id: string;
  role: string;
  content: string;
  created_at: string;
}

export async function getChatHistory(sessionId?: string): Promise<ChatHistoryItem[]> {
  const params = sessionId ? `?session_id=${sessionId}` : "";
  return request(`/api/history/chat${params}`);
}

export async function sendChatMessage(
  message: string,
  sessionId?: string
): Promise<{ session_id: string; message: string }> {
  return request("/api/chat/send", {
    method: "POST",
    body: JSON.stringify({ message, session_id: sessionId }),
  });
}

export async function listChatSessions(): Promise<
  { session_id: string; title: string; created_at: string }[]
> {
  return request("/api/chat/sessions");
}

// ══════════════════════════════════════════════════════════════
// JD Analysis
// ══════════════════════════════════════════════════════════════

export interface JDAnalysisResult {
  id: string;
  user_id?: string | null;
  job_title: string | null;
  tech_stack: string[] | null;
  required_skills: string[] | null;
  bonus_skills: string[] | null;
  keywords: string[] | null;
  created_at: string;
}

export async function analyzeJD(jd_text: string, project_id?: string): Promise<JDAnalysisResult> {
  return request("/api/jd/analyze", {
    method: "POST",
    body: JSON.stringify({ jd_text, ...(project_id ? { project_id } : {}) }),
  });
}

export async function getJDAnalysis(id: string): Promise<JDAnalysisResult> {
  return request(`/api/jd/${id}`);
}

export async function listJDAnalyses(): Promise<JDAnalysisResult[]> {
  return request("/api/jd/");
}

// ══════════════════════════════════════════════════════════════
// User Experience
// ══════════════════════════════════════════════════════════════

export interface UserExperienceResult {
  id: string;
  user_id?: string | null;
  education: Record<string, unknown>[] | null;
  projects: Record<string, unknown>[] | null;
  skills: string[] | null;
  internships: Record<string, unknown>[] | null;
  raw_text: string | null;
  created_at: string;
}

export async function saveExperience(data: {
  education: Record<string, string>[];
  projects: Record<string, string>[];
  skills: string[];
  internships: Record<string, string>[];
  raw_text?: string;
  project_id?: string;
}): Promise<UserExperienceResult> {
  return request("/api/resume/experience", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function uploadPDF(file: File, project_id?: string): Promise<UserExperienceResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (project_id) formData.append("project_id", project_id);
  const res = await fetch(`${API_URL}/api/resume/upload-pdf`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) throw new Error("PDF upload failed");
  return res.json();
}

export async function getExperience(id: string): Promise<UserExperienceResult> {
  return request(`/api/resume/experience/${id}`);
}

// ══════════════════════════════════════════════════════════════
// Resume Generation
// ══════════════════════════════════════════════════════════════

export interface ResumeResult {
  id: string;
  user_id?: string | null;
  jd_analysis_id: string;
  user_experience_id: string;
  self_evaluation: string | null;
  skill_stack: string[] | null;
  optimized_projects: Record<string, unknown>[] | null;
  full_resume: string | null;
  created_at: string;
}

export async function generateResume(
  jd_analysis_id: string,
  user_experience_id: string,
  project_id?: string
): Promise<ResumeResult> {
  return request("/api/resume/generate", {
    method: "POST",
    body: JSON.stringify({ jd_analysis_id, user_experience_id, ...(project_id ? { project_id } : {}) }),
  });
}

export async function getResume(id: string): Promise<ResumeResult> {
  return request(`/api/resume/${id}`);
}

export function getResumeExportDocxUrl(resumeId: string): string {
  return `${API_URL}/api/resume/${resumeId}/export-docx`;
}

// ══════════════════════════════════════════════════════════════
// Match Analysis
// ══════════════════════════════════════════════════════════════

export interface MatchResult {
  id: string;
  user_id?: string | null;
  match_score: number | null;
  advantage_skills: string[] | null;
  missing_skills: string[] | null;
  optimization_tips: string[] | null;
  created_at: string;
}

export async function analyzeMatch(
  jd_analysis_id: string,
  resume_id: string,
  project_id?: string
): Promise<MatchResult> {
  return request("/api/match/analyze", {
    method: "POST",
    body: JSON.stringify({ jd_analysis_id, resume_id, ...(project_id ? { project_id } : {}) }),
  });
}

export async function getMatch(id: string): Promise<MatchResult> {
  return request(`/api/match/${id}`);
}

// ══════════════════════════════════════════════════════════════
// Interview
// ══════════════════════════════════════════════════════════════

export interface InterviewResult {
  id: string;
  user_id?: string | null;
  tech_questions: { question: string; answer_hint: string }[] | null;
  project_questions: { question: string; answer_hint: string }[] | null;
  deep_questions: { question: string; answer_hint: string }[] | null;
  created_at: string;
}

export async function generateInterview(
  jd_analysis_id: string,
  resume_id: string,
  project_id?: string
): Promise<InterviewResult> {
  return request("/api/interview/generate", {
    method: "POST",
    body: JSON.stringify({ jd_analysis_id, resume_id, ...(project_id ? { project_id } : {}) }),
  });
}

export async function getInterview(id: string): Promise<InterviewResult> {
  return request(`/api/interview/${id}`);
}

export interface EvaluateAnswerResult {
  score: number;
  feedback: string;
  strength: string;
  improvement: string;
}

export async function evaluateAnswer(
  question: string,
  answer: string,
  jd_analysis_id: string,
): Promise<EvaluateAnswerResult> {
  return request("/api/interview/evaluate-answer", {
    method: "POST",
    body: JSON.stringify({ question, answer, jd_analysis_id }),
  });
}

// ══════════════════════════════════════════════════════════════
// Knowledge Base
// ══════════════════════════════════════════════════════════════

export interface KnowledgeEntry {
  id: string;
  user_id: string | null;
  category: string;
  question: string;
  answer: string;
  tags: string[];
  difficulty: string;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeListResponse {
  entries: KnowledgeEntry[];
  total: number;
  categories: { name: string; count: number }[];
}

export async function listKnowledge(params?: {
  category?: string;
  search?: string;
  difficulty?: string;
  page?: number;
  page_size?: number;
}): Promise<KnowledgeListResponse> {
  const searchParams = new URLSearchParams();
  if (params?.category) searchParams.set("category", params.category);
  if (params?.search) searchParams.set("search", params.search);
  if (params?.difficulty) searchParams.set("difficulty", params.difficulty);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.page_size) searchParams.set("page_size", String(params.page_size));
  const qs = searchParams.toString();
  return request(`/api/knowledge${qs ? `?${qs}` : ""}`);
}

export async function getKnowledgeCategories(): Promise<{ name: string; count: number }[]> {
  return request("/api/knowledge/categories");
}

export async function getKnowledgeEntry(id: string): Promise<KnowledgeEntry> {
  return request(`/api/knowledge/${id}`);
}

export async function createKnowledgeEntry(data: {
  category: string;
  question: string;
  answer: string;
  tags?: string[];
  difficulty?: string;
}): Promise<KnowledgeEntry> {
  return request("/api/knowledge", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateKnowledgeEntry(
  id: string,
  data: {
    category?: string;
    question?: string;
    answer?: string;
    tags?: string[];
    difficulty?: string;
  }
): Promise<KnowledgeEntry> {
  return request(`/api/knowledge/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteKnowledgeEntry(id: string): Promise<void> {
  return request(`/api/knowledge/${id}`, { method: "DELETE" });
}

// ══════════════════════════════════════════════════════════════
// Interview Questions (Company-attributed, sourced from Niuke)
// ══════════════════════════════════════════════════════════════

export interface InterviewQuestion {
  id: string;
  user_id: string | null;
  company: string;
  category: string;
  question: string;
  answer: string;
  tags: string[];
  difficulty: string;
  source: string | null;
  created_at: string;
  updated_at: string;
}

export interface InterviewQuestionListResponse {
  entries: InterviewQuestion[];
  total: number;
  companies: { name: string; count: number }[];
  categories: { name: string; count: number }[];
}

export async function listInterviewQuestions(params?: {
  company?: string;
  category?: string;
  search?: string;
  difficulty?: string;
  page?: number;
  page_size?: number;
}): Promise<InterviewQuestionListResponse> {
  const searchParams = new URLSearchParams();
  if (params?.company) searchParams.set("company", params.company);
  if (params?.category) searchParams.set("category", params.category);
  if (params?.search) searchParams.set("search", params.search);
  if (params?.difficulty) searchParams.set("difficulty", params.difficulty);
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.page_size) searchParams.set("page_size", String(params.page_size));
  const qs = searchParams.toString();
  return request(`/api/interview-questions${qs ? `?${qs}` : ""}`);
}

export async function getInterviewCompanies(): Promise<{ name: string; count: number }[]> {
  return request("/api/interview-questions/companies");
}

export async function getInterviewCategories(): Promise<{ name: string; count: number }[]> {
  return request("/api/interview-questions/categories");
}

export async function getInterviewQuestion(id: string): Promise<InterviewQuestion> {
  return request(`/api/interview-questions/${id}`);
}

export async function createInterviewQuestion(data: {
  company: string;
  category: string;
  question: string;
  answer: string;
  tags?: string[];
  difficulty?: string;
  source?: string;
}): Promise<InterviewQuestion> {
  return request("/api/interview-questions", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateInterviewQuestion(
  id: string,
  data: {
    company?: string;
    category?: string;
    question?: string;
    answer?: string;
    tags?: string[];
    difficulty?: string;
    source?: string;
  }
): Promise<InterviewQuestion> {
  return request(`/api/interview-questions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteInterviewQuestion(id: string): Promise<void> {
  return request(`/api/interview-questions/${id}`, { method: "DELETE" });
}

// ══════════════════════════════════════════════════════════════
// Projects — Workflow Orchestration
// ══════════════════════════════════════════════════════════════

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  status: string;
  jd_analysis_id: string | null;
  resume_id: string | null;
  match_id: string | null;
  interview_id: string | null;
  created_at: string;
  updated_at: string;
  job_title: string | null;
  match_score: number | null;
}

export interface ProjectDetail {
  id: string;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  jd_analysis: JDAnalysisResult | null;
  user_experience: UserExperienceResult | null;
  resume: ResumeResult | null;
  match: MatchResult | null;
  interview: InterviewResult | null;
}

export async function createProject(name: string, description?: string): Promise<ProjectDetail> {
  return request("/api/projects", {
    method: "POST",
    body: JSON.stringify({ name, description }),
  });
}

export async function listProjects(): Promise<ProjectSummary[]> {
  return request("/api/projects");
}

export async function getProject(id: string): Promise<ProjectDetail> {
  return request(`/api/projects/${id}`);
}

export async function updateProject(
  id: string,
  data: { name?: string; description?: string; status?: string }
): Promise<ProjectDetail> {
  return request(`/api/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteProject(id: string): Promise<void> {
  return request(`/api/projects/${id}`, { method: "DELETE" });
}
