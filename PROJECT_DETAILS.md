# FAYA Nepal — Project Details & Documentation

Interactive frontend demo for **Forum for Awareness and Youth Activity (FAYA Nepal)** built strictly inside `WRL DEMO` as a standalone Next.js application.

- **Repository:** https://github.com/AshutoshBasnet/Faya-Demo
- **Default Branch:** `main`
- **Local Dev URL:** `http://localhost:3000`
- **Live Backend Integration Target (Optional):** `http://localhost:5000/api/v1`

---

## 1. Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, static prerendered routes) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| Icons | `lucide-react` |
| Typography | `Khand` (display headings) + `Roboto` (body) |
| State & Persistence | React Context (`FayaStoreContext`) + browser `localStorage` |
| Map Data | Local 77-district Nepal GeoJSON (`public/data/nepal-districts.geojson`) |
| PDF Downloads | Client-side valid PDF blob generator (`src/lib/pdf.ts`) |

---

## 2. Brand Identity & Design Tokens

Sampled directly from the official high-resolution FAYA Nepal logo (`public/images/faya-logo.png`):

- **Signature Green (`--primary`):** `#01923F`
- **Hover Green (`--primary-hover`):** `#017031`
- **Logo Accent Red (`--accent-red`):** `#DA251C`
- **Deep Forest Dark (`--dark`):** `#062818`
- **Soft Section Tint (`--light-bg`):** `#eaf7ef`
- **Footer Charcoal Background:** `#222423`
- **Layout Reference:** Section cadence inspired by `cdcdoti.org`; donor/partner marquee, volunteer section, and About Us content aligned with `fayanepal.org`.

---

## 3. Pages & Routes (11 Static Routes)

| Route | Purpose |
| --- | --- |
| `/` | Homepage: unobstructed full-width rotating hero photo slider with caption bar below, **Our Impact** KPI counter strip, **Who We Are** + Vision/Mission/Goal, **Thematic Areas**, **Our Approach**, **Ongoing Field Projects**, interactive **77-district Nepal Working Areas map**, **Latest Blog & Notices**, **Meet Volunteer Team** (Amir Rana — Head of Volunteer Unit), **Donor's/Partner's** section |
| `/about` | Full About Us page recreated from `fayanepal.org/about`: strategic slogan (*"Together for Prosperity!"*), organization snapshot, Vision/Mission/Guiding Instruments (UN SDGs & Constitution of Nepal), 1995–2030 timeline, 5 Core Values, 3 Highlight cards with Full Read modal (Goma Acharya, Our History, Our Mission), and Meet Our Team |
| `/programs` | Portfolio explorer with instant status tabs (`All`, `Active`, `Completed`, `Planning`, `On Hold`), program dropdown, district dropdown (`?district=` URL param support), live search, Reset Filters, and project detail modal showing all `ImpactMetric` progress bars |
| `/publications` | Transparency Hub with search, category filter, Nepali fiscal year filter, client-side PDF blob download (zero 404s), toast confirmation, and persistent download counter |
| `/careers` | Active vacancies with days-remaining deadline badge, detail modal, and validated Job Application form (`.pdf` file check + 5 MB limit) saving to `localStorage` as `SUBMITTED` |
| `/contact` | Dhangadhi Central Office info + validated Contact Inquiry form saving to `localStorage` |
| `/admin` | Interactive Admin CMS with RBAC role switcher (`SUPER_ADMIN`, `PROGRAM_EDITOR`, `HR_STAFF`), live CRUD for projects/metrics/programs/publications/vacancies, application status pipeline, inquiry resolution, Users overview, and `Reset Demo Data` |

---

## 4. Key Shared Components

- **`src/components/SiteShell.tsx`** — Sticky navbar with bilingual lockup, dropdown menus (`About Us`, `Programs`, `Publications`), mobile drawer menu (360px friendly), dismissible Flash Alert banner, **Admin CMS** toggle button, rotating sponsor marquee right above footer, and charcoal `#222423` footer (with official Facebook & X links, dotted map backdrop, `Report Problem` link, and scroll-to-top button; BG Infotechs credit removed).
- **`src/components/BrandLogo.tsx`** — Official high-res transparent FAYA Nepal logo (`public/images/faya-logo.png`) paired with bilingual text (`Forum for Awareness & Youth Activity` / `जागरण र युवा सक्रियता मञ्च (फाया नेपाल)`).
- **`src/components/NepalWorkingAreaMap.tsx`** — Pure SVG interactive 77-district Nepal map powered by local GeoJSON (`208 KB`):
  - Active districts computed live from `state.projects` and highlighted in `#01923F` FAYA green.
  - All 7 provinces color-coded with interactive hover spotlighting in the legend.
  - Zoom (`+`/`-`/reset) & drag-to-pan, circular compass rose (`N` in `#DA251C`), floating hover tooltip, and clickable district detail panel linking directly to `/programs?district=...`.
- **`src/components/SponsorMarquee.tsx`** — Smooth infinite horizontal scrolling bar of all **21 official donors/partners** pulled from `fayanepal.org`, pausing on hover.
- **`src/components/ProjectCard.tsx` & `ProjectDetailModal.tsx`** — Reusable project card and accessible metrics modal.
- **`src/components/ToastContainer.tsx`** — Accessible live notification toasts.

---

## 5. Data Models & API Readiness

Aligned 1:1 with FAYA Nepal's Prisma schema (`src/types/schema.ts`):

- **Enums:** `Role`, `ProjectStatus`, `PublicationCategory`, `ApplicationStatus`
- **Entities:** `User`, `Program`, `Project`, `ImpactMetric`, `Publication`, `Vacancy`, `Application`, `Post`, `ContactInquiry`
- **API Client (`src/lib/api.ts`):** Typed wrapper matching Express v1 endpoints (`/health`, `/auth/*`, `/programs/*`, `/projects/*`, `/projects/:id/metrics/*`, `/publications/*`, `/vacancies`, `/applications`, `/posts`, `/inquiries`) using `credentials: "include"` and `{ success, data, error }`.

To connect to the live backend later, create `.env.local`:

```env
NEXT_PUBLIC_USE_LIVE_API=true
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

## 6. Folder Structure

```text
WRL DEMO/
├── public/
│   ├── data/
│   │   └── nepal-districts.geojson      # 77 real Nepal district boundaries
│   └── images/
│       ├── faya-logo.png                # Official high-res transparent logo
│       ├── about/                       # Chairperson, History, Mission photos
│       ├── team/                        # Volunteer team portrait (Amir Rana)
│       ├── sponsors/                    # All 21 named donor/partner logos
│       └── *.jpg                        # 10 optimized FAYA field photos
├── references/                          # Read-only reference archive
│   ├── about/
│   ├── logos/
│   ├── screenshots/
│   ├── sponsors/                        # All 21 named donor/partner logos
│   ├── team/
│   └── README.md
├── src/
│   ├── app/                             # App Router pages (/, /about, /programs, /publications, /careers, /contact, /admin, icon.svg)
│   ├── components/                      # SiteShell, BrandLogo, NepalWorkingAreaMap, SponsorMarquee, etc.
│   ├── context/                         # FayaStoreContext (localStorage persistence)
│   ├── data/                            # Seed data (seed.ts)
│   ├── lib/                             # api.ts, format.ts, pdf.ts
│   └── types/                           # Prisma-aligned schema.ts
├── PROJECT_DETAILS.md
├── README.md
└── package.json
```

---

## 7. Running Locally

```powershell
cd "c:\Users\Shinobi\Desktop\WRL DEMO"
npm install
npm run dev
```

Production build:

```powershell
npm run build
npm start
```

---

## 8. Assets Archived in `references/sponsors/` (21 Partners)

1. `helpage-international.jpg`
2. `good-neighbors-international.png`
3. `amda-minds.webp`
4. `undp.png`
5. `caritas-nepal.png`
6. `care-nepal.jpg`
7. `ipas-nepal.png`
8. `actionaid.png`
9. `search-for-common-ground.png`
10. `mercy-corps.png`
11. `dca-actalliance.png`
12. `helen-keller-international.jpg`
13. `beautiful-store.gif`
14. `abt-associates.png`
15. `oxfam.png`
16. `giz.gif`
17. `unfpa.png`
18. `dai.jpg`
19. `nset.png`
20. `shenpen.jpg`
21. `government-of-nepal.png`
