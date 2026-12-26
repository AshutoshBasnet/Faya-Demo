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
  Check,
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
      {/* 1. Full-Bleed Unobstructed Hero Photo Slider + Clean Caption Bar Below */}
      <section className="w-full bg-white">
        {/* Bright, unobstructed full-width rotating photo showcase */}
        <div className="relative w-full h-[280px] sm:h-[400px] lg:h-[520px] xl:h-[560px] overflow-hidden bg-[#062818]">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.title}
              src={slide.image}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                idx === slideIndex ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          ))}

          {/* Minimal bottom edge fade strictly for slide dot legibility */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent"
            aria-hidden="true"
          />

          {/* Prev / Next Arrows */}
          <button
            type="button"
            onClick={() =>
              setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-[#01923F] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-[#01923F] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Slide Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all shadow-xs cursor-pointer ${
                  idx === slideIndex
                    ? "w-8 bg-[#01923F] ring-2 ring-white/80"
                    : "w-2.5 bg-white/80 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Dedicated Caption & CTA Bar BELOW the photo (never covers faces or image details) */}
        <div className="bg-white border-b border-[#dce6df]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded bg-[#DA251C] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-0.5">
                {activeSlide.eyebrow}
              </span>
              <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#062818] leading-[1.1] tracking-tight">
                {activeSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-[#5f6b7a] leading-relaxed">
                {activeSlide.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href={activeSlide.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-md bg-[#01923F] hover:bg-[#017031] text-white font-semibold px-5 py-3 text-sm transition-colors whitespace-nowrap"
              >
                {activeSlide.primaryCta.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={activeSlide.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-md border border-[#01923F] text-[#01923F] hover:bg-[#eaf7ef] font-semibold px-5 py-3 text-sm transition-colors whitespace-nowrap"
              >
                {activeSlide.secondaryCta.label}
              </Link>
            </div>
          </div>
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

      {/* 8.5. Meet Volunteer Team (matches fayanepal.org, single portrait — anonymous slot removed) */}
      <section className="relative overflow-hidden bg-[#f5f7f6] border-t border-[#dce6df] py-16 sm:py-20">
        {/* Soft decorative green curved circles matching reference */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#c5e5d2]/75"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-24 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-[#9ad2b0]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#01923F]">
              Meet Volunteer Team
            </h2>
            <div className="w-14 h-[4px] bg-[#DA251C] mx-auto mt-1.5" />
            <p className="text-sm sm:text-base text-[#4b5563] mt-4 leading-relaxed">
              Help today because tomorrow you may be the one who needs more helping!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            {/* Left: Single portrait card (Amir Rana — anonymous placeholder removed) */}
            <div className="md:col-span-5 flex justify-center md:justify-end">
              <div className="group relative w-full max-w-[300px] aspect-square rounded-2xl overflow-hidden bg-black shadow-lg border-4 border-white">
                <img
                  src="/images/team/amir-rana.jpg"
                  alt="Amir Rana, Head of Volunteer Unit"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-14 pb-5 px-4 text-center">
                  <h3 className="text-lg font-bold text-[#4ade80] leading-tight">
                    Amir Rana
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-white/95 mt-0.5">
                    Head of Volunteer Unit
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Become a Volunteer CTA */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <h3 className="text-2xl sm:text-[26px] font-bold text-[#062818] leading-snug">
                  Become a Volunteer?
                </h3>
                <p className="text-base sm:text-lg font-bold text-[#01923F] mt-1">
                  Join your hand with us for a better life and beautiful future.
                </p>
              </div>
              <p className="text-sm sm:text-[15px] text-[#4b5563] leading-relaxed max-w-xl">
                Together, we can build a nation where every life is valued, and
                every voice heard. Stand with FAYA NEPAL — because change begins
                with you.
              </p>

              <ul className="space-y-2.5 pt-1 text-sm sm:text-[15px] text-[#374151]">
                {[
                  "We are friendly to each other.",
                  "If you join with us, we will give you free training.",
                  "It's an opportunity to explore yourself.",
                  "No goal requirements.",
                  "Joining is totally free. We don't need any money from you.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#01923F] shrink-0 mt-1 stroke-[3]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-md bg-[#01923F] hover:bg-[#017031] text-white font-semibold text-sm px-6 py-3 shadow-sm transition-colors"
                >
                  Become a Volunteer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Donor's/Partner's Section (exact match to fayanepal.org screenshot) */}
      <section className="pt-14 sm:pt-16 pb-4 bg-white border-t border-[#dce6df]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#01923F]">
              Donor&apos;s/Partner&apos;s
            </h2>
            <div className="w-14 h-[4px] bg-[#DA251C] mx-auto mt-1.5" />
          </div>
          <div className="space-y-6 text-left text-[15px] sm:text-base text-[#4b5563] leading-[1.75]">
            <p>
              We sincerely appreciate our partners/donors for unwavering
              collaboration, technical expertise, and financial support since our
              inception. Your partnership has been instrumental in advancing our
              mission to create sustainable, transformative change in the lives of
              marginalized communities across Nepal.
            </p>
            <p>
              We take immense pride in featuring your logos on our website,
              symbolizing the solidarity and shared commitment that drives our
              work. Each logo represents not just an organization but a promise of
              hope and progress for the communities we serve.
            </p>
            <p>
              As we continue this journey, your dedication to global development
              and humanitarian values remains an inspiration. We eagerly anticipate
              strengthening our partnership and exploring new opportunities to
              amplify our collective impact.
            </p>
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
