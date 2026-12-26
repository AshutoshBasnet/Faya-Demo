"use client";

import React, { useEffect } from "react";
import {
  Banknote,
  Building2,
  Calendar,
  MapPin,
  Target,
  X,
} from "lucide-react";
import type { Program, Project } from "@/types/schema";
import {
  PROJECT_STATUS_META,
  formatDate,
  formatNPRFull,
  getMetricPercent,
} from "@/lib/format";

interface ProjectDetailModalProps {
  project: Project | null;
  program?: Program;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  program,
  onClose,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project) return null;

  const statusMeta = PROJECT_STATUS_META[project.status];
  const avgCompletion =
    project.metrics.length > 0
      ? Math.round(
          project.metrics.reduce(
            (sum, m) => sum + getMetricPercent(m.achievedValue, m.targetValue),
            0
          ) / project.metrics.length
        )
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#062818]/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:rounded-2xl rounded-t-2xl overflow-hidden flex flex-col shadow-2xl border border-[#dce6df]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 sm:h-56 w-full shrink-0 bg-slate-100">
          <img
            src={project.coverImageUrl}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#062818]/85 via-[#062818]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#062818] flex items-center justify-center shadow cursor-pointer"
            aria-label="Close project details"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold bg-white/95 ${statusMeta.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta.label}
              </span>
              {program && (
                <span className="inline-flex items-center rounded-full bg-[#01923F]/85 text-white text-[11px] font-medium px-2.5 py-0.5">
                  {program.title}
                </span>
              )}
            </div>
            <h2
              id="project-detail-title"
              className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
            >
              {project.title}
            </h2>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 rounded-xl bg-[#eaf7ef] border border-[#cfe9d8] p-3">
              <Building2 className="w-4 h-4 text-[#01923F] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#5f6b7a] font-semibold">
                  Funding Partner
                </p>
                <p className="text-sm font-semibold text-[#062818] break-words">
                  {project.donorName}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#eaf7ef] border border-[#cfe9d8] p-3">
              <Banknote className="w-4 h-4 text-[#01923F] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#5f6b7a] font-semibold">
                  Total Budget
                </p>
                <p className="text-sm font-semibold text-[#062818]">
                  {formatNPRFull(project.budgetNPR)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-[#dce6df] p-3">
              <MapPin className="w-4 h-4 text-[#01923F] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#5f6b7a] font-semibold">
                  Target District
                </p>
                <p className="text-sm font-semibold text-[#062818]">
                  {project.targetDistrict}, Nepal
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-[#dce6df] p-3">
              <Calendar className="w-4 h-4 text-[#01923F] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#5f6b7a] font-semibold">
                  Implementation Period
                </p>
                <p className="text-sm font-semibold text-[#062818]">
                  {formatDate(project.startDate)} – {formatDate(project.endDate)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#062818] mb-2">
              Project Overview
            </h3>
            <p className="text-sm text-[#5f6b7a] leading-relaxed">
              {project.description}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="inline-flex items-center gap-2 text-sm font-bold text-[#062818]">
                <Target className="w-4 h-4 text-[#01923F]" />
                Impact Metrics ({project.metrics.length})
              </h3>
              {project.metrics.length > 0 && (
                <span className="text-xs font-bold text-[#01923F] bg-[#eaf7ef] px-2.5 py-0.5 rounded-full">
                  {avgCompletion}% avg. progress
                </span>
              )}
            </div>

            {project.metrics.length === 0 ? (
              <p className="text-sm text-[#5f6b7a] rounded-xl border border-dashed border-slate-300 p-4 text-center">
                No impact metrics recorded yet. You can add metrics inside the Admin CMS.
              </p>
            ) : (
              <div className="space-y-3">
                {project.metrics.map((metric) => {
                  const percent = getMetricPercent(
                    metric.achievedValue,
                    metric.targetValue
                  );
                  return (
                    <div
                      key={metric.id}
                      className="rounded-xl border border-[#dce6df] bg-white p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <span className="text-sm font-medium text-[#062818]">
                          {metric.metricTitle}
                        </span>
                        <span className="text-sm font-bold text-[#01923F] shrink-0">
                          {percent}%
                        </span>
                      </div>
                      <div
                        className="h-2.5 w-full rounded-full bg-[#eaf7ef] overflow-hidden"
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={metric.metricTitle}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-[#01923F]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-[#5f6b7a]">
                        <span>
                          Achieved:{" "}
                          <strong className="text-[#062818]">
                            {metric.achievedValue.toLocaleString()}
                          </strong>{" "}
                          {metric.unit}
                        </span>
                        <span>
                          Target: {metric.targetValue.toLocaleString()} {metric.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#dce6df] bg-[#f3fbf6] px-4 sm:px-6 py-3 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-5 py-2 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
