import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Gauge,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  Zap,
} from 'lucide-react';
import { PILLARS, SITE_COLORS, audit, clamp, fmt, fmtSec } from '../data';
import type { SiteId, ViewKey } from '../types';
import { RadarChart, type RadarSeries } from '../components/RadarChart';
import { ScoreRing, SiteLogo } from '../components/ui';
import { useLocalStorage } from '../lib/hooks';
import { analyzePerformance, type PerfDataset } from '../lib/search';

interface Props {
  onNavigate: (view: ViewKey) => void;
  onOpenBrief: (id: string) => void;
}

const mean = (nums: number[]) => nums.reduce((a, b) => a + b, 0) / nums.length;

export function Overview({ onNavigate, onOpenBrief }: Props) {
  const { overview, sites, rankings, competitors, meta, opportunities, technical } = audit;
  const client = sites.sullys;
  const ts = technical.summary;
  const [compared, setCompared] = useState<SiteId[]>(['western']);
  const [perfData] = useLocalStorage<PerfDataset | null>('sullys-seo-gsc-perf-v1', null);
  const perf = perfData ? analyzePerformance(perfData) : null;

  const toggleCompare = (id: SiteId) => setCompared((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const fieldAvg = PILLARS.map((p) => mean(competitors.map((id) => sites[id].pillars[p.key])));
  const radarSeries: RadarSeries[] = [
    { id: 'field', label: 'Field average', color: '#7b8697', values: fieldAvg, dashed: true },
    ...compared.map((id) => ({ id, label: sites[id].shortName, color: SITE_COLORS[id], values: PILLARS.map((p) => sites[id].pillars[p.key]) })),
    { id: 'sullys', label: "Sully's", color: SITE_COLORS.sullys, values: PILLARS.map((p) => client.pillars[p.key]), primary: true },
  ];

  const firstMoves = [...opportunities.filter((o) => o.priority === 'P0'), ...opportunities.filter((o) => o.priority === 'P1')];

  return (
    <div className="view">
      {/* Hero */}
      <section className="ov-hero">
        <div className="ov-hero-copy">
          <div className="hero-eyebrow">
            <span className="live-dot" />
            Search intelligence · Utah County + Salt Lake County
          </div>
          <h1>
            Less content.
            <br />
            <em>More calls.</em>
          </h1>
          <p>
            Sully's doesn't need 500 articles. It needs the <b>right 57 pages indexed</b>, <b>proof visible on every page</b>, and fixes for the searches that already bring
            impressions. This dashboard measures those gaps — and shows what to fix first.
          </p>
          <div className="ov-hero-ctas">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onNavigate('search')}>
              <Search /> Import Search Console data <ArrowRight />
            </button>
            <button type="button" className="btn btn-ghost-light btn-lg" onClick={() => onNavigate('gaps')}>
              See {opportunities.length} priority fixes
            </button>
          </div>
          <div className="hero-meta">
            <span>
              <CheckCircle2 /> Audited {meta.auditDate}
            </span>
            <span>{ts.crawled} full-site pages + {meta.pagesSampled} benchmark pages</span>
            <span>{meta.speedTests} mobile lab tests</span>
            <span>5 competitors</span>
          </div>
        </div>

        <div className="ov-scorecard">
          <div className="ov-scorecard-top">
            <span>Search readiness</span>
            <span>Rank #{client.rank} of 6</span>
          </div>
          <div className="ov-scorecard-ring">
            <ScoreRing score={client.score} size={156} stroke={12} color="#ff9b54" dark>
              <b style={{ fontSize: 44, color: '#fff' }}>{client.score.toFixed(1)}</b>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,.55)', marginTop: 5 }}>/ 100</span>
            </ScoreRing>
          </div>
          <div className="ov-scorecard-label">Sully's Heating &amp; Air</div>
          <div className="ov-scorecard-pills">
            <span className="pill pill-ghost-light">Field median {overview.fieldMedian.toFixed(1)}</span>
            <span className="pill pill-ghost-light">#1 · {overview.leaderScore.toFixed(1)}</span>
          </div>
          <div className="ov-scorecard-divider" />
          <div className="ov-modeled">
            <span>{overview.modeled.label}</span>
            <b>{overview.modeled.total.toFixed(1)}</b>
          </div>
          <div className="ov-modeled-bar" aria-hidden="true">
            <span />
            <i style={{ width: `${overview.modeled.total}%` }} />
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="kpi-grid" aria-label="Headline metrics">
        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon orange">
              <Wrench />
            </span>
            Technical health
          </div>
          <div className="kpi-value">
            {ts.fixCount} <small>fixable issues</small>
          </div>
          <div className="kpi-sub">
            {ts.titleLong} titles over 60 chars, {ts.metaLong} metas over 160 and {ts.orphans.length} orphan pages — out of {ts.crawled} pages that all return 200 and are indexable.
          </div>
          <span className="kpi-delta pos">
            <CheckCircle2 /> {ts.okPages}/{ts.crawled} 200 OK · 0 broken links
          </span>
        </article>

        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon navy">
              <ShieldCheck />
            </span>
            Trust visibility
          </div>
          <div className="kpi-value">
            {ts.trustPages.licensed}<small>/ {ts.crawled} pages</small>
          </div>
          <div className="kpi-sub">
            mention licensed &amp; insured. Work warranty appears on {ts.trustPages.warranty}, financing on {ts.trustPages.financing} — while reviews appear on {ts.trustPages.reviews}.
          </div>
          <span className="kpi-delta neg">Biggest quick win · zero new articles</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon teal">
              <Zap />
            </span>
            Mobile speed
          </div>
          <div className="kpi-value">
            {fmtSec(overview.clientLcp)} <small>avg LCP</small>
          </div>
          <div className="kpi-sub">Competitor average: {fmtSec(overview.competitorAvgLcp)}. Sully's pages weigh {fmt(client.stats.avgKb)}KB vs {fmt(overview.competitorAvgKb)}KB.</div>
          <span className="kpi-delta pos">{overview.speedMultiple.toFixed(1)}× faster · {overview.weightMultiple.toFixed(0)}× lighter</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon blue">
              <Search />
            </span>
            Search Console
          </div>
          {perf ? (
            <>
              <div className="kpi-value">
                {fmt(perf.totals.clicks)} <small>clicks</small>
              </div>
              <div className="kpi-sub">
                {fmt(perf.totals.impressions)} impressions · {fmt(perf.totals.rows)} rows · avg position {perf.totals.position.toFixed(1)}.
              </div>
              <span className={`kpi-delta ${perfData?.source === 'demo' ? 'neutral' : 'pos'}`}>{perfData?.source === 'demo' ? 'Demo data · not your GSC' : 'Imported CSV · saved in this browser'}</span>
            </>
          ) : (
            <>
              <div className="kpi-value" style={{ fontSize: 'clamp(22px, 2.2vw, 28px)' }}>
                Not connected
              </div>
              <div className="kpi-sub">Import your GSC Performance + Pages exports in the Search Console tab. Files stay in this browser.</div>
              <span className="kpi-delta neutral">No search data yet · import takes ~60 seconds</span>
            </>
          )}
        </article>
      </section>

      {/* Radar + score anatomy */}
      <section className="ov-two">
        <article className="card card-pad radar-card">
          <div className="card-head">
            <div>
              <div className="card-title">Search-readiness profile</div>
              <div className="card-sub">Five weighted pillars. Toggle any competitor to see where they pull ahead — and where Sully's already wins.</div>
            </div>
          </div>
          <div className="radar-legend" style={{ marginBottom: 4 }}>
            <button type="button" className="legend-btn solid" disabled style={{ cursor: 'default', borderColor: 'rgba(231,118,45,.35)' }}>
              <span className="dot" style={{ background: SITE_COLORS.sullys }} /> Sully's
            </button>
            <span className="legend-btn off" style={{ opacity: 0.85, cursor: 'default' }}>
              <span className="dot" style={{ border: '1.5px dashed #7b8697' }} /> Field average
            </span>
            {competitors.map((id) => {
              const on = compared.includes(id);
              return (
                <button key={id} type="button" className={`legend-btn ${on ? 'solid' : 'off'}`} onClick={() => toggleCompare(id)} aria-pressed={on}>
                  <span className="dot" style={{ background: SITE_COLORS[id] }} /> {sites[id].shortName}
                </button>
              );
            })}
          </div>
          <div className="radar-wrap">
            <RadarChart series={radarSeries} />
          </div>
          <div className="radar-foot">
            <Sparkles />
            <span>
              Sully's leads the field on <b>Speed</b> (100) and is strong on <b>Tech</b> (85). The gap is <b>Trust visibility</b> (58.8) and <b>Content &amp; coverage</b> (48.2) — both
              improvable with template fixes and a few selective pages.
            </span>
          </div>
        </article>

        <article className="card card-pad">
          <div className="card-head">
            <div>
              <div className="card-title">Sully's score anatomy</div>
              <div className="card-sub">Weighted pillars, scored 0–100 against absolute targets. Longer pages and more near-duplicate city pages stop earning credit after a sensible point.</div>
            </div>
          </div>
          <div className="anatomy-list">
            {PILLARS.map((p) => {
              const val = client.pillars[p.key];
              return (
                <div className="anatomy-row" key={p.key}>
                  <div className="anatomy-name">
                    {p.label} <span className="anatomy-weight">{p.weight}% weight</span>
                  </div>
                  <div className="anatomy-val">{val.toFixed(1)}</div>
                  <div className="anatomy-bar">
                    <span className="bar-fill orange" style={{ width: `${clamp(val)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="anatomy-foot">
            <Sparkles />
            <span>
              <b>Biggest upside:</b> Trust visibility (58.8) and Content &amp; coverage (48.2). Speed (100) and the clean technical base are already strengths — protect them.
            </span>
          </div>
        </article>
      </section>

      {/* Story in three lines */}
      <section className="story-grid">
        <article className="story-card win">
          <span className="story-kicker">
            <CheckCircle2 /> What's already working
          </span>
          <h3>A fast, clean, indexable site — with proof people trust</h3>
          <p>
            Every one of Sully's 57 sitemap pages returns 200, is indexable, self-canonical and has one H1. There are no broken internal links, pages load {overview.speedMultiple.toFixed(1)}×
            faster than competitors, and reviews appear on all {ts.crawled} pages.
          </p>
          <div className="story-nums">
            <span className="story-num">{ts.okPages}/{ts.crawled} 200 OK</span>
            <span className="story-num">0 broken links</span>
            <span className="story-num">{fmtSec(client.stats.avgLcp)} LCP</span>
            <span className="story-num">{client.stats.avgKb}KB avg</span>
          </div>
        </article>

        <article className="story-card gap">
          <span className="story-kicker">
            <Target /> What's costing calls
          </span>
          <h3>Your differentiators are hidden — and search data isn't connected</h3>
          <p>
            Licensed &amp; insured appears on {ts.trustPages.licensed} of {ts.crawled} pages, the work warranty on {ts.trustPages.warranty}, financing on {ts.trustPages.financing}. Add{' '}
            {ts.titleLong + ts.metaLong} overlong titles/metas and {ts.orphans.length} orphaned pages — and there is no Search Console data connected yet to show what's working.
          </p>
          <div className="story-nums">
            <span className="story-num">Licensed {ts.trustPages.licensed}/{ts.crawled}</span>
            <span className="story-num">Warranty {ts.trustPages.warranty}/{ts.crawled}</span>
            <span className="story-num">{ts.fixCount} fixable issues</span>
            <span className="story-num">GSC not connected</span>
          </div>
        </article>

        <article className="story-card move">
          <span className="story-kicker">
            <Zap /> The 90-day move
          </span>
          <h3>Fix the template. Import GSC. Publish selectively.</h3>
          <p>
            Put the trust bar on every template, trim the overlong tags, link the orphan pages and import GSC to see which queries already bring impressions. Then add only the handful of
            pages homeowners actually need.
          </p>
          <div className="story-nums">
            <span className="story-num">{opportunities.length} priority fixes</span>
            <span className="story-num">8 selective briefs</span>
            <span className="story-num">Modeled {client.score.toFixed(1)} → {overview.modeled.total.toFixed(1)}</span>
          </div>
        </article>
      </section>

      {/* Leaderboard */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <Gauge /> Search-readiness leaderboard
            </div>
            <div className="card-sub">
              On-page benchmark out of 100. Sully's ranks <b>#{client.rank} of 6</b> — {overview.gapToLeader.toFixed(1)} points behind {overview.leaderName}, with the field median at{' '}
              {overview.fieldMedian.toFixed(1)}. The gap is not about publishing more articles.
            </div>
          </div>
          <button type="button" className="text-link" onClick={() => onNavigate('competitors')}>
            Full competitor breakdown <ArrowRight />
          </button>
        </div>
        <div className="lb-wrap">
          <table className="lb-table">
            <thead>
              <tr>
                <th style={{ width: 46 }}>#</th>
                <th>Site</th>
                <th className="num">Score</th>
                {PILLARS.map((p) => (
                  <th key={p.key}>{p.label === 'Content & coverage' ? 'Content' : p.label === 'Local relevance' ? 'Local' : p.label === 'Trust visibility' ? 'Trust' : p.label === 'Speed & UX' ? 'Speed' : p.short}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rankings.map((id) => {
                const s = sites[id];
                return (
                  <tr key={id} className={s.isClient ? 'is-client' : ''} onClick={() => onNavigate('competitors')}>
                    <td>
                      <span className={`lb-rank ${s.rank <= 3 ? 'top' : ''}`}>{s.rank}</span>
                    </td>
                    <td>
                      <div className="lb-site">
                        <SiteLogo site={s} size="sm" />
                        <div>
                          <div className="lb-site-name">
                            {s.name} {s.isClient && <span className="pill pill-orange" style={{ marginLeft: 4 }}>You</span>}
                          </div>
                          <div className="lb-site-domain">{s.domain}</div>
                        </div>
                      </div>
                    </td>
                    <td className="num">
                      <span className={`lb-score ${s.isClient ? 'client' : ''}`}>{s.score.toFixed(1)}</span>
                    </td>
                    {PILLARS.map((p) => (
                      <td key={p.key}>
                        <div className="lb-pillar" title={`${p.label}: ${s.pillars[p.key].toFixed(1)} / 100`}>
                          <b>{Math.round(s.pillars[p.key])}</b>
                          <div className="bar-track">
                            <span className="bar-fill" style={{ width: `${clamp(s.pillars[p.key])}%`, background: SITE_COLORS[id] }} />
                          </div>
                        </div>
                      </td>
                    ))}
                    <td>
                      <ChevronRight size={15} style={{ color: 'var(--ink-4)' }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="lb-note">
          Technical 25% · Content &amp; coverage 20% · Local relevance 20% · Trust visibility 20% · Speed &amp; UX 15%. This is a search-readiness benchmark from live crawl, sitemap and mobile
          lab data — not a Google ranking and not a traffic forecast.{' '}
          <button type="button" className="text-link navy" onClick={() => onNavigate('competitors')}>
            See how scoring works
          </button>
        </div>
      </section>

      {/* First moves */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <Target /> Fix first, then publish selectively
            </div>
            <div className="card-sub">
              The first eight moves are template fixes and selective pages. Each opens its execution checklist or brief; fixes route straight to the Technical Audit.
            </div>
          </div>
          <button type="button" className="text-link" onClick={() => onNavigate('gaps')}>
            All {opportunities.length} priority fixes <ArrowRight />
          </button>
        </div>
        <div className="moves-grid">
          {firstMoves.map((o, i) => (
            <button key={o.id} type="button" className="move-card" onClick={() => onOpenBrief(o.id)}>
              <div className="move-top">
                <span className="move-num">{String(i + 1).padStart(2, '0')}</span>
                <span className={`pill ${o.kind === 'fix' ? 'pill-teal' : o.kind === 'page' ? 'pill-orange' : 'pill-outline'}`}>
                  {o.kind === 'fix' ? 'Fix' : o.kind === 'page' ? 'Page' : o.kind === 'guide' ? 'Guide' : 'Upgrade'}
                </span>
              </div>
              <div className="move-title">{o.title}</div>
              <div className="move-kw">{o.kind === 'fix' ? o.fixScope : `${o.targetKeyword} · ${o.wordTarget}`}</div>
              <div className="move-foot">
                {o.kind === 'fix' ? 'Open fix checklist' : 'Open brief'} <ArrowUpRight />
              </div>
            </button>
          ))}
        </div>
        <div className="note" style={{ marginTop: 14 }}>
          <Info />
          <span>
            <b>What this deliberately does not recommend:</b> mass AI articles, dozens of near-duplicate city × service pages, or padding simple pages to 1,500 words. Search Console data
            decides what gets expanded next.
          </span>
        </div>
      </section>
    </div>
  );
}
