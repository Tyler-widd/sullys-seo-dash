# Sully's SEO Dash

A shareable local-SEO command center for **Sully's Heating & Air** (sullysheatingandair.com), benchmarked against five Utah HVAC competitors:

- Any Hour Services — anyhourservices.com
- At Your Service Pros — atyourservicepros.us
- Western Heating & Air — westernheatingair.com
- Paradise Heating and Air — getparadisehvac.com
- One Hour Heating & Air — onehourheatandair.com

**Live site:** https://tyler-widd.github.io/sullys-seo-dash/

Inspired by Clodix's research → plan → write → publish workflow, built around Sully's actual market and a live competitor audit.

## What's inside

| View | What it answers |
| --- | --- |
| **Overview** | Headline score, KPI gaps, pillar radar, leaderboard and the six P0 moves. |
| **Competitors** | Scorecards, pillar radar, competitor deep dives, content footprint by cluster and a 39-city local coverage matrix. |
| **Page Compare** | Head-to-head page comparison across nine topics (AC repair, furnace repair, AC/furnace install, maintenance, heat pumps, IAQ, emergency, Lehi local). |
| **Content Gaps** | 13 prioritised opportunities with evidence, demand signals, competitor proof and links into Content Studio. |
| **Content Studio** | Editable title/meta/slug with character counters, full brief, starter draft, copyable AI prompt, status tracking and Markdown/TXT export. |
| **Action Plan** | 16 moves across Days 0–30 / 31–60 / 61–90, persisted checklists, modeled score shift and guardrails. |

## Audit snapshot

Data collected **December 18, 2026**:

- **102 pages** fetched and parsed live: title, meta, H1/H2, canonical, robots, JSON-LD, content depth, images, links, FAQs.
- **Six XML sitemaps** parsed. Any Hour's child sitemap files returned 403 to the audit fetcher, so its total URL count is not scored; its local coverage was counted from the public service-area directory.
- **18 mobile lab speed tests** (3 pages per site): Chromium at 412×823, 4× CPU slowdown, 1.6 Mbps down / 750 Kbps up / 150 ms RTT, 9-second observation window.
- **39 target cities** checked against every sitemap for local page coverage.
- **Google Autocomplete** checked for 25+ HVAC seed queries (signals only — not search volume).
- **102 pages sampled** across six sites; missing pages are marked as gaps only where no dedicated page exists in the sitemap or navigation.

### Scoring (0–100)

| Pillar | Weight | How it is scored |
| --- | --- | --- |
| Content depth | 30% | Average words across six benchmark commercial topics (AC repair, furnace repair, AC install, furnace install, maintenance, heat pumps). Missing pages count as 0; 1,500 words = full marks. |
| Service & topic breadth | 20% | 10 key commercial page types; combined pages earn half credit. |
| Local coverage | 20% | 50% city-hub coverage of Sully's 39 target cities + 50% local depth (6 local pages per city = full marks). |
| On-page & technical | 20% | Canonicals, single H1, title/meta length, JSON-LD, LocalBusiness/HVACBusiness schema, Service schema, FAQPage coverage, breadcrumbs, viewport/lang, sitemap. |
| Speed & UX | 10% | LCP (40%), blocking time (35%), page weight (25%) from the mobile lab tests. |

**This is an on-page benchmark, not a Google ranking and not a traffic forecast.** It does not include backlinks, search volume, Google Business Profile performance, live rankings or Search Console data. No GSC or rank API is connected yet. The modeled 57.0 → 83.2 score is a planning scenario tied to the same formula, not a promise of results.

## Content Studio workflow

1. Pick a brief from the library (P0 → P2).
2. Edit the title tag (≤60 chars), meta description (≤160 chars) and slug. Counts turn red outside the recommended window.
3. Use **Brief** for angle, outline, FAQs, proof, internal links and schema.
4. Use **Draft starter** for a real intro + FAQs with section direction, or copy/download the Markdown.
5. Use **AI prompt** to copy a complete, guardrailed prompt for ChatGPT, Claude or Gemini.
6. Set a status (`Idea → Brief ready → Drafting → Ready for review → Published`). Edits and statuses save in `localStorage` per browser.

Prices, offers, reviews and rebate details are deliberately left as `[confirm with Chris]` placeholders. Do not publish guessed numbers.

## Local development

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run data       # rebuild src/data/audit.json from scripts/research snapshots + editorial.py (Python 3)
```

The app is a Vite + React + TypeScript single page. Navigation uses URL hashes, so every view is shareable, e.g.:

- `#overview`
- `#competitors`
- `#pages`
- `#gaps`
- `#studio/heat-pump`
- `#plan`

## Updating the live site

The public site is served from the `gh-pages` branch of `Tyler-widd/sullys-seo-dash` with a project base path of `/sullys-seo-dash/`.

```bash
./scripts/deploy.sh
```

The script builds with `VITE_BASE=/sullys-seo-dash/`, copies `dist/` into a temporary folder and force-pushes it to `gh-pages`. Source stays on `main`.

To refresh the audit numbers, update the snapshots in `scripts/research/` and/or the copy in `scripts/editorial.py`, run `npm run data`, then redeploy.

## Project structure

```
src/
  App.tsx                 hash routing, share/print, studio selection
  components/             sidebar/mobile/topbar chrome, radar chart, UI primitives
  views/                  Overview, Competitors, PageCompare, ContentGaps, ContentStudio, ActionPlan
  data/audit.json         generated audit dataset (the only data the app loads)
  data.ts, types.ts       typed accessors + design tokens
  lib/briefs.ts           starter draft + AI prompt builders
  lib/hooks.ts            localStorage, clipboard, download helpers
  styles.css              full design system + responsive + print styles
scripts/
  editorial.py            site narratives, topic copy, 13 opportunity briefs, 16 roadmap moves
  build_data.py           joins research snapshots + editorial copy → src/data/audit.json
  research/               crawl, sitemap, coverage, perf, score and autocomplete snapshots
  deploy.sh               build + publish to gh-pages
public/
  logos/                  locally hosted competitor + Sully's logos
```

## Notes & caveats

- Logos are used for identification/comparison; all trademarks belong to their owners.
- Sitemap URL counts are sitewide; One Hour and At Your Service Pros include other markets and adjacent trades, so raw totals are context only. Local coverage is market-adjusted to Sully's 39 cities.
- Speed numbers are throttled mobile **lab** measurements, not field Core Web Vitals. Google PageSpeed Insights API quota was exhausted at audit time, so the same Chromium lab methodology was used across all six sites.
- "Scoring methodology" at the bottom of each view jumps to the Competitors tab, where the full scoring weights and caveats are expandable at the bottom of the page.
