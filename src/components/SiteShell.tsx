"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import { BrandLogo } from "./BrandLogo";
import { SponsorMarquee } from "./SponsorMarquee";
import { ToastContainer } from "./ToastContainer";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { state, dismissAlert } = useFayaStore();

  const isAdmin = pathname.startsWith("/admin");
  const activeFlashAlert = !isAdmin
    ? state.posts.find(
        (p) =>
          p.isFlashAlert &&
          p.isPublished &&
          !state.dismissedAlertIds.includes(p.id)
      )
    : undefined;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
      {/* Top Notice / Flash Alert Bar */}
      {activeFlashAlert && (
        <div className="bg-[#062818] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-start sm:items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded bg-[#DA251C] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 shrink-0 mt-0.5 sm:mt-0">
              <Megaphone className="w-3 h-3" />
              Notice
            </span>
            <p className="text-xs sm:text-[13px] text-emerald-50 flex-1 min-w-0 leading-snug">
              <span className="font-semibold text-white">
                {activeFlashAlert.title}
              </span>
              <span className="hidden md:inline text-emerald-100/80">
                {" "}
                — {activeFlashAlert.excerpt}
              </span>
            </p>
            <button
              type="button"
              onClick={() => dismissAlert(activeFlashAlert.id)}
              className="text-emerald-200 hover:text-white p-1 rounded shrink-0 cursor-pointer"
              aria-label="Dismiss flash alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky CDC-Doti style Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#dce6df] shadow-[0_2px_12px_rgba(6,40,24,0.06)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[72px] py-2 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="min-w-0 shrink focus-visible:rounded-lg"
            onClick={() => setMobileOpen(false)}
          >
            <BrandLogo />
          </Link>

          {/* Desktop Navigation with Dropdowns (matches cdcdoti.org) */}
          <nav
            className="hidden lg:flex items-center gap-1 shrink-0"
            aria-label="Main navigation"
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <Link
              href="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "text-[#01923F] bg-[#eaf7ef]"
                  : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
              }`}
            >
              Home
            </Link>

            {/* About Us dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("about")}
            >
              <Link
                href="/about"
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/about")
                    ? "text-[#01923F] bg-[#eaf7ef]"
                    : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
                }`}
              >
                About Us
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </Link>
              {openDropdown === "about" && (
                <div className="absolute left-0 top-full pt-1 w-52 z-50">
                  <div className="bg-white rounded-lg border border-[#dce6df] shadow-lg py-1.5">
                    {[
                      { href: "/about", label: "About FAYA Nepal" },
                      { href: "/#who-we-are", label: "Who We Are" },
                      { href: "/#vision-mission", label: "Vision & Mission" },
                      { href: "/#thematic-areas", label: "Thematic Areas" },
                      { href: "/#our-approach", label: "Our Approach" },
                      { href: "/#where-we-work", label: "Working Areas" },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2 text-sm text-[#062818] hover:bg-[#eaf7ef] hover:text-[#01923F] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Programs dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("programs")}
            >
              <Link
                href="/programs"
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/programs")
                    ? "text-[#01923F] bg-[#eaf7ef]"
                    : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
                }`}
              >
                Programs
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </Link>
              {openDropdown === "programs" && (
                <div className="absolute left-0 top-full pt-1 w-52 z-50">
                  <div className="bg-white rounded-lg border border-[#dce6df] shadow-lg py-1.5">
                    {[
                      { href: "/programs", label: "All Projects" },
                      { href: "/programs?status=ACTIVE", label: "Ongoing Projects" },
                      { href: "/programs?status=COMPLETED", label: "Completed Projects" },
                      { href: "/programs?status=PLANNING", label: "Upcoming Projects" },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2 text-sm text-[#062818] hover:bg-[#eaf7ef] hover:text-[#01923F] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Publications dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown("publications")}
            >
              <Link
                href="/publications"
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive("/publications")
                    ? "text-[#01923F] bg-[#eaf7ef]"
                    : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
                }`}
              >
                Publications
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </Link>
              {openDropdown === "publications" && (
                <div className="absolute left-0 top-full pt-1 w-52 z-50">
                  <div className="bg-white rounded-lg border border-[#dce6df] shadow-lg py-1.5">
                    <Link
                      href="/publications"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-4 py-2 text-sm text-[#062818] hover:bg-[#eaf7ef] hover:text-[#01923F]"
                    >
                      Reports &amp; Audits
                    </Link>
                    <Link
                      href="/#latest-updates"
                      onClick={() => setOpenDropdown(null)}
                      className="block px-4 py-2 text-sm text-[#062818] hover:bg-[#eaf7ef] hover:text-[#01923F]"
                    >
                      Blog &amp; Notices
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/careers"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive("/careers")
                  ? "text-[#01923F] bg-[#eaf7ef]"
                  : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
              }`}
            >
              Careers
            </Link>

            <Link
              href="/contact"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive("/contact")
                  ? "text-[#01923F] bg-[#eaf7ef]"
                  : "text-[#062818] hover:text-[#01923F] hover:bg-[#f3fbf6]"
              }`}
            >
              Contact Us
            </Link>

            <Link
              href={isAdmin ? "/" : "/admin"}
              data-testid="admin-cms-toggle"
              className={`ml-2 inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                isAdmin
                  ? "bg-[#062818] text-white hover:bg-[#0a3b24]"
                  : "bg-[#01923F] text-white hover:bg-[#017031]"
              }`}
            >
              {isAdmin ? (
                <>
                  <Globe className="w-4 h-4 shrink-0" />
                  Public Portal
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Admin CMS
                </>
              )}
            </Link>
          </nav>

          {/* Mobile right actions */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link
              href={isAdmin ? "/" : "/admin"}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 rounded-md bg-[#01923F] hover:bg-[#017031] text-white px-2.5 py-2 text-xs font-semibold whitespace-nowrap"
            >
              {isAdmin ? (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  Portal
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#d4e8db] text-[#062818] hover:bg-[#eaf7ef] cursor-pointer"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <nav
            className="lg:hidden border-t border-[#dce6df] bg-white px-4 py-3 space-y-1 shadow-lg"
            aria-label="Mobile navigation"
          >
            {[
              { href: "/", label: "Home" },
              { href: "/about", label: "About Us" },
              { href: "/programs", label: "Programs & All Projects" },
              { href: "/programs?status=ACTIVE", label: "Ongoing Projects" },
              { href: "/programs?status=COMPLETED", label: "Completed Projects" },
              { href: "/publications", label: "Publications & Reports" },
              { href: "/careers", label: "Careers" },
              { href: "/contact", label: "Contact Us" },
            ].map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2.5 rounded-md text-sm font-medium text-[#062818] hover:bg-[#eaf7ef] hover:text-[#01923F]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Rotating Donors/Partners logo bar right above footer (matches fayanepal.org) */}
      {!isAdmin && <SponsorMarquee />}

      {/* Charcoal Footer matching FAYA Nepal reference (no BG infotechs credit) */}
      {!isAdmin && (
        <footer className="relative bg-[#222423] text-slate-300 mt-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
              {/* Column 1: Logo + Description + Social Icons */}
              <div className="lg:col-span-4 space-y-5">
                <Link href="/" className="inline-block">
                  <img
                    src="/images/faya-logo.png"
                    alt="FAYA Nepal"
                    className="h-16 sm:h-[70px] w-auto object-contain"
                  />
                </Link>
                <p className="text-sm text-slate-300/90 leading-relaxed max-w-xs">
                  Faya Nepal is a non-governmental, apolitical, and not-for-profit
                  organization based in Sudurpashchim Province Nepal
                </p>
                <div className="flex items-center gap-4 pt-1">
                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/faya.nepal/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="FAYA Nepal on Facebook"
                    className="text-[#01923F] hover:text-[#22c55e] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                    </svg>
                  </a>
                  {/* X */}
                  <a
                    href="https://x.com/fayanepal/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="FAYA Nepal on X"
                    className="text-[#01923F] hover:text-[#22c55e] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                    </svg>
                  </a>
                  {/* YouTube */}
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="FAYA Nepal on YouTube"
                    className="text-[#01923F] hover:text-[#22c55e] transition-colors"
                  >
                    <svg className="w-[18px] h-[18px] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                    </svg>
                  </a>
                  {/* LinkedIn */}
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="FAYA Nepal on LinkedIn"
                    className="text-[#01923F] hover:text-[#22c55e] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Column 2: Recent Campaigns */}
              <div className="lg:col-span-4 space-y-5">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Recent Campaigns
                </h3>
                <ul className="space-y-4 text-sm text-slate-300/90 leading-relaxed">
                  <li>
                    <Link
                      href="/programs"
                      className="hover:text-white transition-colors"
                    >
                      Capacity Building Support Program for Women MPs and MPs from
                      marginalized Group-II
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/programs"
                      className="hover:text-white transition-colors"
                    >
                      Capacity Building Support Programs for Women MPs and MPs from
                      Marginalized-I
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/programs"
                      className="hover:text-white transition-colors"
                    >
                      LNOB Initiative: Breaking the Barriers: Empowering Families of
                      Prisoners through Financial facilitation for social inclusion
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Faya Nepal Location with subtle dotted map motif */}
              <div className="lg:col-span-4 relative space-y-5 overflow-hidden">
                {/* Subtle decorative dotted map + pins behind right side */}
                <svg
                  viewBox="0 0 320 170"
                  className="hidden sm:block pointer-events-none select-none absolute -right-4 top-6 w-64 h-auto opacity-25"
                  aria-hidden="true"
                >
                  <pattern
                    id="faya-footer-dots"
                    x="0"
                    y="0"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="1.5" cy="1.5" r="1" fill="#9ca3af" />
                  </pattern>
                  <path
                    d="M28 52 C45 30, 88 26, 118 42 C138 52, 165 38, 198 44 C228 50, 260 32, 290 54 C308 68, 296 98, 270 106 C242 114, 218 98, 192 108 C164 118, 146 142, 120 132 C98 124, 96 96, 72 90 C44 82, 18 72, 28 52 Z"
                    fill="url(#faya-footer-dots)"
                  />
                  {/* Small amber pins matching reference */}
                  {[
                    [92, 74],
                    [168, 60],
                    [162, 92],
                    [242, 56],
                  ].map(([cx, cy]) => (
                    <g key={`${cx}-${cy}`} transform={`translate(${cx}, ${cy})`}>
                      <path
                        d="M0 0c-3.5-4.5-5-7.4-5-9.5a5 5 0 1 1 10 0c0 2.1-1.5 5-5 9.5Z"
                        fill="#d9a15b"
                      />
                      <circle cx="0" cy="-9.5" r="1.8" fill="#222423" />
                    </g>
                  ))}
                </svg>

                <h3 className="relative text-lg font-bold text-white tracking-tight">
                  Faya Nepal Location
                </h3>
                <ul className="relative space-y-4 text-sm text-slate-300/95">
                  <li className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#01923F] shrink-0 mt-0.5" />
                    <span className="break-words">
                      <a
                        href="mailto:info@fayanepal.org"
                        className="hover:text-white transition-colors"
                      >
                        info@fayanepal.org
                      </a>
                      ,{" "}
                      <a
                        href="mailto:fayanepal@hotmail.com"
                        className="hover:text-white transition-colors"
                      >
                        fayanepal@hotmail.com
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-[#01923F] shrink-0" />
                    <a
                      href="tel:+977091524329"
                      className="hover:text-white transition-colors"
                    >
                      091- 524329 / 522874
                    </a>
                  </li>
                  <li className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-[#01923F] shrink-0" />
                    <a
                      href="https://www.fayanepal.org"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      www.fayanepal.org
                    </a>
                  </li>
                  <li className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#01923F] shrink-0" />
                    <span>Dhangadhi, Nepal</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar + Scroll-to-Top Floating Button */}
          <div className="relative border-t border-white/10">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className="absolute -top-6 right-5 sm:right-8 w-11 h-11 rounded-full bg-[#01923F] hover:bg-[#017031] text-white shadow-lg flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-300/90">
              <p>© {new Date().getFullYear()} Faya Nepal. All rights reserved.</p>
              <Link
                href="/contact"
                className="text-slate-300 hover:text-white transition-colors sm:mr-14"
              >
                Report Problem
              </Link>
            </div>
          </div>
        </footer>
      )}

      <ToastContainer />
    </div>
  );
}
