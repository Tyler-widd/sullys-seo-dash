import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Gauge,
  Info,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PILLARS, audit } from '../data';
import { ScoreRing } from '../components/ui';
import { useLocalStorage } from '../lib/hooks';

interface Props {
  onOpenBrief: (id: string) => void;
  showToast: (msg: string) => void;
}

export function ActionPlan({ onOpenBrief, showToast }: Props) {
  const { roadmap, overview, sites, meta } = audit;
  const [done, setDone] = useLocalStorage<string[]>('sullys-seo-plan-v1', []);
  const client = sites.sullys;
  const modeled = overview.modeled;

  const allItems = roadmap.phases.flatMap((p) => p.items);
  const total = allItems.length;
  const doneCount = allItems.filter((i) => done.includes(i.id)).length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const remaining = total - doneCount;

  const toggle = (id: string) => {
    setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const reset = () => {
    setDone([]);
    showToast('Plan progress reset');
  };

  const modeledPillars: Record<string, number> = {
    content: modeled.content,
    breadth: modeled.breadth,
    local: modeled.local,
    tech: modeled.tech,
    speed: modeled.speed,
  };

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">90-day roadmap</span>
          <h1>
            Sixteen moves. <em>Ninety days.</em>
          </h1>
          <p>{roadmap.summary}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onOpenBrief('heat-pump')}>
          <Sparkles /> Start with the heat pump brief
        </button>
      </div>

      {/* Hero */}
      <section className="plan-hero">
        <div>
          <div className="hero-eyebrow">
            <span className="live-dot" /> Your 90-day plan
          </div>
          <h2>
            Close the content gap.
            <br />
            <em>Keep the speed moat.</em>
          </h2>
          <p>
            Check off moves as they ship. The modeled benchmark score climbs from {client.score.toFixed(1)} today to {modeled.total.toFixed(1)} if every move lands — without giving up
            Sully's speed advantage.
          </p>
          <div className="plan-progress-wrap">
            <div className="plan-progress-label">
              <span>
                <b>{doneCount}</b> of {total} moves done {remaining === 0 ? '· plan complete' : `· ${remaining} to go`}
              </span>
              <b>{pct}%</b>
            </div>
            <div className="plan-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneCount} aria-label="Plan progress">
              <span style={{ width: `${pct}%` }} />
            </div>
            <div className="plan-progress-foot">
              <span>Progress saves in this browser</span>
              <button type="button" className="plan-reset" onClick={reset}>
                <RotateCcw /> Reset progress
              </button>
            </div>
          </div>
        </div>

        <div className="plan-transform">
          <div className="plan-score">
            <ScoreRing score={client.score} size={112} stroke={9} color="#ff9b54" dark>
              <b style={{ fontSize: 30, color: '#fff' }}>{client.score.toFixed(1)}</b>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: 'rgba(255,255,255,.55)', marginTop: 4 }}>TODAY</span>
            </ScoreRing>
            <span>On-page benchmark</span>
          </div>
          <div className="plan-arrow">
            <ArrowRight />
            <small>Modeled</small>
          </div>
          <div className="plan-score">
            <ScoreRing score={modeled.total} size={112} stroke={9} color="#8ce0cb" dark>
              <b style={{ fontSize: 30, color: '#d9fff5' }}>{modeled.total.toFixed(1)}</b>
              <span style={{ fontSize: 9.5, fontWeight: 700, color: 'rgba(255,255,255,.55)', marginTop: 4 }}>WITH PLAN</span>
            </ScoreRing>
            <span>Modeled benchmark</span>
          </div>
        </div>
        <div className="plan-modeled-note">{modeled.note}</div>
      </section>

      <div className="plan-layout">
        {/* Phases */}
        <div className="plan-phases">
          {roadmap.phases.map((phase, idx) => {
            const phaseDone = phase.items.filter((i) => done.includes(i.id)).length;
            const complete = phaseDone === phase.items.length;
            const badgeSmall = phase.id === 'now' ? 'Now' : phase.id === 'next' ? 'Next' : 'Later';
            return (
              <article className="card phase-card" key={phase.id}>
                <div className="phase-head">
                  <div className="phase-badge">
                    <b>{String(idx + 1).padStart(2, '0')}</b>
                    <small>{badgeSmall}</small>
                  </div>
                  <div className="phase-head-copy">
                    <div className="phase-label">{phase.label}</div>
                    <h3>{phase.title}</h3>
                    <p>{phase.summary}</p>
                  </div>
                  <span className={`phase-progress ${complete ? 'complete' : ''}`}>
                    {phaseDone}/{phase.items.length} done
                  </span>
                </div>
                <div className="plan-items">
                  {phase.items.map((item) => {
                    const isDone = done.includes(item.id);
                    return (
                      <div className={`plan-item ${isDone ? 'done' : ''}`} key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={`Mark "${item.title}" as ${isDone ? 'not done' : 'done'}`}
                          className="check-btn"
                          onClick={() => toggle(item.id)}
                        >
                          <Check />
                        </button>
                        <div className="plan-item-main">
                          <div className="plan-item-title">{item.title}</div>
                          <div className="plan-item-detail">{item.detail}</div>
                          <div className="plan-item-meta">
                            <span className="plan-owner">
                              <Users /> {item.owner}
                            </span>
                            <span className={`pill ${item.impact === 'High' ? 'pill-orange' : ''}`}>{item.impact} impact</span>
                            <span className="pill">Effort {item.effort}</span>
                            <button type="button" className="plan-open" onClick={() => onOpenBrief(item.opportunityId)}>
                              Open brief <ArrowUpRight />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}

          <div className="note orange">
            <Info />
            <span>
              <b>How the modeled score works:</b> {modeled.note} It is a planning scenario tied to the scoring model on the Competitors tab — not a promise of rankings or leads.
            </span>
          </div>
        </div>

        {/* Rail */}
        <aside className="plan-rail">
          <section className="card rail-card">
            <h3>
              <Gauge /> What moves the score
            </h3>
            <div className="rail-sub">Current pillar scores vs the modeled end state. Content and breadth do most of the lifting.</div>
            {PILLARS.map((p) => {
              const now = client.pillars[p.key];
              const later = modeledPillars[p.key];
              return (
                <div className="shift-row" key={p.key}>
                  <div className="shift-top">
                    <span>
                      {p.label} <small style={{ opacity: 0.65 }}>· {p.weight}%</small>
                    </span>
                    <b>
                      {now.toFixed(0)} → {later.toFixed(0)}
                    </b>
                  </div>
                  <div className="shift-bar" aria-hidden="true">
                    <span className="later" style={{ width: `${later}%` }} />
                    <span className="now" style={{ width: `${now}%` }} />
                  </div>
                </div>
              );
            })}
            <div style={{ marginTop: 12, fontSize: 10.5, lineHeight: 1.5, color: 'var(--ink-3)' }}>
              Assumes 1,100 avg words on benchmark topics, all 10 page types, 12 new city × service pages (39 → 51 local URLs), tech 95 and current speed retained.
            </div>
          </section>

          <section className="card rail-card">
            <h3>
              <ShieldCheck /> Guardrails
            </h3>
            <div className="rail-sub">Rules that keep the plan credible, useful and fast.</div>
            <div className="guard-list">
              {roadmap.guardrails.map((g) => (
                <div className="guard-item" key={g.title}>
                  <ShieldCheck />
                  <div>
                    <b>{g.title}</b>
                    <p>{g.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card rail-card">
            <h3>
              <ListChecks /> How we'll measure it
            </h3>
            <div className="rail-sub">Connect Search Console next; until then, track these manually.</div>
            <ol className="measure-list">
              {roadmap.measurement.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
            <div className="rail-not-connected">{roadmap.notConnected}</div>
          </section>
        </aside>
      </div>
    </div>
  );
}
