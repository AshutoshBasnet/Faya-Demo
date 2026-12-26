"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileUp,
  MapPin,
  Send,
  X,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import { formatDate, formatFileSize, getDaysRemaining } from "@/lib/format";
import type { Vacancy } from "@/types/schema";

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  resume?: string;
  coverLetter?: string;
}

export default function CareersPage() {
  const { state, submitApplication, pushToast } = useFayaStore();

  const activeVacancies = useMemo(
    () => state.vacancies.filter((v) => v.isActive),
    [state.vacancies]
  );

  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedVacancy) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedVacancy(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [selectedVacancy]);

  const openVacancy = (vacancy: Vacancy) => {
    setSelectedVacancy(vacancy);
    setSubmittedRef(null);
    setErrors({});
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setResumeFile(null);
      return;
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setResumeFile(null);
      setErrors((prev) => ({ ...prev, resume: "Only PDF files (.pdf) are accepted." }));
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setResumeFile(null);
      setErrors((prev) => ({
        ...prev,
        resume: "Resume file size must be 5 MB or smaller.",
      }));
      return;
    }
    setResumeFile(file);
    setErrors((prev) => ({ ...prev, resume: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (phone.trim().replace(/\D/g, "").length < 7) {
      next.phone = "Please enter a valid contact phone number.";
    }
    if (!resumeFile) {
      next.resume = "Please attach your CV/Resume in PDF format.";
    }
    if (coverLetter.trim().length < 20) {
      next.coverLetter = "Cover letter must be at least 20 characters long.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVacancy) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const saved = submitApplication({
      vacancyId: selectedVacancy.id,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      resumeUrl: `/demo/resumes/${encodeURIComponent(resumeFile?.name || "resume.pdf")}`,
      resumeFileName: resumeFile?.name || "resume.pdf",
      coverLetter: coverLetter.trim(),
    });

    setSubmittedRef(saved.id);
    setFullName("");
    setEmail("");
    setPhone("");
    setResumeFile(null);
    setCoverLetter("");
    pushToast({
      title: "Application submitted",
      description: `Saved under status SUBMITTED for ${selectedVacancy.title}. View it in Admin CMS.`,
      variant: "success",
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#01923F] mb-1.5">
          Join Our Team
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#062818]">
          Careers &amp; Open Vacancies
        </h1>
        <p className="text-sm sm:text-base text-[#5f6b7a] mt-2 leading-relaxed">
          FAYA Nepal is an equal opportunity employer committed to gender equality
          and social inclusion (GESI). Qualified women, Dalit, Janajati, Tharu, and
          differently abled candidates are strongly encouraged to apply.
        </p>
      </div>

      {/* Vacancy Cards */}
      {activeVacancies.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#062818]">
            No open vacancies at the moment
          </h2>
          <p className="text-sm text-[#5f6b7a] mt-1">
            Please check back soon or reach out via our Contact page for fellowship
            inquiries.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeVacancies.map((vacancy) => {
            const daysLeft = getDaysRemaining(vacancy.deadline);
            const urgent = daysLeft <= 10 && daysLeft >= 0;
            const expired = daysLeft < 0;

            return (
              <article
                key={vacancy.id}
                className="bg-white rounded-2xl border border-[#dce6df] p-6 hover:border-[#01923F]/50 hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-full bg-[#eaf7ef] text-[#01923F] px-3 py-0.5 text-xs font-semibold">
                    {vacancy.type}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      expired
                        ? "bg-slate-100 text-[#5f6b7a] border-slate-300"
                        : urgent
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    <CalendarClock className="w-3.5 h-3.5" />
                    {expired
                      ? "Closed"
                      : daysLeft === 0
                      ? "Closes today"
                      : `${daysLeft} days left`}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-[#062818] leading-snug">
                  {vacancy.title}
                </h2>
                <p className="text-sm text-[#5f6b7a] mt-2 line-clamp-3 leading-relaxed flex-1">
                  {vacancy.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-[#5f6b7a]">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#01923F] shrink-0" />
                    <span>
                      <strong className="text-slate-800">{vacancy.location}</strong> —{" "}
                      {vacancy.dutyStation}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-[#01923F] shrink-0" />
                    <span>Application Deadline: {formatDate(vacancy.deadline)}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openVacancy(vacancy)}
                  className="mt-5 inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold py-2.5 px-4 transition-colors cursor-pointer"
                >
                  View Details &amp; Apply
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail + Application Modal */}
      {selectedVacancy && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vacancy-modal-title"
          onClick={() => setSelectedVacancy(null)}
        >
          <div
            className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:rounded-2xl rounded-t-2xl overflow-hidden flex flex-col shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-[#eaf7ef] shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#01923F]">
                  {selectedVacancy.type} · {selectedVacancy.location}
                </p>
                <h2
                  id="vacancy-modal-title"
                  className="font-display text-xl font-bold text-[#062818] leading-snug"
                >
                  {selectedVacancy.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVacancy(null)}
                className="w-8 h-8 rounded-full hover:bg-white text-[#5f6b7a] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Close vacancy modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <p>
                  <strong>Duty Station:</strong> {selectedVacancy.dutyStation}
                </p>
                <p>
                  <strong>Deadline:</strong> {formatDate(selectedVacancy.deadline)} (
                  {Math.max(0, getDaysRemaining(selectedVacancy.deadline))} days remaining)
                </p>
                <div>
                  <h3 className="font-semibold text-[#062818] mb-1">
                    Role Description
                  </h3>
                  <p className="text-[#5f6b7a]">{selectedVacancy.description}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-[#062818] mb-1">
                    Key Requirements
                  </h3>
                  <p className="text-[#5f6b7a] whitespace-pre-line">
                    {selectedVacancy.requirements}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                {submittedRef ? (
                  <div
                    className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-2"
                    data-testid="application-success"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h3 className="font-display text-lg font-bold text-emerald-950">
                      Application Received!
                    </h3>
                    <p className="text-sm text-emerald-900/80">
                      Your application has been saved locally with status{" "}
                      <strong>SUBMITTED</strong> (Ref:{" "}
                      <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded">
                        {submittedRef}
                      </code>
                      ). Open the <strong>Admin CMS</strong> under{" "}
                      <em>HR / Applications</em> to review and update its status.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedVacancy(null)}
                      className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#01923F] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <h3 className="font-display text-lg font-bold text-[#062818]">
                      Submit Your Application
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="app-fullName"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Full Name *
                        </label>
                        <input
                          id="app-fullName"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g., Sita Chaudhary"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                        />
                        {errors.fullName && (
                          <p className="text-xs text-rose-600 mt-1">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="app-phone"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="app-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+977-98XXXXXXXX"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                        />
                        {errors.phone && (
                          <p className="text-xs text-rose-600 mt-1">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="app-email"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Email Address *
                      </label>
                      <input
                        id="app-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.org"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="app-resume"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Resume / CV (PDF only, max 5 MB) *
                      </label>
                      <label
                        htmlFor="app-resume"
                        className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-[#eaf7ef]/60 hover:border-[#01923F]/50 px-4 py-3 cursor-pointer transition-colors"
                      >
                        <FileUp className="w-5 h-5 text-[#01923F] shrink-0" />
                        <span className="text-sm text-slate-700 truncate">
                          {resumeFile
                            ? `${resumeFile.name} (${formatFileSize(resumeFile.size)})`
                            : "Choose a .pdf file from your device..."}
                        </span>
                        <input
                          id="app-resume"
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      {errors.resume && (
                        <p className="text-xs text-rose-600 mt-1">{errors.resume}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="app-coverLetter"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Cover Letter *
                      </label>
                      <textarea
                        id="app-coverLetter"
                        rows={4}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Briefly highlight your relevant experience and motivation for joining FAYA Nepal..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none resize-y"
                      />
                      {errors.coverLetter && (
                        <p className="text-xs text-rose-600 mt-1">
                          {errors.coverLetter}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setSelectedVacancy(null)}
                        className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#01923F] hover:bg-[#017031] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        Submit Application
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
