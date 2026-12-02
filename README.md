# Site Directory

A personal directory of websites, services, and experiments hosted at [sites.hhajae.com](https://sites.hhajae.com).

## Features

- **Single Source of Truth:** All public sites, categories, and Tree View hierarchy are driven by `src/data/sites.json`.
- **Build-Time Validation:** Validates site schema, `https://` URLs, categories, Lucide icon names, and local icon assets on build.
- **Grid & Tree Views:** Supports flattened Grid View and explicit Tree View with real-time search, category/status filters, and URL query synchronization.
- **Static Icon Inlining:** Resolves referenced Lucide icons from `lucide-static` at build time and supports local custom SVG/image icons under `public/icons/`.
- **Monochrome Theme:** Light, Dark, and System theme modes with `localStorage` persistence and no-FOUC initial load.

## Tech Stack

- [Astro](https://astro.build/) (static output)
- [Tailwind CSS v4](https://tailwindcss.com/)
- TypeScript
- [lucide-static](https://lucide.dev/)
- `pnpm`

## Managing Sites

To add, edit, or reorganize sites, update `src/data/sites.json`. If a site uses a custom icon, place the SVG or image file in `public/icons/` and reference it with a leading `/` (for example, `/icons/mdlogger.svg`).

## Development

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm check
```
