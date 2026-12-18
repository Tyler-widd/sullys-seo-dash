import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronRight, Clock, Info, Search, Sparkles, Target, Zap } from 'lucide-react';
import { audit, fmt } from '../data';
import type { Priority } from '../types';

interface Props {
  onOpenBrief: (id: string) => void;
}

type Filter = 'All' | Priority;

export function ContentGaps({ onOpenBrief }: Props) {
  const { opportunities, clusterFootprint, autocomplete } = audit;
  const [filter, setFilter] = useState<Filter>('All');

  const counts = useMemo(
    () => ({
      All: opportunities.length,
      P0: opportunities.filter((o) => o.priority === 'P0').length,
      P1: opportunities.filter((o) => o.priority === 'P1').length,
      P2: opportunities.filter((o) => o.priority === 'P2').length,
    }),
    [opportunities],
  );

  const filtered = useMemo(() => (filter === 'All' ? opportunities : opportunities.filter((o) => o.priority === filter)), [filter, opportunities]);

  const maxCluster = Math.max(...clusterFootprint.map((c) => c.competitorTotal));
  const heat = clusterFootprint.find((c) => c.cluster === 'Heat pumps')?.competitorTotal ?? 0;
  const cost = clusterFootprint.find((c) => c.cluster === 'Cost & pricing')?.competitorTotal ?? 0;
  const guides = clusterFootprint.find((c) => c.cluster === 'Blog & guides')?.competitorTotal ?? 0;
  const autocompleteCount = Object.keys(autocomplete).length;

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Opportunity map</span>
          <h1>
            {opportunities.length} ways to win search in <em>Utah County.</em>
          </h1>
          <p>
            Every opportunity is tied to a real gap: a competitor page, a missing service URL, a thin city hub or a query people actually type. Open any card to get the SEO fields,
            outline, FAQs, starter draft and AI prompt.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onOpenBrief(filtered[0]?.id ?? opportunities[0].id)}>
          <Sparkles /> Open Content Studio
        </button>
      </div>

      <section className="gaps-top">
        <div className="mini-stat orange">
          <b>
            {fmt(heat)} <small>competitor URLs</small>
          </b>
          <span>mention heat pumps vs 0 at Sully's — even though the services hub says Sully's services them.</span>
        </div>
        <div className="mini-stat orange">
          <b>
            {fmt(cost)} <small>competitor URLs</small>
          </b>
          <span>cover cost and pricing. Sully's has no cost guide or published price range.</span>
        </div>
        <div className="mini-stat orange">
          <b>
            {fmt(guides)} <small>competitor URLs</small>
          </b>
          <span>live in competitor blogs and learning centers. Sully's has zero articles.</span>
        </div>
        <div className="mini-stat">
          <b>
            {opportunities.length} <small>ready briefs</small>
          </b>
          <span>researched with {autocompleteCount} live Autocomplete signals and real competitor page evidence.</span>
        </div>
      </section>

      <section className="card card-pad cluster-panel">
        <div className="card-head">
          <div>
            <div className="card-title">The competitor content moat</div>
            <div className="card-sub">
              Sitemap URLs that mention each topic across the four accessible competitor sitemaps. The longer the bar, the more content Sully's has to catch up on.
            </div>
          </div>
          <div className="note" style={{ maxWidth: 330, padding: '8px 11px' }}>
            <Info />
            <span>Directional only. Includes other markets for national sites; Any Hour sitemap children returned 403.</span>
          </div>
        </div>
        <div className="cluster-head">
          <span>Topic cluster</span>
          <span>Competitor volume</span>
          <span>Competitors</span>
          <span>Sully's</span>
        </div>
        <div className="cluster-rows">
          {clusterFootprint.map((c) => (
            <div className="cluster-row" key={c.cluster}>
              <div className="cluster-name">
                {c.cluster}
                <small>{c.note}</small>
              </div>
              <div className="cluster-bar" title={`${fmt(c.competitorTotal)} competitor URLs`}>
                <span style={{ width: `${Math.max(2, (c.competitorTotal / maxCluster) * 100)}%` }} />
              </div>
              <div className="cluster-total">{fmt(c.competitorTotal)} URLs</div>
              <div className="cluster-sullys">
                <span className={`pill ${c.sullys === 0 ? 'pill-orange' : 'pill-teal'}`}>{c.sullys}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="opp-toolbar">
        <div className="tabs-row">
          {(['All', 'P0', 'P1', 'P2'] as Filter[]).map((f) => (
            <button key={f} type="button" className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'All' ? 'All opportunities' : f === 'P0' ? 'P0 · Now' : f === 'P1' ? 'P1 · Next' : 'P2 · Later'} <span style={{ opacity: 0.65 }}>{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="opp-count">Showing {filtered.length} of {opportunities.length}</div>
      </div>

      <section className="opp-grid">
        {filtered.map((o) => (
          <article key={o.id} className={`opp-card ${o.priority.toLowerCase()}`}>
            <div className="opp-top">
              <span className={`pill pill-${o.priority.toLowerCase()}`}>{o.priority === 'P0' ? 'P0 · Do now' : o.priority === 'P1' ? 'P1 · Next' : 'P2 · Later'}</span>
              <span className="pill pill-outline">{o.cluster}</span>
              <span className="pill">{o.intent}</span>
              <span className="opp-impact" title="Impact score out of 10">
                <Zap /> <b>{o.impact}/10</b> impact
              </span>
            </div>
            <h3 className="opp-title">{o.title}</h3>
            <div className="opp-kw">
              <span>
                Target: <b>{o.targetKeyword}</b>
              </span>
              <code>{o.slug}</code>
            </div>
            <p className="opp-evidence">{o.evidence}</p>
            <div className="opp-signal">
              <Search />
              <div>
                <b>Demand signal · {o.demand}:</b> {o.demandNote}
              </div>
            </div>
            <details className="opp-proof">
              <summary>
                Competitor proof &amp; what they published <ChevronRight />
              </summary>
              <ul>
                {o.proof.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </details>
            {o.rolloutNote && <div className="opp-rollout">{o.rolloutNote}</div>}
            <div className="opp-foot">
              <div className="opp-meta">
                <span className="pill">
                  <Clock /> {o.timeframe}
                </span>
                <span className="pill">Effort {o.effort}/10</span>
                <span className="pill">{o.wordTarget} words</span>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenBrief(o.id)}>
                Open brief &amp; draft <ArrowUpRight />
              </button>
            </div>
          </article>
        ))}
      </section>

      <div className="note" style={{ marginTop: 16 }}>
        <Target />
        <span>
          <b>Not sure where to start?</b> The {counts.P0} P0 opportunities close the most obvious page gaps first. If you only do one thing this month, publish the heat pump page and
          split installation into dedicated AC and furnace replacement pages.
        </span>
      </div>
    </div>
  );
}
