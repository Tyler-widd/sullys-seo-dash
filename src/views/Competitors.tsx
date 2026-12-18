import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import { PILLARS, SITE_COLORS, audit, clamp, fmt, fmtSec } from '../data';
import type { SiteId, ViewKey } from '../types';
import { RadarChart, type RadarSeries } from '../components/RadarChart';
import { ScoreRing, SiteLogo } from '../components/ui';

interface Props {
  onNavigate: (view: ViewKey) => void;
  onOpenBrief: (id: string) => void;
}

const mean = (nums: number[]) => nums.reduce((a, b) => a + b, 0) / nums.length;

function heatClass(count: number, clientCol: boolean) {
  if (clientCol) return count > 0 ? 'heat-client' : 'heat-0';
  if (count <= 0) return 'heat-0';
  if (count <= 2) return 'heat-1';
  if (count <= 10) return 'heat-2';
  if (count <= 30) return 'heat-3';
  return 'heat-4';
}

export function Competitors({ onNavigate, onOpenBrief }: Props) {
  const { sites, siteOrder, competitors, overview, rankings, clusterFootprint, localCoverage, methodology, meta } = audit;
  const leader = sites[overview.leaderId];
  const [deepDive, setDeepDive] = useState<SiteId>(overview.leaderId);
  const [radarIds, setRadarIds] = useState<SiteId[]>([overview.leaderId]);
  const [cityQuery, setCityQuery] = useState('');
  const [topOnly, setTopOnly] = useState(false);

  const toggleRadar = (id: SiteId) => setRadarIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const fieldAvg = PILLARS.map((p) => mean(competitors.map((id) => sites[id].pillars[p.key])));
  const radarSeries: RadarSeries[] = [
    { id: 'field', label: 'Field average', color: '#7b8697', values: fieldAvg, dashed: true },
    ...radarIds.map((id) => ({ id, label: sites[id].shortName, color: SITE_COLORS[id], values: PILLARS.map((p) => sites[id].pillars[p.key]) })),
    { id: 'sullys', label: "Sully's", color: SITE_COLORS.sullys, values: PILLARS.map((p) => sites.sullys.pillars[p.key]), primary: true },
  ];

  const maxCluster = Math.max(...clusterFootprint.map((c) => c.competitorTotal));
  const dd = sites[deepDive];

  const cities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    let rows = localCoverage.cities;
    if (topOnly) rows = rows.slice(0, 10);
    if (q) rows = rows.filter((c) => c.name.toLowerCase().includes(q));
    return rows;
  }, [cityQuery, topOnly, localCoverage.cities]);

  const costCluster = clusterFootprint.find((c) => c.cluster === 'Cost & pricing');
  const guideCluster = clusterFootprint.find((c) => c.cluster === 'Blog & guides');
  const troubleshootingCluster = clusterFootprint.find((c) => c.cluster === 'Troubleshooting & symptoms');

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Benchmark</span>
          <h1>
            Six sites, one market. <em>One clear opening.</em>
          </h1>
          <p>
            Western leads on trust and local proof. At Your Service Pros owns local scale. Sully's owns speed. Here's what each one does well — and what to steal without copying their
            page weight or near-duplicate city templates.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('pages')}>
          Compare pages head-to-head <ArrowRight />
        </button>
      </div>

      {/* Scorecards */}
      <section className="site-grid">
        {siteOrder.map((id) => {
          const s = sites[id];
          return (
            <article key={id} className={`site-card ${s.isClient ? 'is-client' : ''}`}>
              <div className="site-card-top">
                <SiteLogo site={s} />
                <div className="site-card-title">
                  <h3>{s.name}</h3>
                  <span>{s.domain}</span>
                </div>
                <span className="site-rank">#{s.rank}</span>
              </div>

              <div className="site-card-score">
                <ScoreRing score={s.score} size={62} stroke={6.5} color={s.accent}>
                  <b style={{ fontSize: 17, color: 'var(--navy-900)' }}>{s.score.toFixed(0)}</b>
                </ScoreRing>
                <div className="site-score-copy">
                  <b>
                    {s.score.toFixed(1)} / 100 · {s.isClient ? 'Your site' : s.type}
                  </b>
                  <span>{s.market}</span>
                </div>
              </div>

              <div className="site-pillars">
                {PILLARS.map((p) => (
                  <div className="site-pillar-row" key={p.key}>
                    <span>{p.short}</span>
                    <div className="bar-track">
                      <span className="bar-fill" style={{ width: `${clamp(s.pillars[p.key])}%`, background: s.accent }} />
                    </div>
                    <b>{Math.round(s.pillars[p.key])}</b>
                  </div>
                ))}
              </div>

              <div className="site-stats">
                <div className="site-stat">
                  <b>{fmt(s.stats.benchmarkWords)}</b>
                  <span>Avg words</span>
                </div>
                <div className="site-stat" title={`${s.stats.localUrls} local URLs across ${s.stats.localCities} of Sully's 39 cities`}>
                  <b>
                    {s.stats.localCities}/39
                  </b>
                  <span>City hubs</span>
                </div>
                <div className="site-stat">
                  <b>{fmtSec(s.stats.avgLcp)}</b>
                  <span>Avg LCP</span>
                </div>
              </div>

              <div className="site-verdict">{s.verdict}</div>
            </article>
          );
        })}
      </section>

      {/* Radar + deep dive */}
      <section className="comp-two">
        <article className="card card-pad radar-card">
          <div className="card-head">
            <div>
              <div className="card-title">Pillar radar</div>
              <div className="card-sub">Weighted 0–100 pillar scores. Add competitors to compare against Sully's and the field average.</div>
            </div>
          </div>
          <div className="radar-legend" style={{ marginBottom: 6 }}>
            <button type="button" className="legend-btn solid" disabled style={{ cursor: 'default', borderColor: 'rgba(231,118,45,.35)' }}>
              <span className="dot" style={{ background: SITE_COLORS.sullys }} /> Sully's
            </button>
            <span className="legend-btn off" style={{ opacity: 0.85, cursor: 'default' }}>
              <span className="dot" style={{ border: '1.5px dashed #7b8697' }} /> Field average
            </span>
            {competitors.map((id) => {
              const on = radarIds.includes(id);
              return (
                <button key={id} type="button" className={`legend-btn ${on ? 'solid' : 'off'}`} onClick={() => toggleRadar(id)} aria-pressed={on}>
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
              Sully's hugs the outer ring on <b>Speed</b> and holds its own on <b>Tech</b>. The gap is <b>Content &amp; coverage</b> and <b>Trust visibility</b> — and trust is mostly a
              template fix, not a content problem.
            </span>
          </div>
        </article>

        <article className="card card-pad">
          <div className="card-head">
            <div>
              <div className="card-title">Competitor deep dive</div>
              <div className="card-sub">What each competitor does well, where they're vulnerable, and the one thing to steal.</div>
            </div>
          </div>
          <div className="deep-dive-tabs">
            {competitors.map((id) => (
              <button key={id} type="button" className={`deep-tab ${deepDive === id ? 'active' : ''}`} onClick={() => setDeepDive(id)}>
                <SiteLogo site={sites[id]} size="sm" />
                {sites[id].shortName}
              </button>
            ))}
          </div>
          <div className="deep-verdict">{dd.verdict}</div>
          <div className="deep-stats">
            <div className="deep-stat">
              <b>{dd.score.toFixed(1)}</b>
              <span>Score · #{dd.rank}</span>
            </div>
            <div className="deep-stat">
              <b>{dd.trustDetail.score.toFixed(1)}</b>
              <span>Trust visibility</span>
            </div>
            <div className="deep-stat">
              <b>{fmt(dd.stats.benchmarkWords)}</b>
              <span>Benchmark words</span>
            </div>
            <div className="deep-stat">
              <b>{fmtSec(dd.stats.avgLcp)}</b>
              <span>Avg mobile LCP</span>
            </div>
          </div>
          {dd.sitemapNote && (
            <div className="note warn" style={{ marginBottom: 14 }}>
              <TriangleAlert />
              <span>{dd.sitemapNote}</span>
            </div>
          )}
          <div className="sw-lists">
            <div className="sw-col good">
              <h4>
                <CheckCircle2 /> What they do well
              </h4>
              <ul>
                {dd.strengths.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="sw-col bad">
              <h4>
                <Target /> Where they're vulnerable
              </h4>
              <ul>
                {dd.weaknesses.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="steal-banner">
            <Award />
            <span>
              <b>Steal this:</b> {dd.steal}
            </span>
          </div>
        </article>
      </section>

      {/* Topic cluster footprint */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <Swords /> Competitor content footprint — context, not a target
            </div>
            <div className="card-sub">
              Sitemap URLs that mention each topic. Useful for spotting genuine service gaps — not a number to match. More pages does not automatically mean more calls.
            </div>
          </div>
          <button type="button" className="text-link" onClick={() => onNavigate('gaps')}>
            Turn gaps into briefs <ArrowRight />
          </button>
        </div>
        <div className="footprint-panel">
          <div>
            <div className="footprint-head">
              <span>Topic cluster</span>
              <span>Competitors</span>
              <span>Sully's</span>
            </div>
            {clusterFootprint.map((c) => (
              <div className="footprint-row" key={c.cluster}>
                <div className="footprint-label">
                  <b>{c.cluster}</b>
                  <div className="footprint-track" title={`${fmt(c.competitorTotal)} competitor URLs`}>
                    <span style={{ width: `${Math.max(1.5, (c.competitorTotal / maxCluster) * 100)}%` }} />
                  </div>
                </div>
                <div className="footprint-val">{fmt(c.competitorTotal)}</div>
                <div className="footprint-sullys">
                  <span className={`pill ${c.sullys === 0 ? 'pill-orange' : 'pill-teal'}`}>{c.sullys}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="footprint-notes">
            <h4>They've built big libraries. Sully's shouldn't try to match them.</h4>
            <p>
              Sully's has 0–1 sitemap URLs in every cluster. That's fine for most topics: Google has no preferred word count and discourages near-duplicate location pages. Use this as
              a map of genuine service gaps (heat pumps, replacement, cost) — not a quota to fill with {fmt(guideCluster?.competitorTotal)} blog posts or{' '}
              {fmt(troubleshootingCluster?.competitorTotal)} troubleshooting pages.
            </p>
            <div className="footprint-mini">
              <div>
                <b>{fmt(costCluster?.competitorTotal ?? 0)}</b>
                <span>Cost &amp; pricing URLs at competitors</span>
              </div>
              <div>
                <b>{fmt(guideCluster?.competitorTotal ?? 0)}</b>
                <span>Blog &amp; guide URLs at competitors</span>
              </div>
              <div>
                <b>{fmt(clusterFootprint.find((c) => c.cluster === 'Heat pumps')?.competitorTotal ?? 0)}</b>
                <span>Heat pump URLs at competitors</span>
              </div>
              <div>
                <b>{clusterFootprint.filter((c) => c.sullys === 0).length}</b>
                <span>of 9 clusters: zero Sully's URLs</span>
              </div>
            </div>
            <div className="note">
              <Info />
              <span>
                Counts are sitemap URLs matching cluster terms across the four accessible competitor sitemaps. Any Hour's child sitemaps returned 403; One Hour and AYSP include other
                markets and adjacent trades. Directional context only — these counts are not part of the score.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Local coverage matrix */}
      <section className="card card-pad local-panel">
        <div className="card-head">
          <div>
            <div className="card-title">
              <MapPin /> Local coverage, city by city
            </div>
            <div className="card-sub">
              Sully's covers all 39 target cities with one clean hub each. Competitors have more local pages — but Google discourages near-duplicate location pages, so depth beyond two
              pages per city earns no extra credit in the score. Sorted by competitor pressure.
            </div>
          </div>
          <div className="tabs-row">
            <button type="button" className="chip" onClick={() => onNavigate('plan')}>
              <Target /> Local plan <ArrowUpRight />
            </button>
          </div>
        </div>

        <div className="local-summary">
          {siteOrder.map((id) => {
            const s = sites[id];
            return (
              <div key={id} className={`local-sum-card ${s.isClient ? 'client' : ''}`}>
                <div className="local-sum-name">
                  <SiteLogo site={s} size="sm" /> {s.shortName}
                </div>
                <b>
                  {s.stats.localCities}
                  <small>/39 cities</small>
                </b>
                <span>{fmt(s.stats.localUrls)} local pages · {(s.stats.localUrls / Math.max(1, s.stats.localCities)).toFixed(1)}/city</span>
              </div>
            );
          })}
        </div>

        <div className="local-controls">
          <div className="search-box">
            <Search />
            <input type="search" value={cityQuery} onChange={(e) => setCityQuery(e.target.value)} placeholder="Search a city…" aria-label="Search cities" />
          </div>
          <div className="tabs-row">
            <button type="button" className={`chip ${!topOnly ? 'active' : ''}`} onClick={() => setTopOnly(false)}>
              All 39 cities
            </button>
            <button type="button" className={`chip ${topOnly ? 'active' : ''}`} onClick={() => setTopOnly(true)}>
              Top 10 competitor pressure
            </button>
          </div>
        </div>

        <div className="matrix-wrap">
          <table className="matrix-table">
            <thead>
              <tr>
                <th>City</th>
                {siteOrder.map((id) => (
                  <th key={id} className={id === 'sullys' ? 'col-client' : ''}>
                    {sites[id].shortName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cities.map((c) => (
                <tr key={c.slug}>
                  <td className="matrix-city">
                    {c.name}
                    <small>{c.competitorPages} competitor local pages</small>
                  </td>
                  {siteOrder.map((id) => {
                    const count = localCoverage.coverage[id][c.slug] ?? 0;
                    return (
                      <td key={id} className={id === 'sullys' ? 'col-client' : ''}>
                        <span
                          className={`matrix-cell ${heatClass(count, id === 'sullys')}`}
                          title={`${sites[id].name}: ${count} local page${count === 1 ? '' : 's'} found for ${c.name}`}
                        >
                          {count === 0 ? '–' : fmt(count)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              {cities.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: 26, textAlign: 'center', color: 'var(--ink-3)' }}>
                    No cities match “{cityQuery}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="matrix-legend">
          <span>
            <i className="swatch heat-1" /> 1–2 pages
          </span>
          <span>
            <i className="swatch heat-2" /> 3–10
          </span>
          <span>
            <i className="swatch heat-3" /> 11–30
          </span>
          <span>
            <i className="swatch heat-4" /> 31+
          </span>
          <span style={{ marginLeft: 'auto' }}>Showing {cities.length} of 39 cities</span>
        </div>
        <div className="note matrix-foot">
          <Info />
          <span>
            Numbers are local pages found in each sitemap for that city (Sully's = city hubs; Western = /service-area/ pages; AYSP = /locations/ pages; Paradise = city-level AC/furnace
            pages; One Hour = local hubs and /areas-we-service/ pages). Any Hour counts come from its public service-area directory because its sitemap children returned 403. National
            competitors' pages outside Sully's 39 cities are excluded. More local pages is not automatically better — add proof and FAQs to existing hubs before creating new
            near-duplicate pages.
          </span>
        </div>
      </section>

      {/* Methodology */}
      <details className="method-details">
        <summary>
          <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <ShieldCheck size={18} style={{ color: 'var(--orange-600)' }} /> How the benchmark score works
          </span>
          <span className="sum-right">
            5 weighted pillars · 100 points <ChevronDown className="chev" />
          </span>
        </summary>
        <div className="method-body">
          <p style={{ marginTop: 16, fontSize: 13, lineHeight: 1.65, color: 'var(--ink-2)', maxWidth: 820 }}>{methodology.howScoresWork}</p>
          <div className="weight-grid">
            {meta.weights.map((w) => (
              <div className="weight-item" key={w.key}>
                <b>
                  {w.weight}
                  <small>%</small>
                </b>
                <span>{w.label}</span>
                <p>{w.detail}</p>
              </div>
            ))}
          </div>
          <div className="method-cols">
            <div>
              <h4>What we measured</h4>
              <ul>
                {methodology.whatWeMeasured.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Read this before quoting the scores</h4>
              <ul>
                <li>{meta.scopeNote}</li>
                <li>{meta.sitemapNote}</li>
                <li>{meta.labNote}</li>
                <li>{meta.autocompleteNote}</li>
              </ul>
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}
