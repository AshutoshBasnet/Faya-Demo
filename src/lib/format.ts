import type {
  ApplicationStatus,
  ProjectStatus,
  PublicationCategory,
  Role,
} from "@/types/schema";

export function formatNPR(amount: number): string {
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    return `NPR ${crore.toFixed(crore % 1 === 0 ? 0 : 2)} Cr`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `NPR ${lakh.toFixed(lakh % 1 === 0 ? 0 : 1)} Lakh`;
  }
  return `NPR ${amount.toLocaleString("en-IN")}`;
}

export function formatNPRFull(amount: number): string {
  return `NPR ${amount.toLocaleString("en-IN")}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getDaysRemaining(deadlineIso: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const deadline = new Date(deadlineIso);
  deadline.setHours(0, 0, 0, 0);
  return Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getMetricPercent(achieved: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((achieved / target) * 100));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; badgeClass: string; dotClass: string; barClass: string }
> = {
  ACTIVE: {
    label: "Active",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-600",
    barClass: "bg-emerald-600",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
    dotClass: "bg-slate-500",
    barClass: "bg-slate-600",
  },
  PLANNING: {
    label: "Planning",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
  },
  ON_HOLD: {
    label: "On Hold",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-500",
    barClass: "bg-rose-500",
  },
};

export const PUBLICATION_CATEGORY_META: Record<
  PublicationCategory,
  { label: string; badgeClass: string }
> = {
  ANNUAL_REPORT: {
    label: "Annual Report",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  FINANCIAL_AUDIT: {
    label: "Financial Audit",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SOCIAL_AUDIT: {
    label: "Social Audit",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
  CASE_STUDY: {
    label: "Case Study",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  POLICY_BRIEF: {
    label: "Policy Brief",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  NEWSLETTER: {
    label: "Newsletter",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; badgeClass: string }
> = {
  SUBMITTED: {
    label: "Submitted",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  SHORTLISTED: {
    label: "Shortlisted",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export const ROLE_META: Record<
  Role,
  { label: string; description: string; badgeClass: string }
> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    description: "Full access across programs, projects, metrics, publications, HR, inquiries, delete actions, and users.",
    badgeClass: "bg-[#01923F] text-white border-[#01923F]",
  },
  PROGRAM_EDITOR: {
    label: "Program Editor",
    description: "Create & edit programs, projects, impact metrics, and publications. Cannot delete programs/projects or access HR/Users.",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  HR_STAFF: {
    label: "HR Staff",
    description: "Manage job vacancies, review candidate applications, and resolve public contact inquiries.",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
  },
};
