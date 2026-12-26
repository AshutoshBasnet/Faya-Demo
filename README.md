# FAYA Nepal — Interactive Frontend Demo

Standalone Next.js (App Router) + TypeScript + Tailwind CSS frontend demo for **FAYA Nepal (Forum for Awareness and Youth Activity)**, aligned 1:1 with the team's planned Prisma schema and Express v1 API envelope (`{ success, data, error }`).

> Built strictly inside `WRL DEMO` without modifying `Faya-Nepal Wrl`.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To build for production:

```bash
npm run build
npm start
```

## Features Included

- **Global Layout:** Sticky responsive header with mobile drawer menu (360px friendly), dismissible Flash Alert banner (`isFlashAlert` posts), and **Admin CMS** toggle button.
- **Homepage (`/`):** Hero with real FAYA Nepal field photography, live Impact Snapshot KPIs computed from state, Thematic Interventions grid, Active Field Projects preview, Latest News & Notices, Transparency Report callout, and partner strip.
- **Programs & Projects (`/programs`):** Instant status tabs (`All`, `Active`, `Completed`, `Planning`, `On Hold`), program dropdown, district dropdown, search input, Reset Filters, and project detail modal with all `ImpactMetric` progress bars.
- **Publications Hub (`/publications`):** Search, category & Nepali fiscal year filters, client-side valid PDF blob download (zero 404s), and persistent download counter in `localStorage`.
- **Careers (`/careers`):** Active vacancies with days-remaining deadline badge, role detail modal, and validated Job Application form (`.pdf` file validation + 5 MB size check) saved as `SUBMITTED` in `localStorage`.
- **Contact (`/contact`):** Dhangadhi Central Office info + validated Contact Inquiry form saved in `localStorage`.
- **Admin CMS (`/admin`):** Live CRUD dashboard with RBAC role switcher (`SUPER_ADMIN`, `PROGRAM_EDITOR`, `HR_STAFF`), project status & impact metric editors, publications publishing, vacancy toggles, application status pipeline, inquiry resolution, users matrix, and `Reset Demo Data`.

## Wiring Up the Live Backend

The typed Express v1 client lives at `src/lib/api.ts` and uses `credentials: "include"` plus the `{ success, data, error }` response envelope.

To switch from standalone `localStorage` demo mode to the real backend:

1. Start the team's backend server at `http://localhost:5000/api/v1` (with CORS configured for credentials and the frontend origin).
2. Create `.env.local` based on `.env.example`:
   ```env
   NEXT_PUBLIC_USE_LIVE_API=true
   NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
   ```
3. Replace the `FayaStoreContext` mutations with calls to `fayaApi.*` when `USE_LIVE_API` is `true` (e.g., streaming downloads from `fayaApi.getPublicationDownloadUrl(id)` and authenticating via `fayaApi.login()` / `fayaApi.me()`).

## Reference Assets Used

Selected authentic field photos were copied (and optimized for fast web loading, originals untouched) from `C:\Users\Shinobi\Desktop\FAYA Picture Folder` into `public/images/`.
