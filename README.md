# Personal Wardrobe OS

A personal, mobile-first wardrobe system for a 23-year-old Indian professional moving into corporate finance.

## Project status

- [x] Phase 1 — research and wardrobe direction
- [x] Phase 1 — Delhi/Mumbai all-season layering and outfit-engine requirements
- [x] Phase 1 — user review of direction
- [x] Phase 2 — master catalogue and outfit library draft
- [ ] Phase 2 — user approval
- [x] Phase 3 — React / TypeScript / Vite PWA foundation
- [ ] Phase 3 — persistence, authentication and cloud sync
- [ ] Phase 3 — shopping links, budgets, export and settings
- [ ] Phase 4 — Supabase, Cloudflare Pages and deployment documentation

The current research brief is in [research/phase-1-wardrobe-research.md](research/phase-1-wardrobe-research.md). The approval draft is in [data/wardrobe-catalogue.json](data/wardrobe-catalogue.json) and [data/outfit-library.json](data/outfit-library.json). The future app will contain the research and its source links alongside the catalogue, rather than leaving it as a separate document.

The active winter recommendation is a deliberately small [seven-look rotation](research/winter-rotation-rationale.md). The prior generated outfit library is retained at `data/outfit-library-generated-archive.json` for reference, but is no longer shown in the app.

## Privacy decision

The wardrobe will be managed without personal or clothing-photo uploads. Ownership is recorded through text statuses: owned, missing, partly owned and not interested. Personal photos are optional and are not needed to use the system.
