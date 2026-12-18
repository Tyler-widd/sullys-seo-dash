import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronRight, CircleX, Clock, Info, Search, ShieldCheck, Sparkles, Target, Wrench, Zap } from 'lucide-react';
import { KIND_LABELS, audit, fmt } from '../data';
import type { Priority, ViewKey } from '../types';

interface Props {
  onNavigate: (view: ViewKey) => void;
  onOpenBrief: (id: string) => void;
}

type Filter = 'All' | Priority;

const KIND_TONE: Record<string, string> = {
  fix: 'pill-teal',
  page: 'pill-orange',
  guide: 'pill-outline',
  upgrade: 'pill-navy',
};

const COLUMN_ICON = { do: Check, selective: Sparkles, dont: CircleX };

export function PriorityFixes({ onNavigate, onOpenBrief }: Props) {
  const { opportunities, strategy, technical, meta } = audit;
  const ts = technical.summary;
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
  const contentCount = opportunities.filter((o) => o.kind !== 'fix').length;
  const fixCount = opportunities.filter((o) => o.kind === 'fix').length;

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Priority fixes · evidence first</span>
          <h1>
            Fix what moves calls. <em>Skip the fluff.</em>
          </h1>
          <p>
            {opportunities.length} actions ranked by impact and effort: {fixCount} template fixes, a local-proof upgrade and {contentCount - 1} selective pages or guides. No mass AI
            articles, no city-name swapping, no guessed prices. Import Search Console data to sharpen the list with real queries.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('search')}>
          <Search /> Import GSC data <ArrowRight />
        </button>
      </div>

      <section className="gaps-top">
        <div className="mini-stat orange">
          <b>
            {ts.fixCount} <small>fixable issues</small>
          </b>
          <span>{ts.titleLong} titles over 60 chars, {ts.metaLong} metas over 160 and {ts.orphans.length} orphan pages across {ts.crawled} URLs.</span>
        </div>
        <div className="mini-stat orange">
          <b>
            {ts.trustPages.licensed}<small>/{ts.crawled} pages</small>
          </b>
          <span>show licensed &amp; insured. Work warranty appears on {ts.trustPages.warranty}, financing on {ts.trustPages.financing} — a template fix, not a content problem.</span>
        </div>
        <div className="mini-stat">
          <b>
            {ts.okPages}<small>/{ts.crawled} healthy</small>
          </b>
          <span>pages return 200, are indexable, self-canonical and have exactly one H1. Zero broken internal links.</span>
        </div>
        <div className="mini-stat">
          <b>
            {opportunities.length} <small>priority actions</small>
          </b>
          <span>{fixCount} template fixes · {contentCount} content briefs · built from a 57-page crawl, 102 benchmark pages and live Autocomplete signals.</span>
        </div>
      </section>

      {/* Where to spend effort */}
      <section className="card card-pad strategy-panel">
        <div className="card-head">
          <div>
            <div className="card-title">
              <Target /> {strategy.title}
            </div>
            <div className="card-sub">{strategy.subtitle}</div>
          </div>
          <span className="pill pill-outline">{strategy.legend}</span>
        </div>
        <div className="strategy-grid">
          {strategy.columns.map((col) => {
            const Icon = COLUMN_ICON[col.tone];
            return (
              <div className={`strategy-col ${col.tone}`} key={col.tone}>
                <div className="strategy-head">
                  <span className="strategy-icon">
                    <Icon />
                  </span>
                  <b>{col.label}</b>
                </div>
                <ul>
                  {col.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <div className="opp-toolbar">
        <div className="tabs-row">
          {(['All', 'P0', 'P1', 'P2'] as Filter[]).map((f) => (
            <button key={f} type="button" className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'All' ? 'All actions' : f === 'P0' ? 'P0 · Do now' : f === 'P1' ? 'P1 · Next' : 'P2 · Selective'} <span style={{ opacity: 0.65 }}>{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="opp-count">
          Showing {filtered.length} of {opportunities.length} · {meta.scopeNote.includes('No Search Console') ? 'GSC not connected — import data to refine' : 'GSC data connected'}
        </div>
      </div>

      <section className="opp-grid">
        {filtered.map((o) => {
          const isFix = o.kind === 'fix';
          return (
            <article key={o.id} className={`opp-card ${o.priority.toLowerCase()} ${isFix ? 'fix-card' : ''}`}>
              <div className="opp-top">
                <span className={`pill pill-${o.priority.toLowerCase()}`}>{o.priority === 'P0' ? 'P0 · Do now' : o.priority === 'P1' ? 'P1 · Next' : 'P2 · Selective'}</span>
                <span className={`pill ${KIND_TONE[o.kind] ?? 'pill-outline'}`}>{isFix ? 'Template fix' : KIND_LABELS[o.kind]}</span>
                <span className="pill pill-outline">{o.cluster}</span>
                <span className="opp-impact" title="Impact score out of 10">
                  <Zap /> <b>{o.impact}/10</b> impact
                </span>
              </div>
              <h3 className="opp-title">{o.title}</h3>
              <div className="opp-kw">
                {isFix ? (
                  <span>
                    Scope: <b>{o.fixScope}</b> · <b>no new content</b>
                  </span>
                ) : (
                  <>
                    <span>
                      Target: <b>{o.targetKeyword}</b>
                    </span>
                    <code>{o.slug}</code>
                    <span className="pill">{o.wordTarget}</span>
                  </>
                )}
              </div>
              <p className="opp-evidence">{o.evidence}</p>

              {isFix ? (
                <>
                  <div className="opp-signal">
                    <ShieldCheck />
                    <div>
                      <b>Why it's high leverage:</b> {o.demandNote}
                    </div>
                  </div>
                  <ol className="opp-steps">
                    {o.steps.map((s, i) => (
                      <li key={s.title}>
                        <span className="opp-step-num">{i + 1}</span>
                        <div>
                          <b>{s.title}</b>
                          <span>{s.detail}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <details className="opp-proof">
                    <summary>
                      Acceptance criteria &amp; proof <ChevronRight />
                    </summary>
                    <ul>
                      {o.acceptance.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                      {o.proof.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </details>
                </>
              ) : (
                <>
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
                </>
              )}

              <div className="opp-foot">
                <div className="opp-meta">
                  <span className="pill">
                    <Clock /> {o.timeframe}
                  </span>
                  <span className="pill">Effort {o.effort}/10</span>
                  <span className="pill">{isFix ? 'Template fix' : o.kind === 'upgrade' ? 'Existing hub upgrade' : 'Selective brief'}</span>
                </div>
                {isFix ? (
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => onNavigate('technical')}>
                    Open fix checklist <ArrowUpRight />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenBrief(o.id)}>
                    Open brief &amp; draft <ArrowUpRight />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <div className="note" style={{ marginTop: 16 }}>
        <Info />
        <span>
          <b>Not sure where to start?</b> Import GSC Performance + Pages data first, then ship the two P0 template fixes ({fixCount} fixes, no content). After that, add selective pages only
          where Sully's wants the service and Search Console shows real query demand. The Action Plan sequences all 16 moves over 90 days.
        </span>
      </div>
    </div>
  );
}
