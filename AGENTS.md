# Agent Instructions

Project-specific rules and conventions for AI agents working in this repository.

## 1. Repository & Branching

- **GitHub Repository:** `https://github.com/dusten45/sitemap` (Private)
- **Domain:** `sites.hhajae.com`
- **Primary / Production Branch:** `main`
- **Security:** Never commit secrets, API keys, credentials, `.env` files, or private personal information not intended for publication. Never add private or unlisted websites to `src/data/sites.json` or emit them into `dist/`.

## 2. Git Commit Rules (Mandatory)

### Message Format
- Write all commit messages in **English**.
- Write **header only** — do **not** include a commit body or footer unless explicitly requested by the user.
- Follow **Conventional Commits 1.0.0** using `<type>: <description>` (colon followed by a single space):

```text
<type>: <description>
```

### Allowed `<type>` Tags
- `feat` — New user-facing feature or capability
- `fix` — Bug fix
- `docs` — Documentation-only changes (`README.md`, `prd.md`, `AGENTS.md`, etc.)
- `style` — Formatting, whitespace, or non-behavioral styling tweaks
- `refactor` — Code restructuring without changing external behavior
- `perf` — Performance optimization
- `test` — Adding or updating tests
- `build` — Build system, bundler, or dependency changes
- `ci` — CI/CD or deployment pipeline configuration
- `chore` — Tooling, project setup, sample data, or general maintenance
- `revert` — Reverting a previous commit

### Subject Line (`<description>`) Rules
- Use the **imperative, present tense** (e.g., `add`, `fix`, `update` — not `added`, `adds`, or `adding`).
- Start with a **lowercase** letter immediately after `: `.
- Do **not** end with a trailing period (`.`).
- Keep it concise: aim for **50 characters or fewer** (hard limit: 72 characters).

### Commit Granularity (Atomic Commits)
- **Never** lump multiple unrelated features or tasks into one large commit.
- Split commits cleanly by **feature or logical unit of work** so every commit has a single clear responsibility and clean diff.

### Good Examples
```text
feat: add monochrome theme tokens and base layout
fix: preserve tree collapse state after clearing filters
docs: update agent instructions for site directory
chore: add sample sites data and local icon asset
```

## 3. Minimal Testing & Verification Policy (Mandatory)

- **Minimize test code:** Do **not** write unit tests, integration tests, or automated test suites unless explicitly requested by the user. Keep test code to near zero.
- **Minimize verification and checking:** Do **not** run repetitive verification passes, extra audit checks, or unnecessary build/check loops. The owner reviews the output directly and decides whether anything needs fixing.
- Keep scripts and workflow simple; do not add extra verification tooling beyond what is explicitly requested.
- Note: **Build-time data validation** of `src/data/sites.json` is a core product requirement (PRD §5.4) and is distinct from automated test suites.

## 4. Architecture & Project Guardrails

- Follow `prd.md` as the source of truth for product behavior and content contracts.
- **Stack:** Astro (static output), Tailwind CSS v4 (`@tailwindcss/vite` + CSS variables), `pnpm`, TypeScript (`strict`), `lucide-static` (build-time static SVG lookup), and vanilla TypeScript for client interactivity.
- **Design System:**
  - Light mode: `#FFFFFF` background / `#000000` text (monochrome)
  - Soft dark mode: `#0A0A0A` background / `#F5F5F5` text
  - Theme modes: Light / Dark / System (`localStorage` persistence + synchronous inline script in `<head>` to prevent FOUC)
  - Fonts: Geist Sans (`@fontsource-variable/geist`) + JetBrains Mono (`@fontsource-variable/jetbrains-mono`, used for domains); use locally installed Pretendard or system fonts for Korean glyphs.
  - Primary language: English UI (`<html lang="en">`)
  - Accessibility & links: no nested `<a>` tags in site cards (use the Stretched Link pattern); use `target="_blank" rel="noopener noreferrer"` on all external links; pair status colors with text badges and keep `archived` muted styles at accessible contrast.
- **Data SSOT & Build-Time Validation:**
  - Keep `src/data/sites.json` as the single source of truth for all public websites, categories (derived in DFS preorder), and explicit Tree View hierarchy. Never infer hierarchy by parsing URLs.
  - **True SSOT for Lucide icons:** Resolve Lucide icon names dynamically from `lucide-static` at build time and inline only the icons actually referenced in `src/data/sites.json` (fallback: `"globe"`). Adding a new Lucide icon to `sites.json` must never require editing a manual icon import list or mapping table, the full icon library must never be bundled on the client, and external `http://`/`https://` icon URLs are prohibited.
  - Validate `src/data/sites.json` and local `/icons/...` assets under `public/` at build time per PRD §5.4, failing the build on missing or empty required fields, empty group-only nodes (`children` required when `site` is omitted), invalid or duplicate normalized `https://` URLs, invalid `githubUrl`, categories with leading/trailing whitespace, reserved `"All"` (case-insensitive), case-insensitive duplicate categories, nonexistent Lucide icon names, or missing local icon files.
  - Keep `src/data/sites.json` public-only; never list private sites.
- **Client State & Anti-Over-Engineering:**
  - **Separate tree collapse states:** Keep the user's manual Tree View collapse state separate from auto-expanded ancestor paths during active search/filtering so clearing search and filters restores the pre-filter collapse state.
  - Sync view mode, search query, category, and status with URL query parameters via `history.replaceState` (omitting default values).
  - **Avoid over-engineering:** Do not introduce frontend UI frameworks, state management libraries, schema libraries, backends, databases, or external API calls (no GitHub API, analytics, or live uptime checks).
