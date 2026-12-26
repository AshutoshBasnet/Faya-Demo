"use client";

import React from "react";
import { ArrowRight, Banknote, Building2, MapPin } from "lucide-react";
import type { Program, Project } from "@/types/schema";
import {
  PROJECT_STATUS_META,
  formatNPR,
  getMetricPercent,
} from "@/lib/format";

interface ProjectCardProps {
  project: Project;
  program?: Program;
  onSelect: (project: Project) => void;
}

export function ProjectCard({ project, program, onSelect }: ProjectCardProps) {
  const statusMeta = PROJECT_STATUS_META[project.status];
  const topMetric = project.metrics[0];
  const topPercent = topMetric
    ? getMetricPercent(topMetric.achievedValue, topMetric.targetValue)
    : 0;

  return (
    <article className="group bg-white rounded-xl border border-[#dce6df] overflow-hidden flex flex-col hover:border-[#01923F]/50 hover:shadow-lg transition-all duration-200">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={project.coverImageUrl}
          alt={project.title}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#062818]/70 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold bg-white/95 backdrop-blur-sm ${statusMeta.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
        </div>
        {program && (
          <span className="absolute bottom-3 left-3 right-3 text-[11px] font-medium text-white/95 truncate drop-shadow">
            {program.title}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-xl font-bold text-[#062818] leading-snug line-clamp-2 group-hover:text-[#01923F] transition-colors">
          {project.title}
        </h3>
        <p className="text-sm text-[#5f6b7a] mt-2 line-clamp-2 leading-relaxed">
          {project.summary}
        </p>

        <dl className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 gap-2 text-xs text-[#5f6b7a]">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-3.5 h-3.5 text-[#01923F] shrink-0" />
            <dt className="sr-only">Donor</dt>
            <dd className="truncate font-medium text-[#062818]">
              {project.donorName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#01923F] shrink-0" />
              <dt className="sr-only">District</dt>
              <dd className="truncate">{project.targetDistrict}</dd>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 font-bold text-[#01923F]">
              <Banknote className="w-3.5 h-3.5 text-[#01923F] shrink-0" />
              <dt className="sr-only">Budget</dt>
              <dd>{formatNPR(project.budgetNPR)}</dd>
            </div>
          </div>
        </dl>

        {topMetric && (
          <div className="mt-4 rounded-lg bg-[#eaf7ef]/70 border border-[#cfe9d8] p-3">
            <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-medium text-[#062818] truncate">
                {topMetric.metricTitle}
              </span>
              <span className="font-bold text-[#01923F] shrink-0">
                {topPercent}%
              </span>
            </div>
            <div
              className="h-2 w-full rounded-full bg-white overflow-hidden border border-[#cfe9d8]"
              role="progressbar"
              aria-valuenow={topPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={topMetric.metricTitle}
            >
              <div
                className="h-full rounded-full transition-all duration-500 bg-[#01923F]"
                style={{ width: `${topPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-[#5f6b7a] mt-1.5">
              {topMetric.achievedValue.toLocaleString()} /{" "}
              {topMetric.targetValue.toLocaleString()} {topMetric.unit}
            </p>
          </div>
        )}

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center justify-center gap-1.5 w-full rounded-lg border border-[#01923F] bg-white hover:bg-[#01923F] hover:text-white text-[#01923F] text-sm font-semibold py-2.5 px-4 transition-colors cursor-pointer"
          >
            <span>View Project &amp; Metrics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
