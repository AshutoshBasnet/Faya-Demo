"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  FileSearch,
  FileText,
  HardDrive,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import {
  PUBLICATION_CATEGORY_META,
  formatDate,
  formatFileSize,
} from "@/lib/format";
import { triggerDemoPdfDownload } from "@/lib/pdf";
import type { Publication, PublicationCategory } from "@/types/schema";

const CATEGORIES: PublicationCategory[] = [
  "ANNUAL_REPORT",
  "FINANCIAL_AUDIT",
  "SOCIAL_AUDIT",
  "CASE_STUDY",
  "POLICY_BRIEF",
  "NEWSLETTER",
];

export default function PublicationsPage() {
  const { state, incrementDownload, pushToast } = useFayaStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | PublicationCategory>("ALL");
  const [fiscalYearFilter, setFiscalYearFilter] = useState<string>("ALL");

  const fiscalYears = useMemo(
    () =>
      Array.from(new Set(state.publications.map((p) => p.fiscalYear))).sort(
        (a, b) => b.localeCompare(a)
      ),
    [state.publications]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.publications]
      .filter((pub) => {
        if (categoryFilter !== "ALL" && pub.category !== categoryFilter) return false;
        if (fiscalYearFilter !== "ALL" && pub.fiscalYear !== fiscalYearFilter)
          return false;
        if (q) {
          const hay = `${pub.title} ${pub.description} ${pub.fiscalYear} ${PUBLICATION_CATEGORY_META[pub.category].label}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
  }, [state.publications, searchQuery, categoryFilter, fiscalYearFilter]);

  const totalDownloads = useMemo(
    () => state.publications.reduce((sum, p) => sum + p.downloadCount, 0),
    [state.publications]
  );

  const handleDownload = (pub: Publication) => {
    const updated = incrementDownload(pub.id);
    const snapshot = updated ?? { ...pub, downloadCount: pub.downloadCount + 1 };
    triggerDemoPdfDownload(snapshot);
    pushToast({
      title: "Download started",
      description: `${pub.title} (${snapshot.downloadCount} total downloads)`,
      variant: "success",
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("ALL");
    setFiscalYearFilter("ALL");
  };

  const hasFilters =
    searchQuery.trim().length > 0 ||
    categoryFilter !== "ALL" ||
    fiscalYearFilter !== "ALL";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf7ef] text-[#01923F] px-3 py-1 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            Transparency Portal · Public Disclosure
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#062818]">
            Publications &amp; Audit Reports
          </h1>
          <p className="text-sm sm:text-base text-[#5f6b7a] mt-2 leading-relaxed">
            Search annual progress reports, external financial audits, social audit
            syntheses, policy briefs, and field newsletters by Nepali fiscal year.
            Every download generates a valid PDF preview and increments the live
            counter.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-white border border-[#dce6df] px-5 py-3.5 self-start lg:self-auto shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
              Documents
            </p>
            <p className="font-display text-2xl font-bold text-[#062818] tabular-nums">
              {state.publications.length}
            </p>
          </div>
          <div className="h-9 w-px bg-slate-200" />
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
              Total Downloads
            </p>
            <p
              className="font-display text-2xl font-bold text-[#01923F] tabular-nums"
              data-testid="total-downloads-count"
            >
              {totalDownloads.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#dce6df] p-4 sm:p-5 shadow-xs mb-8 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, description, or fiscal year..."
              aria-label="Search publications"
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#062818] placeholder:text-slate-400 focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as "ALL" | PublicationCategory)
              }
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {PUBLICATION_CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={fiscalYearFilter}
              onChange={(e) => setFiscalYearFilter(e.target.value)}
              aria-label="Filter by fiscal year"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
            >
              <option value="ALL">All Fiscal Years</option>
              {fiscalYears.map((fy) => (
                <option key={fy} value={fy}>
                  FY {fy}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#5f6b7a]">
          <p>
            Showing <strong className="text-[#062818]">{filtered.length}</strong> of{" "}
            {state.publications.length} publications
          </p>
          {hasFilters && (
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

      {/* Publication Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <FileSearch className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#062818]">
            No documents match your filter
          </h2>
          <p className="text-sm text-[#5f6b7a] mt-1">
            Try clearing your search or selecting a different fiscal year or
            category.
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
        <div className="space-y-4">
          {filtered.map((pub) => {
            const meta = PUBLICATION_CATEGORY_META[pub.category];
            return (
              <article
                key={pub.id}
                className="bg-white rounded-2xl border border-[#dce6df] p-5 sm:p-6 hover:border-[#01923F]/50 hover:shadow-sm transition-all flex flex-col lg:flex-row lg:items-center gap-5"
              >
                <div className="hidden sm:flex w-12 h-14 rounded-xl bg-[#eaf7ef] border border-[#cfe9d8] text-[#01923F] items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 text-slate-700 px-2.5 py-0.5 text-[11px] font-semibold">
                      FY {pub.fiscalYear}
                    </span>
                  </div>

                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#062818] leading-snug">
                    {pub.title}
                  </h2>
                  <p className="text-sm text-[#5f6b7a] mt-1.5 leading-relaxed">
                    {pub.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Published {formatDate(pub.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                      {formatFileSize(pub.fileSizeBytes)} · PDF
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 font-semibold text-[#01923F]"
                      data-testid={`download-count-${pub.id}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      {pub.downloadCount} downloads
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleDownload(pub)}
                    data-testid={`download-btn-${pub.id}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#01923F] hover:bg-[#017031] text-white font-semibold text-sm px-5 py-2.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
