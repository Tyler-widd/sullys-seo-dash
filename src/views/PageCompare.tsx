import { useState } from 'react';
import { ArrowUpRight, BookOpen, CircleMinus, ExternalLink, Info, Sparkles, Target } from 'lucide-react';
import { audit, fmt } from '../data';
import type { PageCell, SiteId } from '../types';
import { SiteLogo } from '../components/ui';

const TOPIC_TO_BRIEF: Record<string, string | null> = {
  ac_repair: 'repair-vs-replace',
  furnace_repair: 'repair-vs-replace',
  ac_install: 'ac-installation',
  furnace_install: 'furnace-installation',
  maintenance: null,
  heat_pump: 'heat-pump',
  air_quality: 'indoor-air-quality',
  emergency: null,
  local_lehi: 'local-proof',
};

const stripProtocol = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

function metricClass(ok: boolean) {
  return ok ? 'ok' : 'no';
}

export function PageCompare({ onOpenBrief }: { onOpenBrief: (id: string) => void }) {
  const { pageCompare, pageCompareOrder, siteOrder, sites } = audit;
  const [active, setActive] = useState<string>('ac_repair');
  const topic = pageCompare[active];
  const maxWords = Math.max(...siteOrder.map((id) => topic.cells[id].words ?? 0), 1);
  const sullysWords = topic.cells.sullys.words ?? 0;

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Page comparison</span>
          <h1>
            Same topic. <em>Very different pages.</em>
          </h1>
          <p>
            Pick a topic and compare the page each site actually uses to compete for it. Word counts show how much is answered on the page — not a ranking factor. Google has no
            preferred word count; the goal is the clearest answer to the homeowner's question.
          </p>
        </div>
      </div>

      <div className="tabs-row topic-tabs" role="tablist" aria-label="Comparison topics">
        {pageCompareOrder.map((key) => (
          <button key={key} type="button" role="tab" aria-selected={active === key} className={`chip ${active === key ? 'active' : ''}`} onClick={() => setActive(key)}>
            {pageCompare[key].label}
          </button>
        ))}
      </div>

      <div className="pc-insight">
        <div className="insight-box read">
          <BookOpen />
          <div>
            <b>What the pages say</b>
            <p>{topic.insight}</p>
          </div>
        </div>
        <div className="insight-box win">
          <Sparkles />
          <div>
            <b>What good looks like for Sully's</b>
            <p>{topic.win}</p>
          </div>
        </div>
      </div>

      <section className="pc-grid" aria-live="polite">
        {siteOrder.map((id: SiteId) => {
          const s = sites[id];
          const cell: PageCell = topic.cells[id];
          if (!cell.exists) {
            return (
              <article key={id} className={`pc-card gap ${s.isClient ? 'client' : ''}`}>
                <div className="pc-head">
                  <SiteLogo site={s} size="sm" />
                  <div className="pc-head-name">
                    <b>{s.name}</b>
                    <span>{s.domain}</span>
                  </div>
                  <span className="pc-type">{cell.pageType}</span>
                </div>
                <div className="pc-gap-body">
                  <span className="pc-gap-icon">
                    <CircleMinus />
                  </span>
                  <h4>No dedicated page</h4>
                  <p>{cell.note}</p>
                  {s.isClient && TOPIC_TO_BRIEF[active] ? (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenBrief(TOPIC_TO_BRIEF[active] as string)}>
                      Open the content brief <ArrowUpRight />
                    </button>
                  ) : (
                    <span className="pill pill-teal" style={{ marginTop: 14 }}>
                      Opening for Sully's
                    </span>
                  )}
                </div>
              </article>
            );
          }

          const words = cell.words ?? 0;
          const w = Math.max(4, (words / maxWords) * 100);
          const schemas = [...new Set(cell.schemas ?? [])].filter((x) => !['WebSite', 'WebPage', 'ImageObject', 'PostalAddress', 'Person', 'Organization'].includes(x));
          const visibleSchemas = schemas.slice(0, 5);
          const ratio = sullysWords > 0 ? words / sullysWords : null;
          return (
            <article key={id} className={`pc-card ${s.isClient ? 'client' : ''}`}>
              <div className="pc-head">
                <SiteLogo site={s} size="sm" />
                <div className="pc-head-name">
                  <b>{s.name}</b>
                  <span>{s.domain}</span>
                </div>
                <span className="pc-type">{cell.pageType}</span>
              </div>
              <div className="pc-body">
                <div className="pc-words-row">
                  <div className="pc-words">
                    {fmt(words)} <small>words</small>
                  </div>
                  {s.isClient ? (
                    <span className="pill pill-orange">Your page</span>
                  ) : ratio ? (
                    <span className={`pill ${ratio >= 1 ? 'pill-teal' : 'pill-outline'}`}>{ratio.toFixed(1)}× Sully's</span>
                  ) : null}
                </div>
                <div className="pc-words-bar" aria-hidden="true">
                  <span style={{ width: `${w}%` }} />
                </div>
                <div className="pc-words-scale">
                  <span>0</span>
                  <span>bar scaled to {fmt(maxWords)} words</span>
                </div>

                <a className="pc-page-link" href={cell.url} target="_blank" rel="noreferrer" title={cell.url}>
                  <span>{stripProtocol(cell.url ?? '')}</span>
                  <ExternalLink />
                </a>

                <div className="pc-metrics">
                  <div className="pc-metric">
                    <b>{cell.h2Count}</b>
                    <span>H2s</span>
                  </div>
                  <div className="pc-metric">
                    <b className={metricClass(!!cell.faqSchema)}>{cell.faqSchema ? 'Yes' : 'No'}</b>
                    <span>FAQ</span>
                  </div>
                  <div className="pc-metric">
                    <b className={metricClass(cell.h1Count === 1)}>{cell.h1Count}</b>
                    <span>H1</span>
                  </div>
                  <div className="pc-metric">
                    <b className={metricClass((cell.titleLength ?? 0) >= 20 && (cell.titleLength ?? 0) <= 60)}>{cell.titleLength}</b>
                    <span>Title</span>
                  </div>
                  <div className="pc-metric">
                    <b className={metricClass((cell.metaLength ?? 0) >= 70 && (cell.metaLength ?? 0) <= 160)}>{cell.metaLength}</b>
                    <span>Meta</span>
                  </div>
                </div>

                <div className="pc-schemas">
                  {visibleSchemas.map((sc) => (
                    <span className="pill" key={sc}>
                      {sc}
                    </span>
                  ))}
                  {schemas.length > visibleSchemas.length && <span className="pill">+{schemas.length - visibleSchemas.length}</span>}
                  {schemas.length === 0 && <span className="pill">No structured data</span>}
                </div>

                {cell.note && <div className={`pc-note ${s.isClient ? 'flag' : ''}`}>{cell.note}</div>}
              </div>
            </article>
          );
        })}
      </section>

      <div className="pc-foot">
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', maxWidth: 860 }}>
          <Info size={15} style={{ flex: '0 0 auto', marginTop: 2, color: 'var(--ink-3)' }} />
          <span>
            <b>How to read this:</b> words = main-content word count from the live page (a scope proxy, not a ranking factor). FAQ = FAQPage schema in the page's JSON-LD. H1 = number of H1
            tags. Title and Meta = character counts — green sits in the recommended range (title 20–60, meta 70–160). Bar is scaled to the longest page in the selected topic.
          </span>
        </div>
        {TOPIC_TO_BRIEF[active] ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onOpenBrief(TOPIC_TO_BRIEF[active] as string)}>
            <Target /> Open related brief: {audit.opportunities.find((o) => o.id === TOPIC_TO_BRIEF[active])?.shortTitle}
          </button>
        ) : (
          <span className="pill pill-teal">
            <Info size={12} /> No new page needed here — fix the existing page first
          </span>
        )}
      </div>
    </div>
  );
}
