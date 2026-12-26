"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SEED_DATA } from "@/data/seed";
import { slugify } from "@/lib/format";
import type {
  Application,
  ApplicationStatus,
  ContactInquiry,
  FayaDemoState,
  ImpactMetric,
  Post,
  Program,
  Project,
  ProjectStatus,
  Publication,
  Role,
  Vacancy,
} from "@/types/schema";

const STORAGE_KEY = "faya_nepal_demo_state_v1";
const ROLE_KEY = "faya_nepal_demo_role_v1";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "error";
}

interface FayaStoreContextValue {
  state: FayaDemoState;
  hydrated: boolean;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;

  // Alerts
  dismissAlert: (postId: string) => void;

  // Programs
  addProgram: (payload: Omit<Program, "id" | "slug">) => void;
  updateProgram: (id: string, payload: Partial<Program>) => void;
  deleteProgram: (id: string) => void;

  // Projects & Metrics
  addProject: (payload: Omit<Project, "id" | "slug" | "metrics">) => void;
  updateProject: (id: string, payload: Partial<Omit<Project, "metrics">>) => void;
  toggleProjectStatus: (id: string, nextStatus: ProjectStatus) => void;
  deleteProject: (id: string) => void;
  addMetric: (projectId: string, payload: Omit<ImpactMetric, "id" | "projectId">) => void;
  updateMetric: (
    projectId: string,
    metricId: string,
    payload: Partial<Pick<ImpactMetric, "metricTitle" | "targetValue" | "achievedValue" | "unit">>
  ) => void;
  deleteMetric: (projectId: string, metricId: string) => void;

  // Publications
  incrementDownload: (id: string) => Publication | null;
  addPublication: (payload: Omit<Publication, "id" | "slug" | "downloadCount" | "fileUrl">) => void;
  deletePublication: (id: string) => void;

  // Vacancies & Applications
  addVacancy: (payload: Omit<Vacancy, "id" | "slug">) => void;
  toggleVacancyActive: (id: string) => void;
  submitApplication: (
    payload: Omit<Application, "id" | "status" | "submittedAt">
  ) => Application;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void;

  // Posts
  addPost: (payload: Omit<Post, "id" | "slug">) => void;
  togglePostFlashAlert: (id: string) => void;

  // Contact Inquiries
  submitInquiry: (
    payload: Omit<ContactInquiry, "id" | "isResolved" | "createdAt">
  ) => ContactInquiry;
  toggleInquiryResolved: (id: string) => void;

  // Reset
  resetDemoData: () => void;
}

const FayaStoreContext = createContext<FayaStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function FayaStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FayaDemoState>(SEED_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [currentRole, setCurrentRoleState] = useState<Role>("SUPER_ADMIN");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FayaDemoState>;
        if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.publications)) {
          setState({
            programs: parsed.programs ?? SEED_DATA.programs,
            projects: parsed.projects ?? SEED_DATA.projects,
            publications: parsed.publications ?? SEED_DATA.publications,
            vacancies: parsed.vacancies ?? SEED_DATA.vacancies,
            applications: parsed.applications ?? SEED_DATA.applications,
            posts: parsed.posts ?? SEED_DATA.posts,
            inquiries: parsed.inquiries ?? SEED_DATA.inquiries,
            users: parsed.users ?? SEED_DATA.users,
            dismissedAlertIds: parsed.dismissedAlertIds ?? [],
          });
        }
      }
      const savedRole = window.localStorage.getItem(ROLE_KEY) as Role | null;
      if (
        savedRole === "SUPER_ADMIN" ||
        savedRole === "PROGRAM_EDITOR" ||
        savedRole === "HR_STAFF"
      ) {
        setCurrentRoleState(savedRole);
      }
    } catch {
      // Ignore corrupt storage and fall back to seeded defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota or private mode
    }
  }, [state, hydrated]);

  const setCurrentRole = useCallback((role: Role) => {
    setCurrentRoleState(role);
    try {
      window.localStorage.setItem(ROLE_KEY, role);
    } catch {
      // ignore
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = makeId("toast");
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissAlert = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      dismissedAlertIds: prev.dismissedAlertIds.includes(postId)
        ? prev.dismissedAlertIds
        : [...prev.dismissedAlertIds, postId],
    }));
  }, []);

  const addProgram = useCallback((payload: Omit<Program, "id" | "slug">) => {
    const newProgram: Program = {
      ...payload,
      id: makeId("prog"),
      slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setState((prev) => ({ ...prev, programs: [...prev.programs, newProgram] }));
  }, []);

  const updateProgram = useCallback((id: string, payload: Partial<Program>) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === id ? { ...p, ...payload } : p)),
    }));
  }, []);

  const deleteProgram = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== id),
    }));
  }, []);

  const addProject = useCallback(
    (payload: Omit<Project, "id" | "slug" | "metrics">) => {
      const newProject: Project = {
        ...payload,
        id: makeId("proj"),
        slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 5)}`,
        metrics: [],
      };
      setState((prev) => ({ ...prev, projects: [newProject, ...prev.projects] }));
    },
    []
  );

  const updateProject = useCallback(
    (id: string, payload: Partial<Omit<Project, "metrics">>) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...payload } : p)),
      }));
    },
    []
  );

  const toggleProjectStatus = useCallback((id: string, nextStatus: ProjectStatus) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, status: nextStatus } : p
      ),
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  }, []);

  const addMetric = useCallback(
    (projectId: string, payload: Omit<ImpactMetric, "id" | "projectId">) => {
      const metric: ImpactMetric = {
        ...payload,
        id: makeId("met"),
        projectId,
      };
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, metrics: [...p.metrics, metric] } : p
        ),
      }));
    },
    []
  );

  const updateMetric = useCallback(
    (
      projectId: string,
      metricId: string,
      payload: Partial<Pick<ImpactMetric, "metricTitle" | "targetValue" | "achievedValue" | "unit">>
    ) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                metrics: p.metrics.map((m) =>
                  m.id === metricId ? { ...m, ...payload } : m
                ),
              }
            : p
        ),
      }));
    },
    []
  );

  const deleteMetric = useCallback((projectId: string, metricId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? { ...p, metrics: p.metrics.filter((m) => m.id !== metricId) }
          : p
      ),
    }));
  }, []);

  const incrementDownload = useCallback((id: string): Publication | null => {
    let updated: Publication | null = null;
    setState((prev) => {
      const nextPublications = prev.publications.map((pub) => {
        if (pub.id === id) {
          updated = { ...pub, downloadCount: pub.downloadCount + 1 };
          return updated;
        }
        return pub;
      });
      return { ...prev, publications: nextPublications };
    });
    return updated;
  }, []);

  const addPublication = useCallback(
    (payload: Omit<Publication, "id" | "slug" | "downloadCount" | "fileUrl">) => {
      const id = makeId("pub");
      const newPub: Publication = {
        ...payload,
        id,
        slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 5)}`,
        fileUrl: `/api/v1/publications/${id}/download`,
        downloadCount: 0,
      };
      setState((prev) => ({
        ...prev,
        publications: [newPub, ...prev.publications],
      }));
    },
    []
  );

  const deletePublication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      publications: prev.publications.filter((p) => p.id !== id),
    }));
  }, []);

  const addVacancy = useCallback((payload: Omit<Vacancy, "id" | "slug">) => {
    const newVac: Vacancy = {
      ...payload,
      id: makeId("vac"),
      slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setState((prev) => ({ ...prev, vacancies: [newVac, ...prev.vacancies] }));
  }, []);

  const toggleVacancyActive = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vacancies: prev.vacancies.map((v) =>
        v.id === id ? { ...v, isActive: !v.isActive } : v
      ),
    }));
  }, []);

  const submitApplication = useCallback(
    (payload: Omit<Application, "id" | "status" | "submittedAt">): Application => {
      const newApp: Application = {
        ...payload,
        id: makeId("app"),
        status: "SUBMITTED",
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
      }));
      return newApp;
    },
    []
  );

  const updateApplicationStatus = useCallback(
    (id: string, status: ApplicationStatus) => {
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === id ? { ...a, status } : a
        ),
      }));
    },
    []
  );

  const addPost = useCallback((payload: Omit<Post, "id" | "slug">) => {
    const newPost: Post = {
      ...payload,
      id: makeId("post"),
      slug: `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setState((prev) => ({ ...prev, posts: [newPost, ...prev.posts] }));
  }, []);

  const togglePostFlashAlert = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === id ? { ...p, isFlashAlert: !p.isFlashAlert } : p
      ),
      dismissedAlertIds: prev.dismissedAlertIds.filter((a) => a !== id),
    }));
  }, []);

  const submitInquiry = useCallback(
    (
      payload: Omit<ContactInquiry, "id" | "isResolved" | "createdAt">
    ): ContactInquiry => {
      const inquiry: ContactInquiry = {
        ...payload,
        id: makeId("inq"),
        isResolved: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, inquiries: [inquiry, ...prev.inquiries] }));
      return inquiry;
    },
    []
  );

  const toggleInquiryResolved = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) =>
        inq.id === id ? { ...inq, isResolved: !inq.isResolved } : inq
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(SEED_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast({
      title: "Demo data restored",
      description: "All sample programs, projects, reports, and submissions reset to defaults.",
      variant: "info",
    });
  }, [pushToast]);

  const value = useMemo<FayaStoreContextValue>(
    () => ({
      state,
      hydrated,
      currentRole,
      setCurrentRole,
      toasts,
      pushToast,
      dismissToast,
      dismissAlert,
      addProgram,
      updateProgram,
      deleteProgram,
      addProject,
      updateProject,
      toggleProjectStatus,
      deleteProject,
      addMetric,
      updateMetric,
      deleteMetric,
      incrementDownload,
      addPublication,
      deletePublication,
      addVacancy,
      toggleVacancyActive,
      submitApplication,
      updateApplicationStatus,
      addPost,
      togglePostFlashAlert,
      submitInquiry,
      toggleInquiryResolved,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      currentRole,
      setCurrentRole,
      toasts,
      pushToast,
      dismissToast,
      dismissAlert,
      addProgram,
      updateProgram,
      deleteProgram,
      addProject,
      updateProject,
      toggleProjectStatus,
      deleteProject,
      addMetric,
      updateMetric,
      deleteMetric,
      incrementDownload,
      addPublication,
      deletePublication,
      addVacancy,
      toggleVacancyActive,
      submitApplication,
      updateApplicationStatus,
      addPost,
      togglePostFlashAlert,
      submitInquiry,
      toggleInquiryResolved,
      resetDemoData,
    ]
  );

  return (
    <FayaStoreContext.Provider value={value}>{children}</FayaStoreContext.Provider>
  );
}

export function useFayaStore(): FayaStoreContextValue {
  const ctx = useContext(FayaStoreContext);
  if (!ctx) throw new Error("useFayaStore must be used inside FayaStoreProvider");
  return ctx;
}
