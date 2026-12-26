"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FilterX, RotateCcw, Search } from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import type { Project, ProjectStatus } from "@/types/schema";

const STATUS_TABS: Array<{ value: "ALL" | ProjectStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "PLANNING", label: "Planning" },
  { value: "ON_HOLD", label: "On Hold" },
];

function ProgramsContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");
  const initialProgram = searchParams.get("program") || "ALL";
  const initialDistrict = searchParams.get("district") || "ALL";

  const { state } = useFayaStore();

  const [statusFilter, setStatusFilter] = useState<"ALL" | ProjectStatus>(
    initialStatus === "ACTIVE" ||
      initialStatus === "COMPLETED" ||
      initialStatus === "PLANNING" ||
      initialStatus === "ON_HOLD"
      ? initialStatus
      : "ALL"
  );
  const [programFilter, setProgramFilter] = useState<string>(initialProgram);
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrict);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const programsById = useMemo(
    () => new Map(state.programs.map((p) => [p.id, p])),
    [state.programs]
  );

  const districts = useMemo(
    () =>
      Array.from(new Set(state.projects.map((p) => p.targetDistrict))).sort(),
    [state.projects]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<"ALL" | ProjectStatus, number> = {
      ALL: state.projects.length,
      ACTIVE: 0,
      COMPLETED: 0,
      PLANNING: 0,
      ON_HOLD: 0,
    };
    for (const proj of state.projects) {
      counts[proj.status] += 1;
    }
    return counts;
  }, [state.projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.projects.filter((project) => {
      if (statusFilter !== "ALL" && project.status !== statusFilter) return false;
      if (programFilter !== "ALL" && project.programId !== programFilter) return false;
      if (districtFilter !== "ALL" && project.targetDistrict !== districtFilter)
        return false;
      if (q) {
        const hay = `${project.title} ${project.donorName} ${project.summary} ${project.targetDistrict}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.projects, statusFilter, programFilter, districtFilter, searchQuery]);

  const resetFilters = () => {
    setStatusFilter("ALL");
    setProgramFilter("ALL");
    setDistrictFilter("ALL");
    setSearchQuery("");
  };

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    programFilter !== "ALL" ||
    districtFilter !== "ALL" ||
    searchQuery.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#01923F] mb-1.5">
          Portfolio Explorer
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#062818]">
          Programs &amp; Field Projects
        </h1>
        <p className="text-sm sm:text-base text-[#5f6b7a] mt-2 leading-relaxed">
          Filter active, completed, planned, and on-hold initiatives across Nepal.
          Select any project card to inspect timelines, donor allocations, and
          tracked impact metrics.
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl border border-[#dce6df] p-4 sm:p-5 shadow-xs space-y-4 mb-8">
        {/* Status Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter projects by status"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#01923F] text-white border-[#01923F]"
                    : "bg-[#f4faf6] text-slate-700 border-[#cfe9d8] hover:border-[#01923F]/50 hover:bg-[#eaf7ef]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-500 border border-slate-200"
                  }`}
                >
                  {statusCounts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, donor, or summary..."
              aria-label="Search projects"
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#062818] placeholder:text-slate-400 focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              aria-label="Filter by thematic program"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            >
              <option value="ALL">All Thematic Programs</option>
              {state.programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              aria-label="Filter by district"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            >
              <option value="ALL">All Districts</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result count bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs sm:text-sm text-[#5f6b7a]">
          <p>
            Showing <strong className="text-[#062818]">{filteredProjects.length}</strong>{" "}
            of {state.projects.length} projects
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-[#01923F] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <FilterX className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#062818]">
            No matching projects found
          </h2>
          <p className="text-sm text-[#5f6b7a] mt-1 max-w-md mx-auto">
            Try switching the status tab, clearing the search term, or broadening
            your district and program filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-4 py-2.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              program={programsById.get(project.programId)}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      )}

      <ProjectDetailModal
        project={selectedProject}
        program={
          selectedProject
            ? programsById.get(selectedProject.programId)
            : undefined
        }
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm text-slate-500">
          Loading programs &amp; projects...
        </div>
      }
    >
      <ProgramsContent />
    </Suspense>
  );
}
