"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  FileText,
  FolderKanban,
  Handshake,
  Lightbulb,
  MapPinned,
  Megaphone,
  Scale,
  ShieldCheck,
  Target,
  Users,
  HeartHandshake,
  Building2,
  TrendingUp,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import { formatDate } from "@/lib/format";
import { ProgramIcon } from "@/components/ProgramIcon";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { NepalWorkingAreaMap } from "@/components/NepalWorkingAreaMap";
import type { Project } from "@/types/schema";

const HERO_SLIDES = [
  {
    eyebrow: "Forum for Awareness & Youth Activity",
    title: "Empowering Communities, Building Self-Reliance",
    description:
      "Partnering with local governments, youth networks, and rural families across Sudurpashchim Province for inclusive, transparent, and resilient development.",
    image: "/images/hero-community.jpg",
    alt: "FAYA Nepal community mobilization session in Sudurpashchim",
    primaryCta: { label: "Explore Programs", href: "/programs" },
    secondaryCta: { label: "Who We Are", href: "/#who-we-are" },
  },
  {
    eyebrow: "Transparency & Civic Accountability",
    title: "Annual Social Audit & Open Public Disclosure",
    description:
      "Access externally audited financial statements, social audit syntheses, and Right to Information (RTI) reports across Nepali fiscal years.",
    image: "/images/social-audit-board.jpg",
    alt: "FAYA Nepal public transparency information board in the field",
    primaryCta: { label: "Publications Hub", href: "/publications" },
    secondaryCta: { label: "Contact Office", href: "/contact" },
  },
  {
    eyebrow: "Disaster Risk Reduction & Climate Resilience",
    title: "Protecting Riverbank Communities Through Bio-Engineering",
    description:
      "Blending ecological bamboo spurs, vetiver embankments, and real-time flood early warning sirens across Kailali and Bardiya.",
    image: "/images/bio-engineering.jpg",
    alt: "Riverbank bio-engineering flood protection work",
    primaryCta: { label: "Ongoing Projects", href: "/programs?status=ACTIVE" },
    secondaryCta: { label: "Working Areas", href: "/#where-we-work" },
  },
  {
    eyebrow: "Education & Youth Empowerment",
    title: "Strengthening Schools, Child Clubs & Youth Leadership",
    description:
      "Supporting inclusive pedagogy, girl-friendly WASH blocks, retention scholarships, and peer-led civic advocacy across 5 districts.",
    image: "/images/youth-education.jpg",
    alt: "School child club rally in Kailali",
    primaryCta: { label: "View All Projects", href: "/programs" },
    secondaryCta: { label: "Join Our Team", href: "/careers" },
  },
];

const THEMATIC_ACCENTS = [
  { border: "border-t-[#01923F]", iconBg: "bg-[#eaf7ef] text-[#01923F]" },
  { border: "border-t-[#00682a]", iconBg: "bg-emerald-50 text-[#00682a]" },
  { border: "border-t-[#c72c53]", iconBg: "bg-rose-50 text-[#c72c53]" },
  { border: "border-t-[#a76d00]", iconBg: "bg-amber-50 text-[#a76d00]" },
  { border: "border-t-[#663e9e]", iconBg: "bg-violet-50 text-[#663e9e]" },
];

const APPROACHES = [
  {
    title: "Rights-Based & Civic Approach",
    desc: "Empowering citizens to claim entitlements using Right to Information (RTI) and public hearings.",
    icon: Scale,
  },
  {
    title: "Innovation and Research",
    desc: "Evidence-backed field pilots, social audits, and data-driven MEAL frameworks.",
    icon: Lightbulb,
  },
  {
    title: "Child & Youth Centered",
    desc: "Meaningful participation of child clubs and youth leaders in local planning.",
    icon: Users,
  },
  {
    title: "Policy Advocacy and Lobby",
    desc: "Working with ward and provincial councils to institutionalize inclusive budgets.",
    icon: Megaphone,
  },
  {
    title: "Networking & Mobilization",
    desc: "Coalition building among CBOs, FCHVs, mothers' groups, and user committees.",
    icon: Compass,
  },
  {
    title: "Gender Transformative (GTA)",
    desc: "Advancing GESI equity for women, Dalit, Janajati, Tharu, and marginalized families.",
    icon: HeartHandshake,
  },
  {
    title: "Multi-Sectoral Partnership",
    desc: "Aligning federal, provincial, and INGO resources for durable rural outcomes.",
    icon: Handshake,
  },
  {
    title: "Institutional Strengthening",
    desc: "Capacity building for local governments, cooperatives, and disaster task forces.",
    icon: Building2,
  },
  {
    title: "Sustainable Livelihoods",
    desc: "Connecting climate-smart farmers and artisans directly to provincial markets.",
    icon: TrendingUp,
  },
];

const PARTNERS = [
  "UNDP Nepal",
  "USAID",
  "European Union",
  "CARE Nepal",
  "Oxfam",
  "Mercy Corps",
  "HelpAge International",
  "Helen Keller Intl",
  "Government of Nepal",
];

export default function HomePage() {
  const { state } = useFayaStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    const activeProjects = state.projects.filter((p) => p.status === "ACTIVE").length;
    const districts = new Set(state.projects.map((p) => p.targetDistrict)).size;
    const totalAchieved = state.projects.reduce(
      (acc, proj) =>
        acc +
        proj.metrics.reduce(
          (mSum, m) => mSum + (Number.isFinite(m.achievedValue) ? m.achievedValue : 0),
          0
        ),
      0
    );
    const totalPublications = state.publications.length;
    return { activeProjects, districts, totalAchieved, totalPublications };
  }, [state.projects, state.publications]);

  const featuredPrograms = useMemo(
    () =>
      [...state.programs]
        .filter((p) => p.isActive)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [state.programs]
  );

  const activeFieldProjects = useMemo(
    () => state.projects.filter((p) => p.status === "ACTIVE").slice(0, 3),
    [state.projects]
  );

  const latestPosts = useMemo(
    () =>
      [...state.posts]
        .filter((p) => p.isPublished)
        .sort(
          (a, b) =>
            new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        )
        .slice(0, 4),
    [state.posts]
  );

  const programsById = useMemo(
    () => new Map(state.programs.map((p) => [p.id, p])),
    [state.programs]
  );

  const activeSlide = HERO_SLIDES[slideIndex];

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Hero Slider (matches cdcdoti.org) */}
      <section className="relative w-full h-[460px] sm:h-[520px] lg:h-[560px] overflow-hidden bg-[#062818]">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.title}
            src={slide.image}
            alt={slide.alt}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              idx === slideIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />
        ))}
        {/* Dark navy readability scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#062818]/90 via-[#062818]/65 to-[#062818]/30" />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded bg-[#DA251C] text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] px-3 py-1">
              {activeSlide.eyebrow}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold text-white leading-[1.06] tracking-tight">
              {activeSlide.title}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl">
              {activeSlide.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={activeSlide.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-md bg-[#01923F] hover:bg-[#017031] text-white font-semibold px-5 py-3 text-sm transition-colors"
              >
                {activeSlide.primaryCta.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={activeSlide.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-md bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/40 text-white font-semibold px-5 py-3 text-sm transition-colors"
              >
                {activeSlide.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>

        {/* Prev / Next Arrows */}
        <button
          type="button"
          onClick={() =>
            setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-[#01923F] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-[#01923F] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIndex ? "w-7 bg-[#6ee7a0]" : "w-2 bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Our Impact Band (royal blue full-width counter strip) */}
      <section className="bg-[#01923F] text-white" aria-label="Our impact metrics">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="text-center mb-7">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Our Impact
            </h2>
            <p className="text-sm text-emerald-100 mt-1">
              Live snapshot computed directly from FAYA Nepal&apos;s project portfolio
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                label: "Active Projects",
                value: `${stats.activeProjects}`,
                sub: "Ongoing field interventions",
                icon: FolderKanban,
              },
              {
                label: "Districts Reached",
                value: `${stats.districts}`,
                sub: "Sudurpashchim & Lumbini",
                icon: MapPinned,
              },
              {
                label: "Milestones Achieved",
                value: stats.totalAchieved.toLocaleString(),
                sub: "Tracked metric units delivered",
                icon: Users,
              },
              {
                label: "Transparency Reports",
                value: `${stats.totalPublications}`,
                sub: "Annual, audit & social reports",
                icon: BookOpenCheck,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white/10 border border-white/15 p-4 sm:p-5 text-center backdrop-blur-xs"
              >
                <item.icon className="w-6 h-6 text-[#6ee7a0] mx-auto mb-2" />
                <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums leading-none">
                  {item.value}
                </p>
                <p className="text-sm font-semibold text-white mt-2">
                  {item.label}
                </p>
                <p className="text-xs text-emerald-100/85 mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Who We Are + Vision / Mission / Goal (matches cdcdoti.org balanced layout) */}
      <section id="who-we-are" className="py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
                Who We Are
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#062818] leading-tight">
                Forum for Awareness and Youth Activity (FAYA Nepal)
              </h2>
              <p className="text-sm sm:text-base text-[#4b5b54] leading-relaxed">
                Established in 2051 BS and headquartered in Dhangadhi, Kailali, FAYA
                Nepal is a non-profit, non-governmental organization dedicated to
                strengthening civic accountability, inclusive education, maternal
                health, sustainable livelihoods, and disaster resilience across
                Sudurpashchim Province.
              </p>

              {/* Credentials strip matching CDC Doti's wwa-credentials */}
              <div className="flex flex-wrap items-stretch gap-y-4 rounded-xl bg-[#eaf7ef] border border-[#01923F]/15 px-5 py-4">
                {[
                  { value: "2051 BS", label: "Established" },
                  { value: "Dhangadhi-5", label: "Central Office" },
                  { value: `${stats.districts} Districts`, label: "Working Coverage" },
                ].map((cred, i) => (
                  <div
                    key={cred.label}
                    className={`pr-6 ${
                      i > 0 ? "sm:pl-6 sm:border-l sm:border-[#01923F]/15" : ""
                    }`}
                  >
                    <p className="font-display text-2xl font-bold text-[#01923F] leading-none">
                      {cred.value}
                    </p>
                    <p className="text-xs font-medium text-[#5f6b7a] mt-1">
                      {cred.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 rounded-md bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  Explore Our Work <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/publications"
                  className="inline-flex items-center gap-2 rounded-md border border-[#01923F] text-[#01923F] hover:bg-[#eaf7ef] text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  Annual Reports
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden shadow-lg border border-[#dce6df]">
                <img
                  src="/images/local-gov-handover.jpg"
                  alt="FAYA Nepal collaborating with local government officials"
                  className="w-full h-[290px] sm:h-[360px] object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto rounded-lg bg-[#062818]/90 backdrop-blur-xs text-white px-4 py-2.5 flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#6ee7a0] shrink-0" />
                  <span className="text-xs font-medium">
                    Public Accountability &amp; Local Government Partnership
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Vision / Mission / Goal Band */}
          <div
            id="vision-mission"
            className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 scroll-mt-24"
          >
            {[
              {
                title: "Our Vision",
                text: "A just, equitable, and prosperous society where marginalized youth, women, and rural communities thrive with dignity and voice.",
                icon: Eye,
              },
              {
                title: "Our Mission",
                text: "To promote awareness, civic accountability, resilient livelihoods, and inclusive basic services through participatory community action.",
                icon: Target,
              },
              {
                title: "Our Goal",
                text: "Measurable improvement in education, maternal nutrition, disaster preparedness, and transparent local governance across Sudurpashchim.",
                icon: ShieldCheck,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white border border-[#dce6df] border-t-4 border-t-[#01923F] p-6 shadow-xs"
              >
                <span className="w-10 h-10 rounded-lg bg-[#eaf7ef] text-[#01923F] flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5" />
                </span>
                <h3 className="font-display text-2xl font-bold text-[#062818]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5f6b7a] mt-2 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Thematic Areas (soft blue tint #eaf7ef) */}
      <section id="thematic-areas" className="bg-[#eaf7ef] py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
              Core Focus
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1">
              Our {featuredPrograms.length} Thematic Areas
            </h2>
            <p className="text-sm sm:text-base text-[#5f6b7a] mt-2">
              Integrated interventions designed with local municipalities, civil
              society coalitions, and rural families.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPrograms.map((program, idx) => {
              const accent = THEMATIC_ACCENTS[idx % THEMATIC_ACCENTS.length];
              const count = state.projects.filter(
                (proj) => proj.programId === program.id
              ).length;
              return (
                <Link
                  key={program.id}
                  href={`/programs?program=${program.id}`}
                  className={`group bg-white rounded-xl border border-[#d4e8db] border-t-4 ${accent.border} p-6 shadow-xs hover:shadow-md transition-all flex flex-col`}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <span
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent.iconBg}`}
                    >
                      <ProgramIcon name={program.iconUrl} className="w-6 h-6" />
                    </span>
                    <span className="text-xs font-semibold text-[#5f6b7a] bg-slate-100 rounded-full px-2.5 py-0.5">
                      {count} {count === 1 ? "project" : "projects"}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#062818] group-hover:text-[#01923F] transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-sm text-[#5f6b7a] mt-2 leading-relaxed flex-1">
                    {program.summary}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#01923F] mt-4 uppercase tracking-wide">
                    Explore Projects
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our Approach (clean white grid matching cdcdoti.org) */}
      <section id="our-approach" className="py-16 sm:py-20 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
              Methodology
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1">
              Our Approach
            </h2>
            <p className="text-sm sm:text-base text-[#5f6b7a] mt-2">
              Proven participatory frameworks that keep communities at the center of
              decision-making and service delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {APPROACHES.map((approach) => (
              <div
                key={approach.title}
                className="rounded-xl border border-[#dce6df] bg-[#f8fcfa] hover:border-[#01923F]/40 hover:bg-[#eaf7ef]/40 p-5 flex items-start gap-4 transition-colors"
              >
                <span className="w-10 h-10 rounded-lg bg-[#01923F] text-white flex items-center justify-center shrink-0">
                  <approach.icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#062818] leading-snug">
                    {approach.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5f6b7a] mt-1 leading-relaxed">
                    {approach.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Active Field Projects Preview */}
      <section className="py-16 sm:py-20 bg-[#f4faf6] border-t border-[#dce6df]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
                Live Portfolio
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1">
                Ongoing Field Projects
              </h2>
              <p className="text-sm text-[#5f6b7a] mt-1">
                Inspect timelines, donor budgets, and live impact metric progress.
              </p>
            </div>
            <Link
              href="/programs?status=ACTIVE"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#01923F] hover:bg-[#017031] text-white px-4 py-2.5 text-sm font-semibold transition-colors shrink-0 self-start sm:self-auto"
            >
              All Projects <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeFieldProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                program={programsById.get(project.programId)}
                onSelect={setSelectedProject}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Our Working Areas (Real 77-District Interactive Nepal Map) */}
      <NepalWorkingAreaMap />

      {/* 8. Latest From Our Blog & Notices (soft blue bg #eaf7ef) */}
      <section id="latest-updates" className="bg-[#eaf7ef] py-16 sm:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
                News &amp; Announcements
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1">
                Latest From Our Blog &amp; Notices
              </h2>
            </div>
            <Link
              href="/publications"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#01923F] hover:underline shrink-0"
            >
              View Reports &amp; Notices <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {latestPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl border border-[#d4e8db] overflow-hidden flex flex-col sm:flex-row hover:border-[#01923F]/50 hover:shadow-md transition-all"
              >
                <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-slate-100">
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {post.isNotice ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#01923F] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                        <Bell className="w-3 h-3" />
                        Official Notice
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded bg-[#eaf7ef] text-[#01923F] px-2.5 py-0.5 text-[11px] font-semibold">
                        Field Update
                      </span>
                    )}
                    <span className="text-xs text-[#5f6b7a]">
                      {formatDate(post.publishedAt)}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#062818] leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-sm text-[#5f6b7a] mt-1.5 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Trusted By Leading Organizations (white bg) */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#dce6df]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
            Our Network
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1 mb-8">
            Trusted By Leading Organizations
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {PARTNERS.map((partner) => (
              <div
                key={partner}
                className="rounded-xl border border-[#dce6df] bg-[#f8fcfa] hover:border-[#01923F]/40 hover:bg-[#eaf7ef] px-4 py-5 flex items-center justify-center text-sm font-bold text-[#062818] transition-colors"
              >
                {partner}
              </div>
            ))}
            <Link
              href="/contact"
              className="rounded-xl border border-dashed border-[#01923F] bg-[#eaf7ef]/60 hover:bg-[#01923F] hover:text-white px-4 py-5 flex items-center justify-center gap-1.5 text-sm font-bold text-[#01923F] transition-colors"
            >
              <FileText className="w-4 h-4" />
              Partner With Us
            </Link>
          </div>
        </div>
      </section>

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
