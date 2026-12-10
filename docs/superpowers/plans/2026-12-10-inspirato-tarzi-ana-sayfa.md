# Inspirato Tarzı Ana Sayfa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the home page and the shared chrome (tokens, buttons, header, footer, villa card) in Inspirato's layout language using the client's colors.

**Architecture:** A new stylesheet `src/styles/club.css`, imported after `index.css`, holds the new design layer (overrides for shared components + new home sections) so the 3,700-line `index.css` is not rewritten. `Home.tsx` is restructured; a small `AnnouncementBar` and `VillaRail` component are added. New copy lives in `tr.ts`/`en.ts` (`en` is typed against `tr`, so missing keys fail the build).

**Tech Stack:** React 19, TypeScript, Vite, plain CSS. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-10-inspirato-tarzi-ana-sayfa-design.md`

## Global Constraints
- Colors: white `#FFFFFF`; light beige `--cream` `#F4EFE6`; anthracite `#1C1D1F` for text and filled pill buttons; gold `--gold-ink` `#7F6334` on light, `--gold` `#B8975A` on dark; smoke `#2E3033` bands.
- Headings Cormorant Garamond weight 300 (+ 300 italic for the accent word); body Manrope. Add `0,300` and `1,300` to the Google Fonts URL in `index.html`.
- No Inspirato logo, fonts, copy, photos or name anywhere in the site.
- No invented villa facts or prices; demo notices stay.
- TR and EN both complete; mobile-first (375 px must look right).
- Media paths only through `asset()` in `src/data/media.ts`.

## Review Focus
- Long EN strings (e.g. hero title) wrapping at 375 px without overflow → checked in Task 5 overflow script.
- Header over the hero vs. scrolled (white) state on every page, including member pages → Task 5 visits all routes.
- Villa rail arrow buttons at the ends (disabled/hidden when nothing more to scroll) and keyboard focus → Task 3 manual check.
- Pages not redesigned (packages, villa detail, member panel) still readable with new button/header styles → Task 5 screenshots.
- `prefers-reduced-motion` users still see the hero video (global rule disables CSS animation only) → Task 5.

---

### Task 1: Design tokens, fonts, buttons, header, announcement bar

**Files:**
- Create: `src/styles/club.css`, `src/components/AnnouncementBar.tsx`
- Modify: `src/main.tsx` (import `./styles/club.css` after `./index.css`), `index.html` (font weights), `src/App.tsx` (render `<AnnouncementBar />` above `<Header />` on all pages), `src/components/Header.tsx` (add "Bilgi Al" filled pill next to "Üye Girişi" on desktop), `src/i18n/tr.ts`, `src/i18n/en.ts`

**Interfaces:**
- Produces: `AnnouncementBar(): JSX.Element`; CSS classes `.btn-pill` (base pill), `.btn-ink` (anthracite filled), `.btn-white` (white filled, ink text), `.btn-line` (outlined); `.label` (small caps eyebrow, gold-ink); `.display` (Cormorant 300 large); i18n keys `t.announce.text`, `t.announce.cta`, `t.nav.inquiryShort`.

- [ ] Step 1: Add i18n keys — TR `announce: { text: 'Kulübün ilk koleksiyonu Kalkan’da', cta: 'Paketleri inceleyin' }`, `nav.inquiryShort: 'Bilgi Al'`; EN `announce: { text: 'The club’s first collection is in Kalkan', cta: 'Explore memberships' }`, `nav.inquiryShort: 'Enquire'`.
- [ ] Step 2: Implement AnnouncementBar (anthracite bar, 36–40 px, centered small text + link to `/paketler` with arrow) and pill button classes, header restyle: transparent over hero with white text; `.is-solid` → white background, anthracite text, hairline bottom border; nav links uppercase 12 px, letter-spacing .14em.
- [ ] Step 3: Run `npm run build` → expect `✓ built`; `npx oxlint src` → 0 errors.
- [ ] Step 4: Commit `Ortak görünüm: renkler, oval düğmeler, üst menü ve duyuru şeridi`.

### Task 2: Hero, editorial split, club promise

**Files:**
- Modify: `src/pages/Home.tsx` (hero + sections 4–5), `src/styles/club.css`, `src/i18n/tr.ts`, `src/i18n/en.ts`

**Interfaces:**
- Consumes: `.btn-pill .btn-white`, `.btn-pill .btn-ink`, `.label`, `.display` (Task 1).
- Produces: i18n `t.home.heroLine` (single-line title), `t.home.storyTitle` `{ before: string; accent: string; after: string }`, `t.home.storyText`, `t.home.storyCta`, `t.home.promiseEyebrow`, `t.home.promiseTitle`.

- [ ] Step 1: Copy — TR `heroLine: 'Villanız. Tatiliniz. Kulübünüz.'`, `storyTitle: { before: 'Tatil, bir ', accent: 'ayrıcalık', after: ' olarak.' }`, `storyText`: two sentences from existing intro meaning (5 yıl, her yıl ayrılmış haftalar, kiralama değil), `storyCta: 'Üyelik hakkında'` → `/nasil-calisir`, `promiseEyebrow: 'Kulübün vaadi'`, `promiseTitle: 'Her yıl aynı özen, aynı villalar, aynı güven.'`; EN equivalents.
- [ ] Step 2: Hero: video stays; centered `h1.display` (clamp ~44–84 px), one `.btn-white` "Paketleri İncele", round scroll button (`a[href="#hikaye"]`) bottom center; remove left text block, second button, signature. Darken with a flat 25–35 % overlay for legibility.
- [ ] Step 3: Editorial split (`#hikaye`): two columns ≥ 900 px (text left, collage right), stacked on mobile; collage = `villa-103.jpg` large + `villa-101.jpg` smaller offset overlapping (absolute, ~55 % width) via existing `villaMedia`/`sharedMedia` items.
- [ ] Step 4: Promise: centered label + title; three columns from existing `t.home.pillars` each with a thin-line SVG icon (calendar, sun, key) added to `Icons.tsx` as `IconCalendarLine`, `IconSunLine`, `IconKeyLine`.
- [ ] Step 5: `npm run build` ✓, oxlint 0 errors. Commit `Ana sayfa: açılış, hikâye ve vaat bölümleri`.

### Task 3: Villa rail with tall cards

**Files:**
- Create: `src/components/VillaRail.tsx`
- Modify: `src/components/Blocks.tsx` (`VillaCard` gains `variant?: 'overlay'`), `src/pages/Home.tsx`, `src/styles/club.css`, i18n (`t.home.prev`, `t.home.next`)

**Interfaces:**
- Produces: `VillaRail({ villas }: { villas: Villa[] }): JSX.Element`; `VillaCard({ villa, index, variant })` — `variant='overlay'` renders name + location over the bottom of a 3:4 image with gradient, spec icons row and "İncele" on a bottom line; default variant unchanged for other pages.

- [ ] Step 1: Implement rail: horizontal `scroll-snap` list; card width ~ 30 % desktop / 82 % mobile; prev/next round buttons scroll by one card width; buttons `disabled` at start/end (track with `scroll` listener); `aria-label` from i18n.
- [ ] Step 2: Section header centered: existing `villasTitle` + `villasText`, "Tüm villalar" text link.
- [ ] Step 3: Manual check in dev server: arrows move, disable at ends, Tab focuses cards and buttons.
- [ ] Step 4: build ✓, oxlint 0 errors. Commit `Ana sayfa: uzun villa kartlarıyla kaydırmalı villa dizisi`.

### Task 4: Packages, steps band, vision split, footer

**Files:**
- Modify: `src/pages/Home.tsx`, `src/components/Footer.tsx`, `src/styles/club.css`, i18n (`t.footer.title`, `t.footer.colClub`, `t.footer.colMember`, `t.footer.colHelp`, `t.footer.colLang`)

- [ ] Step 1: Packages on white with beige cards: Silver beige, Gold beige + gold top rule and gold numerals, Premium smoke `#2E3033` with gold numerals and light text; pill CTAs; keep `PackageCard` markup, restyle via `.home-packages` scope.
- [ ] Step 2: Steps: smoke band, 4 steps in one row ≥ 1024 px (2×2 tablet, stacked mobile), thin gold numerals, existing `t.how.steps`.
- [ ] Step 3: Vision: mirror of editorial split (image left: `villa-105.jpg`; text right with destinations list + fine print).
- [ ] Step 4: Footer: white, large `.display` title (TR `'Kulüp hakkında her şey'`, EN `'Everything about the club'`), 4 columns with `.label` headings (Kulüp: villalar, paketler, nasıl çalışır; Üyelik: üye girişi, bilgi talebi; İletişim: pending text; Dil: TR/EN switch), bottom row © + demo badge. Remove the old CTA band from Home (footer title replaces it) — keep one "Bilgi Talep Et" pill in the footer.
- [ ] Step 5: build ✓, oxlint 0 errors. Commit `Ana sayfa: paketler, süreç, vizyon ve yeni alt bilgi`.

### Task 5: Verification

- [ ] Step 1: Pages-style build: `GITHUB_ACTIONS=true npx vite build --outDir <scratch>/pagesbuild --emptyOutDir` and `vite preview` under `/bd-private-villa-club-preview/`.
- [ ] Step 2: Screenshots 1440×900 and 375×812 of the home page top-to-bottom, TR and EN.
- [ ] Step 3: Script: for every route (`/`, `/villalar`, `/villalar/101`, `/paketler`, `/nasil-calisir`, `/bilgi-talebi`, `/uye`, `/uye/panel`) at 375 and 1440: `document.documentElement.scrollWidth <= innerWidth`, no console errors, header readable (solid state white).
- [ ] Step 4: Show the user the local preview; do not open/merge a PR to `main` until they approve.
