"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Eye,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";

const MILESTONES = [
  {
    period: "1995",
    title: "Foundation & Youth Action",
    summary:
      "Founded in Dhangadhi and registered with DAO Kailali, focusing on youth empowerment and combating social evils.",
  },
  {
    period: "2004 – 2008",
    title: "Human Rights-Based Approach",
    summary:
      "Adopted HRBA, advocating for equal wages, freed Kamaiya rehabilitation, peacebuilding, and women's rights networks.",
  },
  {
    period: "2009 – 2013",
    title: "Humanitarian & DRR Expansion",
    summary:
      "Entered the humanitarian sector across disaster risk reduction, education, health, HIV/AIDS, gender, and governance.",
  },
  {
    period: "2014 – 2019",
    title: "Social Accountability & SDGs",
    summary:
      "Focused on quality public services, climate-resilient livelihoods, emergency flood response, and SDG alignment.",
  },
  {
    period: "2019 – 2024",
    title: "Prosperous Society Strategy",
    summary:
      "Aligned with Nepal's new federal constitution and global development agendas to strengthen local governance and equity.",
  },
  {
    period: "2024 – 2030",
    title: "Current Strategic Plan",
    summary:
      "Consolidated commitment to rights-based development, peacebuilding, and agile humanitarian action — Together for Prosperity!",
  },
];

const VALUES = [
  {
    title: "Transparency & Accountability",
    desc: "We hold ourselves accountable for all our conduct and sustain transparency as an organizational culture.",
    icon: ShieldCheck,
  },
  {
    title: "Respect for Diversity",
    desc: "We honor social diversity and strive to reflect inclusive representation across our team and programs.",
    icon: Users,
  },
  {
    title: "Quality & Excellence",
    desc: "We commit to maintaining high, global-standard quality across every intervention and field delivery.",
    icon: Sparkles,
  },
  {
    title: "Social Harmony",
    desc: "All our opinions, policies, practices, and deliveries respect peaceful coexistence and social cohesion.",
    icon: HeartHandshake,
  },
  {
    title: "Do No Harm",
    desc: "During planning, programming, and field action, we rigorously apply the DNH framework to the local context.",
    icon: Scale,
  },
];

interface HighlightCard {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  excerpt: string;
  fullText: string[];
}

const HIGHLIGHTS: HighlightCard[] = [
  {
    id: "chairperson",
    label: "Leadership",
    title: "Goma Acharya",
    subtitle: "Chairperson, FAYA Nepal",
    image: "/images/about/chairperson-goma-acharya.png",
    excerpt:
      "Leading FAYA Nepal's commitment to a fair, inclusive, and prosperous society across Sudurpashchim Province.",
    fullText: [
      "As Chairperson of FAYA Nepal, Goma Acharya guides our non-governmental, apolitical, and not-for-profit mission rooted in Sudurpashchim Province since 1995.",
      "Under our 2024–2030 Strategic Plan — 'Together for Prosperity!' — our board and teams remain dedicated to amplifying the voices of marginalized communities, advancing women's rights, and strengthening transparent local governance.",
    ],
  },
  {
    id: "history",
    label: "Since 1995",
    title: "Our History",
    subtitle: "Three decades of grassroots change",
    image: "/images/about/our-history.jpg",
    excerpt:
      "Founded in 1995 in Kailali, evolving from youth empowerment to rights-based development and humanitarian action.",
    fullText: [
      "Founded in 1995, FAYA Nepal has been a transformative force in Sudurpashchim Province, initially focusing on youth and women empowerment and combating social evils.",
      "Over the years, the organization evolved to adopt a human rights-based approach (HRBA), champion freed Kamaiya rehabilitation, lead social accountability initiatives, and respond effectively to floods, earthquakes, and climate shocks.",
    ],
  },
  {
    id: "mission",
    label: "Purpose",
    title: "Our Mission",
    subtitle: "Sustainable development for prosperity",
    image: "/images/about/our-mission.jpg",
    excerpt:
      "Empowering communities through sustainable development and humanitarian action to build a prosperous, equitable society.",
    fullText: [
      "\"Empowering communities through sustainable development and humanitarian action to build a prosperous, equitable, and resilient society.\"",
      "FAYA Nepal fosters long-term economic productivity, social justice, environmental resilience, and inclusive governance while responding to humanitarian crises with urgency, compassion, and dignity.",
    ],
  },
];

export default function AboutPage() {
  const [activeCard, setActiveCard] = useState<HighlightCard | null>(null);

  return (
    <div className="bg-white">
      {/* Clean Page Hero */}
      <section className="relative overflow-hidden bg-[#062818] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('/images/hero-community.jpg')" }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#062818]/95 via-[#062818]/85 to-[#01923F]/50" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6ee7a0] mb-2">
            Home / About Us
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
            About Us
          </h1>
          <div className="w-14 h-[4px] bg-[#DA251C] mt-2 mb-4" />
          <p className="text-sm sm:text-base text-emerald-50/90 max-w-2xl leading-relaxed">
            Help today because tomorrow you may be the one who needs more helping —
            building a fair, inclusive, and prosperous society in Nepal since 1995.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-semibold text-white">
            <Compass className="w-3.5 h-3.5 text-[#6ee7a0]" />
            Strategic Slogan: &ldquo;Together for Prosperity!&rdquo;
          </div>
        </div>
      </section>

      {/* Main Story Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-5 text-[15px] sm:text-base text-[#4b5563] leading-[1.8]">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#01923F]">
                Who We Are
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#062818] mt-1">
                Forum for Awareness and Youth Activity, Nepal
              </h2>
            </div>
            <p>
              FAYA Nepal is a non-governmental, non-political, and not-for-profit
              organization based in Sudurpashchim Province, Nepal. Founded in{" "}
              <strong className="text-[#062818]">1995</strong> and registered with
              the District Administration Office in Kailali, we have dedicated three
              decades to creating a fair and just society — empowering communities to
              access basic services, strengthen food security, develop resilient
              livelihoods, and advance women&apos;s rights.
            </p>
            <p>
              With the adoption of Nepal&apos;s federal constitution and the UN
              Sustainable Development Goals (SDGs), FAYA Nepal aligned its work with
              local governance and global priorities. Under our latest{" "}
              <strong className="text-[#062818]">Strategic Plan (2024–2030)</strong>,
              we remain focused on rights-based development, peacebuilding, and agile
              humanitarian action across Nepal.
            </p>
          </div>

          {/* Quick Facts Card */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#eaf7ef] border border-[#cfe9d8] p-6 space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#062818]">
              Organization Snapshot
            </h3>
            <dl className="divide-y divide-[#cfe9d8] text-sm">
              {[
                { label: "Founded", value: "1995 (2051 BS)" },
                { label: "Head Office", value: "Dhangadhi-5, Kailali" },
                { label: "Registration", value: "DAO Kailali · SWC Affiliated" },
                { label: "Strategic Period", value: "2024 – 2030" },
                { label: "Guiding Slogan", value: "Together for Prosperity!" },
              ].map((item) => (
                <div key={item.label} className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#5f6b7a]">{item.label}</dt>
                  <dd className="font-semibold text-[#062818] text-right">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href="/publications"
              className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold py-2.5 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              View Annual Reports
            </Link>
          </aside>
        </div>
      </section>

      {/* Vision, Mission & Guiding Instruments */}
      <section className="bg-[#eaf7ef] border-y border-[#cfe9d8] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl bg-white border border-[#d4e8db] border-t-4 border-t-[#01923F] p-6 shadow-xs">
            <span className="w-10 h-10 rounded-lg bg-[#eaf7ef] text-[#01923F] flex items-center justify-center mb-3">
              <Eye className="w-5 h-5" />
            </span>
            <h3 className="font-display text-2xl font-bold text-[#062818]">
              The New Vision
            </h3>
            <p className="text-sm text-[#5f6b7a] mt-2 leading-relaxed">
              &ldquo;Building a prosperous society.&rdquo; Translated from our
              communities&apos; aspiration for dignity, fairness, and shared
              opportunity across Nepal.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#d4e8db] border-t-4 border-t-[#DA251C] p-6 shadow-xs">
            <span className="w-10 h-10 rounded-lg bg-rose-50 text-[#DA251C] flex items-center justify-center mb-3">
              <Target className="w-5 h-5" />
            </span>
            <h3 className="font-display text-2xl font-bold text-[#062818]">
              Our Mission
            </h3>
            <p className="text-sm text-[#5f6b7a] mt-2 leading-relaxed">
              &ldquo;Contributing to sustainable development for obtaining
              prosperity&rdquo; — uniting social justice, environmental conscience,
              and peaceful democratic life.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#d4e8db] border-t-4 border-t-[#062818] p-6 shadow-xs">
            <span className="w-10 h-10 rounded-lg bg-slate-100 text-[#062818] flex items-center justify-center mb-3">
              <Compass className="w-5 h-5" />
            </span>
            <h3 className="font-display text-2xl font-bold text-[#062818]">
              Guiding Instruments
            </h3>
            <p className="text-sm text-[#5f6b7a] mt-2 leading-relaxed">
              Our 2024–2030 strategy is anchored on two pillars:{" "}
              <strong className="text-[#062818]">UN SDGs</strong> and the{" "}
              <strong className="text-[#062818]">Constitution of Nepal</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Strategic Journey Timeline */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#01923F]">
            Our Journey
          </h2>
          <div className="w-14 h-[4px] bg-[#DA251C] mx-auto mt-1.5" />
          <p className="text-sm text-[#5f6b7a] mt-3">
            Three decades of evolving with Sudurpashchim&apos;s communities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MILESTONES.map((m) => (
            <div
              key={m.period}
              className="rounded-xl border border-[#dce6df] bg-white p-5 hover:border-[#01923F]/50 transition-colors"
            >
              <span className="inline-block rounded-full bg-[#eaf7ef] text-[#01923F] text-xs font-bold px-3 py-1 mb-3">
                {m.period}
              </span>
              <h3 className="font-display text-xl font-bold text-[#062818]">
                {m.title}
              </h3>
              <p className="text-sm text-[#5f6b7a] mt-1.5 leading-relaxed">
                {m.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#f5f7f6] border-y border-[#dce6df] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#01923F]">
              Our Core Values
            </h2>
            <div className="w-14 h-[4px] bg-[#DA251C] mx-auto mt-1.5" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="rounded-xl bg-white border border-[#dce6df] p-5 flex items-start gap-4"
              >
                <span className="w-10 h-10 rounded-lg bg-[#01923F] text-white flex items-center justify-center shrink-0">
                  <v.icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#062818]">
                    {v.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5f6b7a] mt-1 leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Highlight Cards (Chairperson, Our History, Our Mission — clean modal on Full Read) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HIGHLIGHTS.map((card) => (
            <article
              key={card.id}
              className="rounded-2xl border border-[#dce6df] bg-white overflow-hidden flex flex-col hover:border-[#01923F]/50 hover:shadow-md transition-all"
            >
              <div className="h-52 w-full bg-slate-100 overflow-hidden">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#01923F]">
                  {card.label}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#062818] mt-0.5">
                  {card.title}
                </h3>
                <p className="text-xs font-medium text-[#5f6b7a] mb-2">
                  {card.subtitle}
                </p>
                <p className="text-sm text-[#4b5563] leading-relaxed flex-1">
                  {card.excerpt}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCard(card)}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#01923F] hover:text-[#017031] cursor-pointer self-start"
                >
                  Full Read <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Meet Our Team (single clean card, no anonymous placeholder) */}
      <section className="relative overflow-hidden bg-[#f5f7f6] border-t border-[#dce6df] py-16 sm:py-20">
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#c5e5d2]/75"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-24 w-80 h-80 rounded-full bg-[#9ad2b0]/55"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#01923F]">
              Meet Our Team
            </h2>
            <div className="w-14 h-[4px] bg-[#DA251C] mx-auto mt-1.5" />
            <p className="text-sm sm:text-base text-[#4b5563] mt-4">
              Help today because tomorrow you may be the one who needs more helping!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 flex justify-center md:justify-end">
              <div className="group relative w-full max-w-[300px] aspect-square rounded-2xl overflow-hidden bg-black shadow-lg border-4 border-white">
                <img
                  src="/images/team/amir-rana.jpg"
                  alt="Amir Rana, Head of Volunteer Unit"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-14 pb-5 px-4 text-center">
                  <h3 className="text-lg font-bold text-[#4ade80]">Amir Rana</h3>
                  <p className="text-xs sm:text-sm font-medium text-white/95">
                    Head of Volunteer Unit
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <h3 className="text-2xl sm:text-[26px] font-bold text-[#062818]">
                  Become a Volunteer?
                </h3>
                <p className="text-base sm:text-lg font-bold text-[#01923F] mt-1">
                  Join your hand with us for a better life and beautiful future.
                </p>
              </div>
              <ul className="space-y-2.5 text-sm sm:text-[15px] text-[#374151]">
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
              <div className="pt-2">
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

      {/* Full Read Modal */}
      {activeCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062818]/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCard(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-[#dce6df]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full bg-slate-100">
              <img
                src={activeCard.image}
                alt={activeCard.title}
                className="w-full h-full object-cover object-top"
              />
              <button
                type="button"
                onClick={() => setActiveCard(null)}
                aria-label="Close modal"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#062818] flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#01923F]">
                {activeCard.label}
              </p>
              <h3 className="font-display text-2xl font-bold text-[#062818]">
                {activeCard.title}
              </h3>
              <p className="text-xs font-medium text-[#5f6b7a]">
                {activeCard.subtitle}
              </p>
              <div className="space-y-3 text-sm text-[#4b5563] leading-relaxed pt-1">
                {activeCard.fullText.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="pt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveCard(null)}
                  className="rounded-lg bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-4 py-2 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
