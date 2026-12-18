import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Gauge,
  Layers,
  MapPin,
  Zap,
  TrendingUp,
  CheckCircle2,
  Target,
  Sparkles,
  Info,
  ChevronRight,
} from 'lucide-react';
import { PILLARS, SITE_COLORS, audit, clamp, fmt, fmtMs, fmtSec } from '../data';
import type { SiteId, ViewKey } from '../types';
import { RadarChart, type RadarSeries } from '../components/RadarChart';
import { ScoreRing, SiteLogo } from '../components/ui';

interface Props {
  onNavigate: (view: ViewKey) => void;
  onOpenBrief: (id: string) => void;
}

const mean = (nums: number[]) => nums.reduce((a, b) => a + b, 0) / nums.length;

export function Overview({ onNavigate, onOpenBrief }: Props) {
  const { overview, sites, rankings, competitors, meta, opportunities, roadmap } = audit;
  const client = sites.sullys;
  const [compared, setCompared] = useState<SiteId[]>(['western']);

  const toggleCompare = (id: SiteId) => {
    setCompared((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const fieldAvg = PILLARS.map((p) => mean(competitors.map((id) => sites[id].pillars[p.key])));
  const radarSeries: RadarSeries[] = [
    { id: 'field', label: 'Field average', color: '#7b8697', values: fieldAvg, dashed: true },
    ...compared.map((id) => ({ id, label: sites[id].shortName, color: SITE_COLORS[id], values: PILLARS.map((p) => sites[id].pillars[p.key]) })),
    { id: 'sullys', label: "Sully's", color: SITE_COLORS.sullys, values: PILLARS.map((p) => client.pillars[p.key]), primary: true },
  ];

  const p0Moves = opportunities.filter((o) => o.priority === 'P0');
  const totalMoves = roadmap.phases.reduce((sum, p) => sum + p.items.length, 0);

  return (
    <div className="view">
      {/* Hero */}
      <section className="ov-hero">
        <div className="ov-hero-copy">
          <div className="hero-eyebrow">
            <span className="live-dot" />
            Live benchmark · Utah County + Salt Lake County
          </div>
          <h1>
            Built for speed.
            <br />
            <em>Ready to rank.</em>
          </h1>
          <p>
            Sully's has the <b>fastest site</b> and one of the cleanest technical bases in this set. The next win is content:{' '}
            <b>deeper service pages, missing money pages, and local proof</b> that turns 39 city hubs into ranking assets.
          </p>
          <div className="ov-hero-ctas">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onNavigate('plan')}>
              See the 90-day plan <ArrowRight />
            </button>
            <button type="button" className="btn btn-ghost-light btn-lg" onClick={() => onNavigate('gaps')}>
              Explore {opportunities.length} content gaps
            </button>
          </div>
          <div className="hero-meta">
            <span>
              <CheckCircle2 /> Audited {meta.auditDate}
            </span>
            <span>{meta.pagesSampled} pages parsed</span>
            <span>{meta.speedTests} mobile lab tests</span>
            <span>5 competitors</span>
          </div>
        </div>

        <div className="ov-scorecard">
          <div className="ov-scorecard-top">
            <span>On-page benchmark</span>
            <span>Rank #{client.rank} of 6</span>
          </div>
          <div className="ov-scorecard-ring">
            <ScoreRing score={client.score} size={156} stroke={12} color="#ff9b54" dark>
              <b style={{ fontSize: 46, color: '#fff' }}>{client.score.toFixed(1)}</b>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,.55)', marginTop: 5 }}>/ 100</span>
            </ScoreRing>
          </div>
          <div className="ov-scorecard-label">Sully's Heating &amp; Air</div>
          <div className="ov-scorecard-pills">
            <span className="pill pill-ghost-light">Field median {overview.fieldMedian.toFixed(1)}</span>
            <span className="pill pill-ghost-light">#{1} · {overview.leaderScore.toFixed(1)}</span>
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
              <Layers />
            </span>
            Content depth
          </div>
          <div className="kpi-value">
            {fmt(client.stats.benchmarkWords)} <small>avg words</small>
          </div>
          <div className="kpi-sub">Across six benchmark service topics. Competitor average: {fmt(overview.competitorAvgWords)}.</div>
          <span className="kpi-delta neg">
            <TrendingUp style={{ transform: 'rotate(180deg)' }} /> {Math.round((client.stats.benchmarkWords / overview.competitorAvgWords - 1) * 100)}% vs field avg
          </span>
        </article>

        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon blue">
              <MapPin />
            </span>
            Local footprint
          </div>
          <div className="kpi-value">
            39<small>/ 39 cities</small>
          </div>
          <div className="kpi-sub">
            City hubs covered — but only 1 page per city. AYSP runs 38 local pages per city.
          </div>
          <span className="kpi-delta neutral">Depth gap · 39 local URLs</span>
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
          <div className="kpi-sub">Competitor average: {fmtSec(overview.competitorAvgLcp)} in the same throttled mobile lab test.</div>
          <span className="kpi-delta pos">{overview.speedMultiple.toFixed(1)}× faster than competitors</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-head">
            <span className="kpi-icon navy">
              <Gauge />
            </span>
            Page weight
          </div>
          <div className="kpi-value">
            {fmt(client.stats.avgKb)} <small>KB avg</small>
          </div>
          <div className="kpi-sub">Competitor average: {fmt(overview.competitorAvgKb)} KB. Sully's pages are featherweight.</div>
          <span className="kpi-delta pos">{overview.weightMultiple.toFixed(0)}× lighter than competitors</span>
        </article>
      </section>

      {/* Radar + score anatomy */}
      <section className="ov-two">
        <article className="card card-pad radar-card">
          <div className="card-head">
            <div>
              <div className="card-title">Pillar profile</div>
              <div className="card-sub">Sully's against the field average. Toggle any competitor to see where they pull ahead.</div>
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
              Sully's beats the field on <b>Speed</b> and <b>Tech</b>, but trails sharply on <b>Content</b> (27.9), <b>Breadth</b> (50) and <b>Local depth</b> (58.3). Content and Breadth
              carry 50% of the score.
            </span>
          </div>
        </article>

        <article className="card card-pad">
          <div className="card-head">
            <div>
              <div className="card-title">Sully's score anatomy</div>
              <div className="card-sub">Weighted pillars, scored 0–100 against absolute targets. Content and breadth carry half the total.</div>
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
              <b>Biggest upside:</b> Content (27.9 / 100, 30% weight) and Topic breadth (50 / 100, 20% weight). Speed is already a perfect 100.
            </span>
          </div>
        </article>
      </section>

      {/* Story in three lines */}
      <section className="story-grid">
        <article className="story-card win">
          <span className="story-kicker">
            <CheckCircle2 /> Where Sully's wins
          </span>
          <h3>Speed, trust and technical discipline</h3>
          <p>
            Sully's loads {overview.speedMultiple.toFixed(1)}× faster than competitors on mobile and ships {overview.weightMultiple.toFixed(0)}× lighter pages, while getting canonicals, H1s,
            titles, metas and JSON-LD right on every sampled page.
          </p>
          <div className="story-nums">
            <span className="story-num">{fmtSec(client.stats.avgLcp)} avg LCP</span>
            <span className="story-num">{client.stats.avgTbt}ms blocking</span>
            <span className="story-num">{client.stats.avgKb}KB avg page</span>
            <span className="story-num">100% canonical</span>
          </div>
        </article>

        <article className="story-card gap">
          <span className="story-kicker">
            <Target /> Where competitors win
          </span>
          <h3>Content depth and missing money pages</h3>
          <p>
            Sully's is last on content depth: {fmt(client.stats.benchmarkWords)} benchmark words vs {fmt(overview.competitorAvgWords)} for the average competitor, with no page for heat
            pumps, indoor air quality or dedicated AC and furnace replacement.
          </p>
          <div className="story-nums">
            <span className="story-num">27.9 / 100 content</span>
            <span className="story-num">3 dedicated + 2 combined</span>
            <span className="story-num">~190 words per city hub</span>
            <span className="story-num">0 guides</span>
          </div>
        </article>

        <article className="story-card move">
          <span className="story-kicker">
            <Zap /> The 90-day move
          </span>
          <h3>Out-teach, don't out-spend</h3>
          <p>
            Ship six missing money pages, expand core services to 1,200–1,800 words and add 12 city × service pages for the six hottest cities. Keep the lightweight stack — win on
            usefulness and trust, not page bloat.
          </p>
          <div className="story-nums">
            <span className="story-num">{opportunities.length} ready briefs</span>
            <span className="story-num">{totalMoves} moves / 90 days</span>
            <span className="story-num">Modeled {client.score.toFixed(0)} → {overview.modeled.total.toFixed(1)}</span>
          </div>
        </article>
      </section>

      {/* Leaderboard */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <TrendingUp /> Benchmark leaderboard
            </div>
            <div className="card-sub">
              On-page benchmark score out of 100. Sully's ranks <b>#{client.rank} of 6</b> — {overview.gapToLeader.toFixed(1)} points behind {overview.leaderName}, with the field median at{' '}
              {overview.fieldMedian.toFixed(1)}.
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
                  <th key={p.key}>{p.short}</th>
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
          Content 30% · Breadth 20% · Local 20% · Tech 20% · Speed 10%. This is an on-page benchmark built from live crawl, sitemap and mobile lab data — not a Google ranking or a traffic
          forecast. <button type="button" className="text-link navy" onClick={() => onNavigate('competitors')}>See how scoring works</button>
        </div>
      </section>

      {/* P0 moves */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <Target /> First out of the gate: the six P0 moves
            </div>
            <div className="card-sub">Each one already has a complete brief, SEO fields, outline, FAQs and AI prompt waiting in Content Studio.</div>
          </div>
          <button type="button" className="text-link" onClick={() => onNavigate('gaps')}>
            All {opportunities.length} opportunities <ArrowRight />
          </button>
        </div>
        <div className="moves-grid">
          {p0Moves.map((o, i) => (
            <button key={o.id} type="button" className="move-card" onClick={() => onOpenBrief(o.id)}>
              <div className="move-top">
                <span className="move-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="pill pill-orange">{o.cluster}</span>
              </div>
              <div className="move-title">{o.title}</div>
              <div className="move-kw">{o.targetKeyword}</div>
              <div className="move-foot">
                Open brief <ArrowUpRight />
              </div>
            </button>
          ))}
        </div>
        <div className="moves-all">
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('gaps')}>
            <Info /> See evidence and demand signals for every opportunity
          </button>
        </div>
      </section>
    </div>
  );
}
