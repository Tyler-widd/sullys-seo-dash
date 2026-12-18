# Sully's SEO Dash

A shareable **search intelligence center** for **Sully's Heating & Air** (sullysheatingandair.com), benchmarked against five Utah HVAC competitors:

- Any Hour Services — anyhourservices.com
- At Your Service Pros — atyourservicepros.us
- Western Heating & Air — westernheatingair.com
- Paradise Heating and Air — getparadisehvac.com
- One Hour Heating & Air — onehourheatandair.com

**Live site:** https://tyler-widd.github.io/sullys-seo-dash/

Built after a v1 critique that content volume was over-weighted. The platform is deliberately **not an AI article factory**. It is organized around measuring what already works, fixing what doesn't, and publishing only where a real service or query gap exists.

## What's inside

| View | What it answers |
| --- | --- |
| **Overview** | Search-readiness score, headline gaps, radar, leaderboard and the first eight fix/brief moves. |
| **Search Console** | Import real GSC **Performance** and **Pages/Indexation** CSVs in the browser. Striking-distance queries (positions 5–20), CTR fixes, zero-click queries, query/page tables and 57-URL indexation coverage. Includes clearly labelled demo data + CSV templates. |
| **Technical Audit** | Full crawl of all 57 Sully sitemap URLs: 200 status, indexability, canonicals, H1s, title/meta lengths, duplicates, JSON-LD, inbound internal links, orphans, trust-proof coverage, plus a page-level fix list with filters. |
| **Competitors** | Scorecards, radar, deep dives, content footprint (context only) and a 39-city local coverage matrix. |
| **Page Compare** | Head-to-head comparison of nine topics (AC repair, furnace repair, AC/furnace install, maintenance, heat pumps, IAQ, emergency, Lehi local). Word count is shown as scope, not a ranking factor. |
| **Priority Fixes** | 10 evidence-backed actions: 2 P0 template fixes, 1 local-proof upgrade and 7 selective pages/guides. Includes a "Do first / Selective / Don't bother" strategy filter. |
| **Content Studio** | 8 selective briefs only: editable title/meta/slug, brief, starter draft, copyable AI prompt, status tracking and Markdown/TXT export. Prompts explicitly forbid padding to a word count. |
| **Action Plan** | 16 moves across Days 0–30 / 31–60 / 61–90, persisted checklists, modeled score shift, guardrails and measurement plan. |

## Data collected (December 18, 2026)

- **Full-site crawl of Sully's 57 sitemap URLs**: status, title, meta, H1, canonical, robots, JSON-LD, main-content word count, inbound internal links, trust-signal presence, CTA links. One Cloudflare `/cdn-cgi/l/email-protection` path was excluded from link checks.
- **102 additional pages** sampled across all six sites for benchmark, page comparison and trust visibility scoring (17–19 pages per site).
- **Six XML sitemaps** parsed. Any Hour's child sitemap files returned 403 to the audit fetcher, so its total URL count is not scored; its local coverage was counted from the public service-area directory.
- **18 mobile lab speed tests** (3 pages per site): Chromium at 412×823, 4× CPU slowdown, 1.6 Mbps down / 750 Kbps up / 150 ms RTT, 9-second observation window.
- **39 target cities** checked against every sitemap for local-page coverage.
- **Google Autocomplete** checked for 25+ HVAC seed queries (query phrasing only — not search volume).

Significant findings from the full crawl:

- 57/57 pages return 200, are indexable, self-canonical and have one H1; 0 duplicate titles/metas; 0 real broken internal links.
- 14 titles are over 60 characters and 6 meta descriptions are over 160.
- `/coupons/` and `/scholarship/` have zero inbound internal links; both free tools have one each.
- Licensed & insured appears on 1 of 57 pages, work warranty on 2, financing on 2 — while review content appears on 57. Chris's 20+ years and MTECH instructor role live on the home/about pages only.
- 39 city hubs average 169 words (139–266) and 0 have FAQPage schema; all 7 service pages have visible FAQs + FAQPage schema.

## Search Console CSV imports

Everything is parsed **in the browser** and saved in `localStorage`; no file is uploaded to a server. Nothing is connected via Google OAuth yet.

### Performance CSV

Export from Search Console → **Performance** → Export. Queries, Pages, or a combined Query + Page CSV work.

Expected/auto-detected columns: `Query`, `Page`, `Clicks`, `Impressions`, `CTR`, `Position` (clicks, impressions and position are required; extra columns are ignored). A template is downloadable in the app.

The importer computes:

- Totals (clicks, impressions, impression-weighted CTR and average position)
- **Striking distance** — positions 5–20 with at least the dataset threshold (5–100 impressions, based on median); action: improve title, internal links, answer clarity
- **CTR fixes** — top-10 rows whose CTR is under 65% of a generic position-based CTR curve; action: rewrite title/meta
- **Zero-click queries with impressions**
- Query and Page tables with search, top-15/all toggle, and CSV action-list download

The "typical CTR" curve is a generic industry heuristic, **not Google data** and not a forecast.

### Pages / Indexation CSV

Export from Search Console → **Indexing → Pages** → Export. Expected columns: `Indexing status`, `Source`, `Page`, `Reason` (validation/crawled columns ignored). Templates are downloadable.

The importer matches each indexed/not-indexed URL against all 57 Sully sitemap URLs and reports indexed, not indexed, missing-from-export, reasons and extra URLs. **Demo data is clearly labelled synthetic** and is only a preview of the workflow.

## Scoring (0–100)

| Pillar | Weight | How it is scored |
| --- | --- | --- |
| Technical & on-page | 25% | Canonicals, single H1, title/meta length, JSON-LD, LocalBusiness/HVACBusiness schema, Service schema, FAQPage on service pages, breadcrumbs, viewport/lang, sitemap. Sample-based across all six sites; Sully's full 57-page crawl is shown separately. |
| Content & service coverage | 20% | 50% benchmark depth (average words on six commercial topics, **capped at 900 words**) + 50% dedicated coverage of 10 commercial page types. Combined pages earn half credit. |
| Local relevance | 20% | 60% coverage of Sully's 39 cities + 20% local depth (2 local pages per city = full marks) + 20% FAQPage schema on sampled local pages. This deliberately stops rewarding 38 template pages per city. |
| Trust visibility | 20% | Reviews (20%), owner/team credentials (20%), licensed/insured (15%), pricing transparency (15%), warranty (15%), financing (5%), awards/community (10%), measured from sampled pages. Credentials and awards are hand-scored from about/home evidence. This measures **on-page visibility of proof**, not actual trustworthiness. |
| Speed & UX | 15% | LCP (40%), blocking time (35%), page weight (25%) from the mobile lab tests. |

Current ranking: Western 88.5 · AYSP 86.5 · Paradise 77.2 · **Sully's 71.7 (#4)** · One Hour 64.1 · Any Hour 56.8. Field median 74.5.

**Modeled 90-day scenario:** 71.7 → 88.6 if all 16 roadmap moves ship (trust 84, tech 93, content 83.9, local 84, speed 100). This is a directional on-page scenario tied to the formula, not a traffic, ranking or call forecast.

## What is NOT connected

- No live Google Search Console OAuth/API (CSV import only)
- No Google Business Profile API or Maps grid tracking
- No rank-tracking API, no live keyword volumes
- No backlink index or automated citation audit
- No call tracking or GA4 integration (measurement steps are in the Action Plan)

The dashboard says this plainly rather than filling gaps with synthetic numbers. Only the clearly labelled demo-preview mode uses synthetic examples.

## Local development

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run data       # rebuild src/data/audit.json from scripts/research snapshots + editorial.py (Python 3)
```

Navigation uses URL hashes, so every view is shareable:

- `#overview`
- `#search`
- `#technical`
- `#competitors`
- `#pages`
- `#gaps`
- `#studio/heat-pump` (content briefs only)
- `#plan`

## Updating the live site

The public site is served from the `gh-pages` branch of `Tyler-widd/sullys-seo-dash` with base path `/sullys-seo-dash/`.

```bash
./scripts/deploy.sh
```

The script builds with `VITE_BASE=/sullys-seo-dash/`, copies `dist/` to a temp folder and force-pushes it to `gh-pages`. Source stays on `main`.

To refresh the audit: re-run the crawls in `scripts/research/`, update `scripts/editorial.py`, run `npm run data`, then redeploy.

## Project structure

```
src/
  App.tsx                  hash routing, share/print, brief routing (fixes → Technical Audit)
  components/
    Chrome.tsx             sidebar, mobile nav, topbar, footer
    IndexationPanel.tsx    shared GSC Pages CSV importer + sitemap coverage report
    RadarChart.tsx         SVG radar
    ui.tsx                 ScoreRing, SiteLogo, Pill
  views/
    Overview.tsx           Search-readiness overview
    SearchConsole.tsx      Performance CSV importer + opportunity finder
    TechnicalAudit.tsx     Full 57-page crawl + trust visibility + fix list
    Competitors.tsx        Benchmark, deep dives, footprint, local matrix, methodology
    PageCompare.tsx        Head-to-head page comparison
    PriorityFixes.tsx      Strategy filter + 10 priority actions
    ContentStudio.tsx      Selective briefs, starter draft, AI prompt
    ActionPlan.tsx         90-day plan + checklist persistence
  lib/
    search.ts              CSV parsing, GSC analysis, demo data, templates
    briefs.ts              starter draft + no-padding AI prompt builders
    hooks.ts               localStorage, clipboard, download
  data/audit.json          generated dataset loaded by the app
  data.ts, types.ts        typed accessors + design tokens
  styles.css               full design system + responsive + print
scripts/
  editorial.py             narratives, topic copy, strategy, 10 actions, 16 roadmap moves
  build_data.py            joins research snapshots + editorial → src/data/audit.json
  research/                crawl, full Sully crawl, sitemap, coverage, perf, autocomplete snapshots
  deploy.sh                build + publish to gh-pages
public/
  logos/                   locally hosted Sully's + competitor logos
```

## Notes & caveats

- Logos are used for identification/comparison; trademarks belong to their owners.
- Sitemap URL counts are sitewide. One Hour and At Your Service Pros include other markets and adjacent trades; local coverage is market-adjusted to Sully's 39 cities.
- Speed numbers are throttled mobile **lab** measurements, not field Core Web Vitals. Google PageSpeed Insights API quota was exhausted at audit time, so the same Chromium lab methodology was used for all six sites.
- Trust credentials/awards sub-scores involve editorial judgment from observed about/home content; the raw visibility ratios are shown alongside the score so they can be audited.
- Any Hour's child sitemap 403 is reported, not hidden.
- The current site is functional but nothing on Sully's production website has been changed. Publishing new pages, redirects or schema is a manual step for Sully's/Tyler.
