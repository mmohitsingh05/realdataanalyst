# Real Data Analyst — Build Plan

Domain: realdataanalyst.com
Stack: Astro.js + Tailwind CSS v4 + Framer Motion + 2 static JSON files (no backend/CMS/DB)
Mode: Planning only — nothing has been implemented yet. This doc is the source of truth before code is written.

---

## 0. ⚠️ Blockers before implementation can start

I inspected the sandbox for your project and could not find either file:

- **Astro project**: not uploaded — `/mnt/user-data/uploads/` is empty, so I have no `astro.config.mjs`, `package.json`, folder structure, or existing components to inspect.
- **`DESIGN.md`**: not present anywhere on disk.

Everything below is written so it can be dropped into your real project, but two things are placeholder/assumed and need your confirmation before I write code:

1. **Upload the initialized Astro project** (zip it or share the repo) so I can check the Astro version, integrations already installed (`@astrojs/tailwind` vs Tailwind v4's Vite plugin, `@astrojs/sitemap`, any i18n config already scaffolded), and folder conventions.
2. **Upload `DESIGN.md`** — this plan assumes it contains brand colors, typography, spacing scale, and component tone. Until I see it, the "UI/Component Plan" section below is a minimal, neutral placeholder, not final.

Also confirm two product decisions (marked ❓ inline below) — languages for multilingual, and premium CTA copy/Telegram handle.

---

## 1. Competitor Research — dataanalyst.com

Researched live (Aug 2026). Key structural findings:

**Nav / IA:** Home, Courses, About, Blog, Companies, Salaries, Contact, "Post a job" CTA. Heavy content marketing layer (blog, salary guides, interviews) wrapped around a fairly thin job board.

**Homepage:** Hero → "Featured jobs" (sponsored) → "Latest jobs" list with an inline filter bar (Country, Workplace, Industry, Experience — dropdowns) → education/blog section → newsletter capture (exit-intent popup + inline forms, shown twice).

**Job card / list item fields:** title, company (name+logo), country, city/state, workplace (remote/hybrid/onsite), experience band, industry, salary range, "Published <date>". No skills, no job-type (contract/FT) shown at list level.

**Job detail page (`/job/[slug]`):** company logo/banner, title, "Key information" block (country, city, workplace, employment type, experience, industry, salary), **big "Apply now" button that deep-links straight to the company's own ATS** (Greenhouse etc.) with a `gh_src=DataAnalyst.com` UTM-style param, then a text summary, full JD, requirements, comp/benefits, a repeated "please mention you found this on DataAnalyst.com" nudge, related company card, and a "Featured jobs" carousel at the bottom.

**Filtering:** Simple dropdown filters (not checkboxes/multi-select), country/workplace/experience/industry only — **no skills filter, no salary range filter, no job-type filter, no keyword search box visible on homepage.**

**Taxonomy pages for SEO (this is their biggest SEO play):** they generate a static page per facet value — `/workplace/remote`, `/job-experience/entry-level-data-analyst-jobs`, `/industry/tech`, and **one page per US state** (`/states/california` … all 50 + D.C. + remote), all linked from the footer. This is a huge internal-linking / long-tail SEO net.

**Other:** `/companies` directory, `/data-analyst-salary` guide, `/blog` with market-overview and "my career journey" interview posts, newsletter popup gating content, "Post a job" monetization, sister-site cross-link to businessanalyst.com.

### What we will deliberately NOT copy
Their visual design, logo, color system, card layout, popup-heavy UX, or content (all copy/imagery is theirs). We're taking the **information architecture pattern**, not the execution.

### Where Real Data Analyst can simply be better

| Gap in competitor | What we do instead |
|---|---|
| No skills filter | Skills is a first-class filter (multi-select chips) on both job types — this is the #1 thing analysts actually search by |
| No salary range filter | Range slider / min-salary filter, since salary is in our schema for both JSON files |
| No job-type filter surfaced on list | Job type (Full-time/Contract/Internship) as a filter, not just detail-page text |
| No visible search/keyword box | Prominent instant client-side search (title + skills + location) above the fold |
| Newsletter popups interrupting browsing | Zero popups/modals — premium CTA is a static, honest inline card, not an interstitial |
| Mixes free + sponsored jobs with no distinction of "type" | Clear, always-visible Normal vs Premium/Community badge so users know what they're getting before they click |
| Heavy content marketing (blog/interviews) diluting the core job-search job-to-be-done | Stay minimal: job board does one thing well; no blog/CMS in v1 (can be added later without touching job data model) |
| Single-market (US) | Built multilingual + location-agnostic from day one (schema has free-text `location`, not a fixed US-state enum) |
| Slow-ish Webflow site, popups, many third-party embeds | Static Astro output, zero client JS by default, islands only where interaction is needed → near-instant loads |
| SEO relies on 50+ manually-implied state pages | We replicate the *pattern* (facet landing pages) generatively from whatever values actually exist in our JSON — no dead/empty pages, no manual upkeep |

---

## 2. Information Architecture / Sitemap

```
/                          Home — hero, search bar, filter bar, job list (paginated/infinite), stats
/jobs/                     Full job listing (same list, canonical filterable URL; "/" can redirect or mirror this)
/jobs/[slug]/              Job detail — SAME route pattern for normal + premium jobs
/jobs/location/[location]/     Facet landing page (SEO) — e.g. /jobs/location/bengaluru/
/jobs/skill/[skill]/           Facet landing page — e.g. /jobs/skill/sql/
/jobs/type/[job-type]/         Facet landing page — e.g. /jobs/type/remote/  (or fold into work-mode facet)
/premium/                  What is the Premium Community, how it works, Telegram CTA (single honest page, no dark patterns)
/about/                    Short about page
/[lang]/...                 Same tree mirrored per locale (see §6)
/sitemap-index.xml         Auto (astro-sitemap)
/robots.txt
404.astro
```

Facet pages are **generated at build time** from whatever distinct `location` / `skills` / `workMode` values actually appear in the two JSON files (via `getStaticPaths`), so there's never an empty/thin page — directly fixes the competitor's "50 near-empty state pages" weakness while keeping the same long-tail SEO benefit.

---

## 3. Data Model (the 2 static JSON files)

Both files live in `src/data/` (or `src/content/` if we use an Astro Content Collection with a Zod schema for build-time validation — recommended, see §3.3). Both share the **same route** `/jobs/[slug]/`, so `slug` must be globally unique across both files and both are merged into one lookup at build time.

### 3.1 `src/data/normal-jobs.json`

```json
[
  {
    "slug": "data-analyst-swiggy-bengaluru",
    "title": "Data Analyst",
    "type": "normal",
    "companyName": "Swiggy",
    "companyUrl": "https://careers.swiggy.com/job/12345",
    "location": "Bengaluru, India",
    "workMode": "hybrid",
    "experience": "1-3 years",
    "salary": { "min": 700000, "max": 1000000, "currency": "INR", "period": "year" },
    "skills": ["SQL", "Excel", "Power BI", "Python"],
    "jobType": "full-time"
  }
]
```

Fields, exactly per your spec (no description, no post date):
- `slug` (string, unique, kebab-case) — used for the `/jobs/[slug]/` route
- `title` (string)
- `type`: `"normal"` — constant, used for badge + filtering + to know which JSON a slug came from
- `companyName` (string)
- `companyUrl` (string, absolute URL) — outbound "Apply" link
- `location` (string, free text — city, country or "Remote")
- `workMode`: `"remote" | "hybrid" | "onsite"`
- `experience` (string, normalized band e.g. `"0-1"`, `"1-3"`, `"3-5"`, `"5+"` — see §5 note on normalizing this for filtering)
- `salary`: `{ min, max, currency, period }` (structured, not a string — needed for a working range filter + JobPosting SEO schema)
- `skills` (string array)
- `jobType`: `"full-time" | "part-time" | "contract" | "internship"`

### 3.2 `src/data/paid-community-jobs.json`

```json
[
  {
    "slug": "senior-data-analyst-fintech-remote-3f9a",
    "title": "Senior Data Analyst",
    "type": "premium",
    "location": "Remote (India)",
    "workMode": "remote",
    "experience": "3-5 years",
    "salary": { "min": 1800000, "max": 2500000, "currency": "INR", "period": "year" },
    "skills": ["SQL", "Python", "Tableau", "A/B Testing"],
    "jobType": "full-time",
    "premium": true
  }
]
```

Exactly per your spec — **no** `companyName`, **no** `companyUrl`, **no** description, **no** post date:
- Same shared fields as above (`slug`, `title`, `location`, `workMode`, `experience`, `salary`, `skills`, `jobType`)
- `type`: `"premium"` (constant)
- `premium`: `true` (redundant-but-explicit flag kept for simple filter logic / future-proofing if premium jobs are ever added to the same array)
- Slug gets a short random suffix by convention (e.g. `-3f9a`) purely so guessable slugs can't be reverse-engineered into a company name — content itself already has nothing identifying.

### 3.3 Build-time validation

Define both as an Astro **Content Collection** with a `zod` schema (`src/content/config.ts`), even though they're plain JSON — this gives compile-time errors if a future JSON entry is missing a field or has a bad enum value, at zero runtime cost (validated at build, stripped after). Falls back to a plain `import jobs from '../data/normal-jobs.json'` if you'd rather keep it simpler — flagged as an open choice in §9.

### 3.4 Merge layer

A single `src/lib/jobs.ts` exposes:
- `getAllJobs()` → normalized array of both types with a unified shape (`isPremium: boolean`, `companyName`/`companyUrl` optional/undefined on premium)
- `getJobBySlug(slug)`
- `getFacetValues('skills' | 'location' | 'workMode' | ...)` for `getStaticPaths` on facet pages

This is the only place that knows about two files — everything downstream (pages, components, filters) treats jobs as one list.

---

## 4. Routing detail: shared `/jobs/[slug]/` for both types

`src/pages/jobs/[slug].astro`:
1. `getStaticPaths()` returns one path per slug from **both** files (merged, pre-checked for uniqueness at build time — throw a build error on collision).
2. Page fetches the job by slug, checks `job.type`.
3. Renders a **shared layout shell** (title, location, workMode, experience, salary, skills, jobType, badge) and then branches only the bottom action area:
   - `normal` → "Apply on company site" button → `companyUrl` (`rel="nofollow noopener"`, opens new tab)
   - `premium` → basic info shown identically, then a **"🔒 Join Premium Community to Unlock"** card: short honest copy, single CTA button → your public Telegram profile link (`rel="nofollow noopener"`). No company name, no group link, no description anywhere in HTML/JSON — nothing to leak via view-source.

This satisfies "same URL structure for both job types" while keeping the premium data genuinely minimal — the privacy requirement is enforced at the **data layer** (the JSON simply never contains the sensitive fields), not just hidden in the UI, so it can't leak via view-source or JSON-LD.

---

## 5. Filters

**Filters required:** location, work mode, experience, salary, skills, job type, normal/premium.

- **Mechanism:** 100% client-side over the pre-rendered static job list (small dataset, no backend) — an Astro island (single Preact/vanilla-JS component, not full React, to stay lightweight) hydrates on the listing page only.
- **State → URL:** filters mirrored into query params (`?location=bengaluru&mode=remote&skill=sql,python&type=premium`) so results are shareable/bookmarkable and crawlable variants exist via the facet pages in §2.
- **Filter types:**
  - Location → searchable dropdown/typeahead (free-text field, so dedupe near-duplicates at build time, e.g. case/whitespace normalization)
  - Work mode → single-select chips: Remote / Hybrid / Onsite
  - Experience → normalized bands, single or range-select: `0-1 / 1-3 / 3-5 / 5+` (raw `experience` strings in JSON should already follow this small fixed vocabulary so filtering doesn't need fuzzy parsing — flagged in §9 as a data-entry convention to lock in)
  - Salary → min-salary slider or preset bands (needs `salary.min`/`salary.max` normalized to one currency for comparison — see §9 on multi-currency)
  - Skills → multi-select chips/typeahead, AND logic optional, default OR
  - Job type → Full-time / Part-time / Contract / Internship chips
  - Normal/Premium → toggle or segmented control, also visible as a badge on every card regardless of filter state
- **Perf:** filtering runs on the already-downloaded JSON in-browser (no re-fetch), debounced search input, results count updates live, empty-state message when a filter combo has 0 matches.

---

## 6. Multilingual

❓ Needs your input: which languages besides English (Hindi is the obvious first given your Hinglish audience — confirm)?

- Astro's built-in i18n routing (`i18n` config in `astro.config.mjs`) — `defaultLocale: 'en'`, additional locales as subpaths (`/hi/jobs/...`) rather than separate domains/subdomains, simplest for a static site + best for one sitemap.
- **UI strings** (nav, filter labels, buttons, empty states) → translated via small JSON dictionaries per locale (`src/i18n/en.json`, `src/i18n/hi.json`), loaded through a tiny `t()` helper — no heavy i18n library needed for this scope.
- **Job content itself** stays in one language (English, since titles/skills/company names are proper nouns / industry-standard English terms anyway) — only chrome/UI is translated. This avoids needing to duplicate the JSON per locale.
- `hreflang` alternate tags generated per page for SEO.
- Language switcher in header, persists choice via a cookie/localStorage read on client only (no layout shift, no blocking).

---

## 7. SEO Plan

- **Per-job JSON-LD**: `JobPosting` schema on every `/jobs/[slug]/` page (title, hiringOrganization for normal jobs only, jobLocation, employmentType, baseSalary, datePosted — note: since we're explicitly *not* storing a post date in the JSON, we'll either omit `datePosted`/`validThrough` from schema.org markup or set them at build time from git history / a separate non-content build timestamp, not shown to users — flagged in §9, since Google technically expects `datePosted` for JobPosting rich results).
- **Meta tags**: unique `<title>`/`<meta description>` per job (templated from title+location+salary, not duplicated boilerplate) and per facet page.
- **Static generation**: everything pre-rendered at build (`output: 'static'`), so every job/facet page is real crawlable HTML, no client-side-only rendering of content.
- **Sitemap**: `@astrojs/sitemap` integration, auto-includes all locales/jobs/facets.
- **robots.txt**: allow all, point to sitemap.
- **Canonical tags** on filtered list views pointing back to the clean `/jobs/` URL (filters shouldn't create duplicate-content canonicals).
- **Semantic HTML** (`<main>`, `<article>` per job card, proper heading hierarchy) + accessible filter controls (real `<button>`/`<label>`, ARIA where needed) — also a lightweight Core Web Vitals win.
- **Internal linking**: facet pages (§2) cross-link to each other and back to `/jobs/`, replicating the competitor's long-tail strategy without manual page upkeep.

---

## 8. Tech / Tooling Notes

- **Astro Docs MCP**: use during implementation to verify current APIs for `getStaticPaths`, Content Collections, `astro.config.mjs` i18n block, and the sitemap integration against whatever Astro version your initialized project is actually on (will confirm exact version once the project is uploaded — API shapes have changed across recent major versions).
- **Tailwind CSS v4**: per the v4 skill — CSS-first config via `@import "tailwindcss"` and `@theme` in a single CSS file (no `tailwind.config.js` needed unless we want JS-side theme tokens for reuse), Vite plugin (`@tailwindcss/vite`) rather than the old `@astrojs/tailwind` integration. Design tokens (colors, fonts, spacing) will come from `DESIGN.md` once available.
- **Framer Motion**: used sparingly and only inside client islands that already need JS (filter panel open/close, job card entrance stagger, mobile menu) — never as a blanket page-level wrapper, to keep this "minimal, fast, lightweight" per your brief. On a mostly-static site this should stay a small fraction of total JS shipped.
- **No extra dependencies** beyond: Astro, Tailwind v4 (+ Vite plugin), Framer Motion, `@astrojs/sitemap`, optionally `zod` (bundled with Astro Content Collections already) and a tiny fuzzy-search lib only if plain `.includes()` search feels insufficient once real data is in — default to zero-dependency search first.

---

## 9. Open questions / assumptions to confirm before coding

1. **DESIGN.md not found** — please upload it (see §0). Until then, UI plan stays intentionally generic (no specific palette/type choices committed here).
2. **Astro project not found** — please upload/share it so I can confirm Astro version + any scaffolding already in place, instead of me assuming a fresh `npm create astro@latest` baseline.
3. **Languages for multilingual** — confirm English + Hindi, or others?
4. **Premium CTA copy + your public Telegram profile URL** — need the actual link to wire the button.
5. **Currency handling** — will all jobs be INR, or do we need multi-currency salary filtering (affects whether the salary filter needs an FX conversion step)?
6. **`experience` band vocabulary** — propose locking to `0-1 / 1-3 / 3-5 / 5+` years for both JSON files so the filter logic is a simple exact-match rather than fuzzy string parsing — confirm or adjust bands.
7. **JobPosting `datePosted` for SEO** — since post date is deliberately excluded from the JSON (per your spec), confirm whether to (a) omit it from JSON-LD entirely (safe, just forgoes some Google Jobs rich-result eligibility), or (b) stamp a build-time date silently for schema purposes only, not shown in UI.
8. **Content Collections vs plain JSON import** (§3.3) — recommend Content Collections with Zod validation; confirm you're fine with that vs. a simpler raw import.
9. **Job count expectations** — roughly how many jobs at launch, in each file? (Affects whether pagination or a single infinite list is the right call on `/jobs/`.)

---

## 10. Implementation Phases (once blockers in §0/§9 are resolved)

1. **Foundation** — confirm Astro version via MCP docs, wire Tailwind v4 + Vite plugin, drop in `DESIGN.md` tokens, set up i18n config, base `Layout.astro` (header/footer/nav, lang switcher).
2. **Data layer** — create both JSON files with a handful of realistic seed jobs, Content Collection schema, `src/lib/jobs.ts` merge/query helpers.
3. **Listing page** — job card component (badge for normal/premium), filter island (Framer Motion for open/close only), search box, empty state.
4. **Detail page** — shared `[slug].astro`, branch for normal vs premium action area, JSON-LD, meta tags.
5. **Facet pages** — `getStaticPaths` for location/skill/work-mode, thin templated intro copy + filtered list reuse.
6. **Premium page + Telegram CTA**, About page.
7. **SEO pass** — sitemap, robots.txt, canonical tags, hreflang, OG images.
8. **Perf/QA pass** — Lighthouse check, verify zero unnecessary JS on non-interactive pages, responsive check, a11y check.
9. **Deploy** (Cloudflare Pages, matching your other projects' stack, unless you prefer otherwise).

---

*This file is a planning artifact only — no code has been written yet. Next step: answer §9 and upload the two files in §0, and I'll move into implementation.*