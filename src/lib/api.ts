import type {
  ApiEnvelope,
  Application,
  ApplicationStatus,
  ContactInquiry,
  ImpactMetric,
  Post,
  Program,
  Project,
  Publication,
  Role,
  User,
  Vacancy,
} from "@/types/schema";

export const USE_LIVE_API = process.env.NEXT_PUBLIC_USE_LIVE_API === "true";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const headers: HeadersInit = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success) {
    throw new Error(payload.error?.message || `API request failed (${response.status})`);
  }
  return payload;
}

/**
 * Typed FAYA Nepal API service layer matching the Express v1 backend contract.
 * When NEXT_PUBLIC_USE_LIVE_API=true, the app routes operations through these
 * endpoints using cookie-based credentials (`credentials: "include"`) and the
 * standard `{ success, data, error }` response envelope.
 */
export const fayaApi = {
  // Health
  health: () => apiRequest<{ status: string; timestamp: string }>("/health"),

  // Auth
  login: (email: string, password: string) =>
    apiRequest<{ user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  refresh: () =>
    apiRequest<{ refreshed: boolean }>("/auth/refresh", { method: "POST" }),
  logout: () =>
    apiRequest<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  me: () => apiRequest<User>("/auth/me"),
  createUser: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    department?: string;
  }) =>
    apiRequest<User>("/auth/users", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Programs
  getPrograms: () => apiRequest<Program[]>("/programs"),
  getProgramBySlug: (slug: string) => apiRequest<Program>(`/programs/${slug}`),
  createProgram: (payload: Omit<Program, "id">) =>
    apiRequest<Program>("/programs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProgram: (id: string, payload: Partial<Program>) =>
    apiRequest<Program>(`/programs/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProgram: (id: string) =>
    apiRequest<{ id: string }>(`/programs/${id}`, { method: "DELETE" }),

  // Projects
  getProjects: (params?: { status?: string; programId?: string; district?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.programId) query.set("programId", params.programId);
    if (params?.district) query.set("district", params.district);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return apiRequest<Project[]>(`/projects${qs ? `?${qs}` : ""}`);
  },
  getProjectBySlug: (slug: string) => apiRequest<Project>(`/projects/${slug}`),
  createProject: (payload: Omit<Project, "id" | "metrics">) =>
    apiRequest<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProject: (id: string, payload: Partial<Project>) =>
    apiRequest<Project>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteProject: (id: string) =>
    apiRequest<{ id: string }>(`/projects/${id}`, { method: "DELETE" }),

  // Impact Metrics
  createMetric: (projectId: string, payload: Omit<ImpactMetric, "id" | "projectId">) =>
    apiRequest<ImpactMetric>(`/projects/${projectId}/metrics`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateMetric: (
    projectId: string,
    metricId: string,
    payload: Partial<Pick<ImpactMetric, "metricTitle" | "targetValue" | "achievedValue" | "unit">>
  ) =>
    apiRequest<ImpactMetric>(`/projects/${projectId}/metrics/${metricId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteMetric: (projectId: string, metricId: string) =>
    apiRequest<{ id: string }>(`/projects/${projectId}/metrics/${metricId}`, {
      method: "DELETE",
    }),

  // Publications
  getPublications: (params?: { category?: string; fiscalYear?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.fiscalYear) query.set("fiscalYear", params.fiscalYear);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return apiRequest<Publication[]>(`/publications${qs ? `?${qs}` : ""}`);
  },
  getPublicationById: (id: string) =>
    apiRequest<Publication>(`/publications/${id}`),
  getPublicationDownloadUrl: (id: string) =>
    `${API_BASE_URL}/publications/${id}/download`,
  createPublication: (payload: FormData | Omit<Publication, "id" | "downloadCount">) =>
    apiRequest<Publication>("/publications", {
      method: "POST",
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
    }),
  deletePublication: (id: string) =>
    apiRequest<{ id: string }>(`/publications/${id}`, { method: "DELETE" }),

  // Vacancies & Applications (for full live parity)
  getVacancies: () => apiRequest<Vacancy[]>("/vacancies"),
  submitApplication: (payload: Omit<Application, "id" | "status" | "submittedAt">) =>
    apiRequest<Application>("/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateApplicationStatus: (id: string, status: ApplicationStatus) =>
    apiRequest<Application>(`/applications/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Posts & Contact Inquiries
  getPosts: () => apiRequest<Post[]>("/posts"),
  submitInquiry: (payload: Omit<ContactInquiry, "id" | "isResolved" | "createdAt">) =>
    apiRequest<ContactInquiry>("/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resolveInquiry: (id: string, isResolved: boolean) =>
    apiRequest<ContactInquiry>(`/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ isResolved }),
    }),
};
