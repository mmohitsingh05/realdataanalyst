# Real Data Analyst

A job board for data analyst roles across India — entry-level, internships, remote, and full-time positions with salary comparison.

**Live:** [realdataanalyst.com](https://realdataanalyst.com)

## Features

- **Job listings** — normal jobs (company info + apply link) and premium/community jobs (Telegram community access)
- **Filters** — location, work mode, experience, salary band, skills, job type
- **Search** — instant client-side keyword search across title, company, location, skills
- **SEO facet pages** — auto-generated landing pages for every location, skill, and work mode value
- **Multilingual** — English, with locale-aware routing (extensible to Hindi)
- **Premium community** — curated jobs via a private Telegram group (no job descriptions exposed in HTML/JSON-LD)

## Tech Stack

- **[Astro 7](https://astro.build/)** — static site generation, content collections, zero client JS by default
- **[Tailwind CSS v4](https://tailwindcss.com/)** — CSS-first config via `@tailwindcss/vite` plugin
- **[React 19](https://react.dev/)** + **[Framer Motion](https://www.framer.com/motion/)** — used sparingly for interactive islands (filters, animations)
- **[TypeScript](https://www.typescriptlang.org/)** — strict mode, full type coverage
- **[Zod](https://zod.dev/)** — build-time validation for job content collections

## Project Structure

```text
realdataanalyst.com/
├── public/              # Static assets (favicon, logo, OG image, robots.txt)
├── src/
│   ├── components/      # Astro + React components (Header, Footer, JobCard, Filters)
│   ├── content/
│   │   ├── config.ts    # Content collection schema (Zod)
│   │   └── jobs/        # Job JSON files (normal + premium)
│   ├── data/
│   │   └── types.ts     # TypeScript interfaces
│   ├── layouts/         # Base layout
│   ├── lib/
│   │   └── jobs.ts      # Job queries, filtering, facet helpers
│   ├── pages/           # Routes (home, jobs, facets, premium, about, etc.)
│   ├── styles/
│   │   └── global.css   # Tailwind imports + design tokens
│   └── config.ts        # Site metadata (name, URL, contact)
├── scripts/             # Build-time scripts (SEO, sitemap)
├── package.json
├── astro.config.mjs
└── tsconfig.json
```

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Install dependencies                             |
| `npm run dev`             | Start dev server at `localhost:4321`             |
| `npm run build`           | Build production site to `./dist/`               |
| `npm run preview`         | Preview production build locally                 |
| `npm run astro`           | Run CLI commands (`astro add`, `astro check`)    |

### Astro background dev server

```sh
astro dev --background   # Start in background
astro dev stop           # Stop
astro dev status         # Check status
astro dev logs           # View logs
```

## Data Model

Jobs are stored as static JSON content collections with two types:

- **Normal jobs** — include company name and apply URL (links directly to the company's ATS)
- **Premium jobs** — no company name exposed; users join the Telegram community to unlock details

Both types share a unified schema: `title`, `location`, `workMode`, `experience`, `salary`, `skills`, `jobType`.

## SEO

- Static generation — every job and facet page is real crawlable HTML
- `JobPosting` JSON-LD schema on detail pages
- `@astrojs/sitemap` auto-generates sitemap
- Facet landing pages (`/jobs/location/bengaluru`, `/jobs/skill/sql`, `/jobs/work-mode/remote`) for long-tail search
- Unique meta titles/descriptions per page

## Deployment

Built for **Cloudflare Pages** (zero-config static deployment).

```sh
npm run build
# Deploy the ./dist folder to Cloudflare Pages
```

## License

Private — all rights reserved.
