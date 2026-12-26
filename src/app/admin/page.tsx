"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderKanban,
  Layers,
  Lock,
  Mail,
  Plus,
  RotateCcw,
  Shield,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import {
  APPLICATION_STATUS_META,
  PROJECT_STATUS_META,
  PUBLICATION_CATEGORY_META,
  ROLE_META,
  formatDate,
  formatFileSize,
  formatNPR,
  getMetricPercent,
} from "@/lib/format";
import type {
  ApplicationStatus,
  ProjectStatus,
  PublicationCategory,
  Role,
} from "@/types/schema";

type AdminTab =
  | "programs"
  | "projects"
  | "publications"
  | "vacancies"
  | "applications"
  | "inquiries"
  | "users";

const ROLE_TABS: Record<Role, AdminTab[]> = {
  SUPER_ADMIN: [
    "projects",
    "programs",
    "publications",
    "applications",
    "inquiries",
    "vacancies",
    "users",
  ],
  PROGRAM_EDITOR: ["projects", "programs", "publications"],
  HR_STAFF: ["applications", "inquiries", "vacancies"],
};

const TAB_META: Record<AdminTab, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  projects: { label: "Projects & Metrics", icon: FolderKanban },
  programs: { label: "Programs", icon: Layers },
  publications: { label: "Publications", icon: FileText },
  applications: { label: "Applications", icon: Users },
  inquiries: { label: "Contact Inquiries", icon: Mail },
  vacancies: { label: "Vacancies", icon: Briefcase },
  users: { label: "Users & RBAC", icon: Shield },
};

const PROJECT_STATUSES: ProjectStatus[] = ["ACTIVE", "COMPLETED", "PLANNING", "ON_HOLD"];
const PUB_CATEGORIES: PublicationCategory[] = [
  "ANNUAL_REPORT",
  "FINANCIAL_AUDIT",
  "SOCIAL_AUDIT",
  "CASE_STUDY",
  "POLICY_BRIEF",
  "NEWSLETTER",
];
const APP_STATUSES: ApplicationStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "REJECTED",
];

export default function AdminDashboardPage() {
  const {
    state,
    currentRole,
    setCurrentRole,
    pushToast,
    addProgram,
    deleteProgram,
    addProject,
    toggleProjectStatus,
    deleteProject,
    addMetric,
    updateMetric,
    deleteMetric,
    addPublication,
    deletePublication,
    addVacancy,
    toggleVacancyActive,
    updateApplicationStatus,
    toggleInquiryResolved,
    resetDemoData,
  } = useFayaStore();

  const allowedTabs = ROLE_TABS[currentRole];
  const [activeTab, setActiveTab] = useState<AdminTab>("projects");

  const effectiveTab: AdminTab = allowedTabs.includes(activeTab)
    ? activeTab
    : allowedTabs[0];

  const canDeleteProgramsAndProjects = currentRole === "SUPER_ADMIN";

  // New Project quick form
  const [projTitle, setProjTitle] = useState("");
  const [projProgramId, setProjProgramId] = useState(state.programs[0]?.id || "prog-edu");
  const [projDonor, setProjDonor] = useState("");
  const [projDistrict, setProjDistrict] = useState("Kailali");
  const [projBudget, setProjBudget] = useState("8500000");
  const [projStatus, setProjStatus] = useState<ProjectStatus>("ACTIVE");

  // Add Metric state
  const [metricProjectId, setMetricProjectId] = useState<string | null>(null);
  const [metricTitle, setMetricTitle] = useState("");
  const [metricTarget, setMetricTarget] = useState("100");
  const [metricAchieved, setMetricAchieved] = useState("40");
  const [metricUnit, setMetricUnit] = useState("households");

  // New Program form
  const [progTitle, setProgTitle] = useState("");
  const [progSummary, setProgSummary] = useState("");

  // New Publication form
  const [pubTitle, setPubTitle] = useState("");
  const [pubCategory, setPubCategory] = useState<PublicationCategory>("ANNUAL_REPORT");
  const [pubFy, setPubFy] = useState("2082/83");
  const [pubDesc, setPubDesc] = useState("");

  // New Vacancy form
  const [vacTitle, setVacTitle] = useState("");
  const [vacLocation, setVacLocation] = useState("Kailali");
  const [vacDeadline, setVacDeadline] = useState("2027-02-28");

  const unresolvedInquiries = useMemo(
    () => state.inquiries.filter((i) => !i.isResolved).length,
    [state.inquiries]
  );

  const submittedApps = useMemo(
    () => state.applications.filter((a) => a.status === "SUBMITTED").length,
    [state.applications]
  );

  const vacancyTitleById = useMemo(
    () => new Map(state.vacancies.map((v) => [v.id, v.title])),
    [state.vacancies]
  );

  const handleRoleSwitch = (role: Role) => {
    setCurrentRole(role);
    const nextAllowed = ROLE_TABS[role];
    if (!nextAllowed.includes(effectiveTab)) {
      setActiveTab(nextAllowed[0]);
    }
    pushToast({
      title: `Switched role to ${ROLE_META[role].label}`,
      description: ROLE_META[role].description,
      variant: "info",
    });
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (projTitle.trim().length < 3 || projDonor.trim().length < 2) {
      pushToast({
        title: "Missing project details",
        description: "Enter a project title and donor name.",
        variant: "warning",
      });
      return;
    }
    addProject({
      programId: projProgramId,
      title: projTitle.trim(),
      summary: `${projTitle.trim()} funded by ${projDonor.trim()} in ${projDistrict}.`,
      description: `Demo project created inside Admin CMS targeting ${projDistrict} with a planned allocation of NPR ${Number(projBudget || 0).toLocaleString()}.`,
      donorName: projDonor.trim(),
      budgetNPR: Math.max(0, Number(projBudget) || 0),
      targetDistrict: projDistrict,
      status: projStatus,
      coverImageUrl: "/images/social-audit-board.jpg",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: "2027-12-31",
    });
    setProjTitle("");
    setProjDonor("");
    pushToast({
      title: "Project created",
      description: "Now live on the public Programs & Projects portal.",
      variant: "success",
    });
  };

  const handleAddMetric = (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    if (!metricTitle.trim()) return;
    addMetric(projectId, {
      metricTitle: metricTitle.trim(),
      targetValue: Math.max(1, Number(metricTarget) || 1),
      achievedValue: Math.max(0, Number(metricAchieved) || 0),
      unit: metricUnit.trim() || "units",
    });
    setMetricTitle("");
    setMetricProjectId(null);
    pushToast({ title: "Impact metric added", variant: "success" });
  };

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (progTitle.trim().length < 3) return;
    addProgram({
      title: progTitle.trim(),
      summary: progSummary.trim() || "Community-led thematic intervention.",
      description: progSummary.trim() || "Created inside FAYA Nepal Admin CMS demo.",
      iconUrl: "compass",
      coverImageUrl: "/images/hero-community.jpg",
      displayOrder: state.programs.length + 1,
      isActive: true,
    });
    setProgTitle("");
    setProgSummary("");
    pushToast({ title: "Program created", variant: "success" });
  };

  const handleCreatePublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (pubTitle.trim().length < 3) return;
    addPublication({
      authorId: "usr-admin-1",
      title: pubTitle.trim(),
      description:
        pubDesc.trim() ||
        "Demo transparency publication uploaded via Admin CMS.",
      category: pubCategory,
      fiscalYear: pubFy.trim() || "2082/83",
      fileSizeBytes: 1850000,
      publishedAt: new Date().toISOString(),
    });
    setPubTitle("");
    setPubDesc("");
    pushToast({
      title: "Publication added",
      description: "Visible immediately on the Public Publications Hub.",
      variant: "success",
    });
  };

  const handleCreateVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    if (vacTitle.trim().length < 3) return;
    addVacancy({
      title: vacTitle.trim(),
      type: "Full-Time",
      location: vacLocation.trim() || "Kailali",
      dutyStation: `${vacLocation.trim() || "Dhangadhi"}, Sudurpashchim`,
      description: "Vacancy posted via the FAYA Nepal Admin CMS demo.",
      requirements: "• Relevant Bachelor's degree.\n• Commitment to community development.",
      deadline: vacDeadline,
      isActive: true,
    });
    setVacTitle("");
    pushToast({ title: "Vacancy published", variant: "success" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Top Admin Header & Role Switcher */}
      <div className="bg-white rounded-2xl border border-[#dce6df] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Shield className="w-3 h-3" />
              Interactive Admin CMS · Demo Mode
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#062818]">
              FAYA Nepal Content &amp; Operations Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#5f6b7a] mt-1">
              Changes persist in <code className="bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>{" "}
              and reflect immediately on the public portal. Switch roles to verify RBAC enforcement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/programs"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700"
            >
              <ExternalLink className="w-4 h-4" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
          </div>
        </div>

        {/* Role Switcher */}
        <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">
              Active Role:
            </span>
            {(["SUPER_ADMIN", "PROGRAM_EDITOR", "HR_STAFF"] as Role[]).map((role) => {
              const active = currentRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSwitch(role)}
                  data-testid={`role-switch-${role}`}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? ROLE_META[role].badgeClass
                      : "bg-slate-50 text-[#5f6b7a] border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {ROLE_META[role].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 max-w-md md:text-right">
            {ROLE_META[currentRole].description}
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-[#dce6df] p-4">
          <p className="text-xs font-semibold text-slate-500">Projects</p>
          <p className="font-display text-2xl font-bold text-[#062818] mt-1 tabular-nums">
            {state.projects.length}
          </p>
          <p className="text-[11px] text-[#01923F] font-medium">
            {state.projects.filter((p) => p.status === "ACTIVE").length} active
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#dce6df] p-4">
          <p className="text-xs font-semibold text-slate-500">Publications</p>
          <p className="font-display text-2xl font-bold text-[#062818] mt-1 tabular-nums">
            {state.publications.length}
          </p>
          <p className="text-[11px] text-slate-500">
            {state.publications.reduce((s, p) => s + p.downloadCount, 0)} downloads
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#dce6df] p-4">
          <p className="text-xs font-semibold text-slate-500">Applications</p>
          <p className="font-display text-2xl font-bold text-[#062818] mt-1 tabular-nums">
            {state.applications.length}
          </p>
          <p className="text-[11px] text-[#01923F] font-medium">
            {submittedApps} pending review
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#dce6df] p-4">
          <p className="text-xs font-semibold text-slate-500">Inquiries</p>
          <p className="font-display text-2xl font-bold text-[#062818] mt-1 tabular-nums">
            {state.inquiries.length}
          </p>
          <p className="text-[11px] text-rose-700 font-medium">
            {unresolvedInquiries} unresolved
          </p>
        </div>
      </div>

      {/* RBAC Tab Navigation */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Admin sections"
      >
        {allowedTabs.map((tab) => {
          const Icon = TAB_META[tab].icon;
          const active = effectiveTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab)}
              data-testid={`admin-tab-${tab}`}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                active
                  ? "bg-[#01923F] text-white border-[#01923F]"
                  : "bg-white text-slate-700 border-[#dce6df] hover:border-[#01923F]/50"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{TAB_META[tab].label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: PROJECTS & METRICS */}
      {effectiveTab === "projects" && (
        <div className="space-y-6">
          {/* Quick Create Project */}
          <form
            onSubmit={handleCreateProject}
            className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#062818] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#01923F]" />
              Add New Project
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <input
                type="text"
                placeholder="Project Title"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                className="lg:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Donor Name"
                value={projDonor}
                onChange={(e) => setProjDonor(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={projProgramId}
                onChange={(e) => setProjProgramId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                aria-label="Project program"
              >
                {state.programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <select
                value={projDistrict}
                onChange={(e) => setProjDistrict(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                aria-label="Target district"
              >
                {["Kailali", "Kanchanpur", "Doti", "Dadeldhura", "Bardiya"].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={projStatus}
                onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                aria-label="Initial status"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS_META[s].label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#5f6b7a]">
                <label htmlFor="new-proj-budget" className="font-semibold">
                  Budget (NPR):
                </label>
                <input
                  id="new-proj-budget"
                  type="number"
                  min={0}
                  value={projBudget}
                  onChange={(e) => setProjBudget(e.target.value)}
                  className="w-36 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Project
              </button>
            </div>
          </form>

          {/* Project List */}
          <div className="space-y-4">
            {state.projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-2xl border border-[#dce6df] p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          PROJECT_STATUS_META[project.status].badgeClass
                        }`}
                      >
                        {PROJECT_STATUS_META[project.status].label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {project.targetDistrict} · {formatNPR(project.budgetNPR)} ·{" "}
                        {project.donorName}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#062818]">
                      {project.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${project.title}`}
                      value={project.status}
                      data-testid={`status-select-${project.id}`}
                      onChange={(e) => {
                        const next = e.target.value as ProjectStatus;
                        toggleProjectStatus(project.id, next);
                        pushToast({
                          title: "Project status updated",
                          description: `${project.title} → ${PROJECT_STATUS_META[next].label}`,
                          variant: "success",
                        });
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {PROJECT_STATUS_META[s].label}
                        </option>
                      ))}
                    </select>

                    {canDeleteProgramsAndProjects ? (
                      <button
                        type="button"
                        onClick={() => {
                          deleteProject(project.id);
                          pushToast({ title: "Project deleted", variant: "warning" });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 px-2.5 py-1.5 text-xs font-medium"
                        title="Only SUPER_ADMIN can delete projects"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Delete locked
                      </span>
                    )}
                  </div>
                </div>

                {/* Metrics Editor */}
                <div className="rounded-xl bg-[#f3fbf6] border border-[#cfe9d8] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#01923F]">
                      <Target className="w-3.5 h-3.5" />
                      Impact Metrics ({project.metrics.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setMetricProjectId(
                          metricProjectId === project.id ? null : project.id
                        )
                      }
                      className="text-xs font-semibold text-[#01923F] hover:underline cursor-pointer"
                    >
                      {metricProjectId === project.id ? "Cancel" : "+ Add Metric"}
                    </button>
                  </div>

                  {project.metrics.map((metric) => {
                    const pct = getMetricPercent(
                      metric.achievedValue,
                      metric.targetValue
                    );
                    return (
                      <div
                        key={metric.id}
                        className="bg-white rounded-lg border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {metric.metricTitle}{" "}
                            <span className="text-xs font-bold text-[#01923F]">
                              ({pct}%)
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            Target: {metric.targetValue.toLocaleString()} {metric.unit}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label className="text-xs text-slate-500" htmlFor={`met-${metric.id}`}>
                            Achieved:
                          </label>
                          <input
                            id={`met-${metric.id}`}
                            type="number"
                            min={0}
                            value={metric.achievedValue}
                            onChange={(e) =>
                              updateMetric(project.id, metric.id, {
                                achievedValue: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-24 rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-[#062818]"
                          />
                          {canDeleteProgramsAndProjects && (
                            <button
                              type="button"
                              onClick={() => deleteMetric(project.id, metric.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              aria-label={`Delete ${metric.metricTitle}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {metricProjectId === project.id && (
                    <form
                      onSubmit={(e) => handleAddMetric(e, project.id)}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#cfe9d8]"
                    >
                      <input
                        type="text"
                        placeholder="Metric title"
                        value={metricTitle}
                        onChange={(e) => setMetricTitle(e.target.value)}
                        className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Achieved"
                        value={metricAchieved}
                        onChange={(e) => setMetricAchieved(e.target.value)}
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Target"
                        value={metricTarget}
                        onChange={(e) => setMetricTarget(e.target.value)}
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Unit"
                        value={metricUnit}
                        onChange={(e) => setMetricUnit(e.target.value)}
                        className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-1 rounded-lg bg-[#01923F] text-white text-xs font-semibold py-1.5 px-2 cursor-pointer"
                      >
                        Save
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PROGRAMS */}
      {effectiveTab === "programs" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateProgram}
            className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#062818]">
              Add Thematic Program
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="Program Title"
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Short summary..."
                value={progSummary}
                onChange={(e) => setProgSummary(e.target.value)}
                className="sm:col-span-6 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-lg bg-[#01923F] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                Add Program
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.programs.map((program) => (
              <div
                key={program.id}
                className="bg-white rounded-2xl border border-[#dce6df] p-5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#062818]">
                    {program.title}
                  </h3>
                  <p className="text-sm text-[#5f6b7a] mt-1">{program.summary}</p>
                  <p className="text-xs text-slate-400 mt-2">
                    Order #{program.displayOrder} · Slug: <code>{program.slug}</code>
                  </p>
                </div>
                {canDeleteProgramsAndProjects ? (
                  <button
                    type="button"
                    onClick={() => {
                      deleteProgram(program.id);
                      pushToast({ title: "Program removed", variant: "warning" });
                    }}
                    className="p-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 shrink-0 cursor-pointer"
                    aria-label={`Delete ${program.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <span
                    className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 shrink-0"
                    title="Delete locked for PROGRAM_EDITOR"
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PUBLICATIONS */}
      {effectiveTab === "publications" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreatePublication}
            className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#062818]">
              Publish New Document
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="Document title"
                value={pubTitle}
                onChange={(e) => setPubTitle(e.target.value)}
                className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={pubCategory}
                onChange={(e) => setPubCategory(e.target.value as PublicationCategory)}
                className="sm:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {PUB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {PUBLICATION_CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="FY (e.g. 2082/83)"
                value={pubFy}
                onChange={(e) => setPubFy(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Brief summary..."
                value={pubDesc}
                onChange={(e) => setPubDesc(e.target.value)}
                className="sm:col-span-9 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-3 rounded-lg bg-[#01923F] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                Publish Report
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {state.publications.map((pub) => (
              <div
                key={pub.id}
                className="bg-white rounded-xl border border-[#dce6df] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        PUBLICATION_CATEGORY_META[pub.category].badgeClass
                      }`}
                    >
                      {PUBLICATION_CATEGORY_META[pub.category].label}
                    </span>
                    <span className="text-xs text-slate-500">
                      FY {pub.fiscalYear} · {formatFileSize(pub.fileSizeBytes)} ·{" "}
                      <strong>{pub.downloadCount}</strong> downloads
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-[#062818]">{pub.title}</p>
                </div>
                {currentRole === "SUPER_ADMIN" && (
                  <button
                    type="button"
                    onClick={() => deletePublication(pub.id)}
                    className="self-start sm:self-auto inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: APPLICATIONS */}
      {effectiveTab === "applications" && (
        <div className="space-y-4">
          {state.applications.length === 0 ? (
            <p className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No candidate applications submitted yet.
            </p>
          ) : (
            state.applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-3"
                data-testid={`admin-app-${app.id}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          APPLICATION_STATUS_META[app.status].badgeClass
                        }`}
                      >
                        {APPLICATION_STATUS_META[app.status].label}
                      </span>
                      <span className="text-xs text-slate-500">
                        Submitted {formatDate(app.submittedAt)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#062818]">
                      {app.fullName}
                    </h3>
                    <p className="text-xs font-semibold text-[#01923F]">
                      Role: {vacancyTitleById.get(app.vacancyId) || app.vacancyId}
                    </p>
                    <p className="text-xs text-[#5f6b7a] mt-1 break-all">
                      {app.email} · {app.phone} · CV: {app.resumeFileName || "resume.pdf"}
                    </p>
                  </div>

                  <select
                    value={app.status}
                    aria-label={`Application status for ${app.fullName}`}
                    onChange={(e) => {
                      const next = e.target.value as ApplicationStatus;
                      updateApplicationStatus(app.id, next);
                      pushToast({
                        title: "Application updated",
                        description: `${app.fullName} → ${APPLICATION_STATUS_META[next].label}`,
                        variant: "success",
                      });
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shrink-0"
                  >
                    {APP_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {APPLICATION_STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-[#5f6b7a] bg-slate-50 rounded-xl p-3 border border-slate-100 leading-relaxed">
                  {app.coverLetter}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: CONTACT INQUIRIES */}
      {effectiveTab === "inquiries" && (
        <div className="space-y-4">
          {state.inquiries.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-3"
              data-testid={`admin-inquiry-${inq.id}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        inq.isResolved
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {inq.isResolved ? "Resolved" : "Open Inquiry"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(inq.createdAt)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#062818]">
                    {inq.subject}
                  </h3>
                  <p className="text-xs text-[#5f6b7a] break-all">
                    From <strong>{inq.fullName}</strong> ({inq.email}
                    {inq.phone ? ` · ${inq.phone}` : ""})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleInquiryResolved(inq.id);
                    pushToast({
                      title: inq.isResolved ? "Inquiry reopened" : "Inquiry marked resolved",
                      variant: "success",
                    });
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border shrink-0 cursor-pointer ${
                    inq.isResolved
                      ? "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                      : "bg-[#01923F] text-white border-[#01923F] hover:bg-[#017031]"
                  }`}
                >
                  {inq.isResolved ? "Reopen" : "Mark Resolved"}
                </button>
              </div>
              <p className="text-sm text-[#5f6b7a] bg-slate-50 rounded-xl p-3 border border-slate-100 leading-relaxed">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TAB: VACANCIES */}
      {effectiveTab === "vacancies" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateVacancy}
            className="bg-white rounded-2xl border border-[#dce6df] p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#062818]">
              Post New Vacancy
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="Job Title"
                value={vacTitle}
                onChange={(e) => setVacTitle(e.target.value)}
                className="sm:col-span-5 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="District / Location"
                value={vacLocation}
                onChange={(e) => setVacLocation(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={vacDeadline}
                onChange={(e) => setVacDeadline(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 rounded-lg bg-[#01923F] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
              >
                Post Role
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {state.vacancies.map((vac) => (
              <div
                key={vac.id}
                className="bg-white rounded-xl border border-[#dce6df] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#062818]">{vac.title}</p>
                  <p className="text-xs text-slate-500">
                    {vac.location} · {vac.type} · Deadline {formatDate(vac.deadline)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleVacancyActive(vac.id)}
                  className={`self-start sm:self-auto rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                    vac.isActive
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-slate-100 text-[#5f6b7a] border-slate-300"
                  }`}
                >
                  {vac.isActive ? "Active · Click to Close" : "Closed · Reopen"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: USERS & RBAC */}
      {effectiveTab === "users" && (
        <div className="bg-white rounded-2xl border border-[#dce6df] overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="font-display text-lg font-bold text-[#062818]">
              Authorized CMS Users
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Visible exclusively to <code>SUPER_ADMIN</code> accounts. Matches{" "}
              <code>POST /api/v1/auth/users</code> role matrix.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[540px]">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3 font-semibold text-[#062818]">
                      {u.fullName}
                    </td>
                    <td className="px-5 py-3 text-[#5f6b7a]">{u.email}</td>
                    <td className="px-5 py-3 text-[#5f6b7a]">{u.department}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          ROLE_META[u.role].badgeClass
                        }`}
                      >
                        {ROLE_META[u.role].label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {formatDate(u.lastActiveAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
