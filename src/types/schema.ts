// Aligned 1:1 with FAYA Nepal Prisma schema

export type Role = "SUPER_ADMIN" | "PROGRAM_EDITOR" | "HR_STAFF";

export type ProjectStatus = "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD";

export type PublicationCategory =
  | "ANNUAL_REPORT"
  | "FINANCIAL_AUDIT"
  | "SOCIAL_AUDIT"
  | "CASE_STUDY"
  | "POLICY_BRIEF"
  | "NEWSLETTER";

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "REJECTED";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  department: string;
  isActive: boolean;
  lastActiveAt: string;
}

export interface Program {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  iconUrl: string;
  coverImageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ImpactMetric {
  id: string;
  projectId: string;
  metricTitle: string;
  targetValue: number;
  achievedValue: number;
  unit: string;
}

export interface Project {
  id: string;
  programId: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  donorName: string;
  budgetNPR: number;
  targetDistrict: string;
  status: ProjectStatus;
  coverImageUrl: string;
  startDate: string;
  endDate: string;
  metrics: ImpactMetric[];
}

export interface Publication {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  description: string;
  category: PublicationCategory;
  fileUrl: string;
  fileSizeBytes: number;
  fiscalYear: string;
  downloadCount: number;
  publishedAt: string;
}

export interface Vacancy {
  id: string;
  title: string;
  slug: string;
  type: string;
  location: string;
  dutyStation: string;
  description: string;
  requirements: string;
  deadline: string;
  isActive: boolean;
}

export interface Application {
  id: string;
  vacancyId: string;
  fullName: string;
  email: string;
  phone: string;
  resumeUrl: string;
  resumeFileName?: string;
  coverLetter: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  isNotice: boolean;
  isFlashAlert: boolean;
  isPublished: boolean;
  publishedAt: string;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isResolved: boolean;
  createdAt: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: {
    code?: string;
    message: string;
    details?: unknown;
  } | null;
}

export interface FayaDemoState {
  programs: Program[];
  projects: Project[];
  publications: Publication[];
  vacancies: Vacancy[];
  applications: Application[];
  posts: Post[];
  inquiries: ContactInquiry[];
  users: User[];
  dismissedAlertIds: string[];
}
