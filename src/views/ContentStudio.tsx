import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Copy,
  Download,
  FileText,
  Info,
  Link2,
  PenLine,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { audit } from '../data';
import type { Opportunity } from '../types';
import { buildAiPrompt, buildDraftMarkdown, fileSlug, type EditableFields } from '../lib/briefs';
import { copyText, downloadFile, useLocalStorage } from '../lib/hooks';

interface Props {
  selectedId: string;
  onSelect: (id: string) => void;
  showToast: (msg: string) => void;
}

interface StudioEntry {
  status: string;
  title: string;
  meta: string;
  slug: string;
}

type StudioTab = 'brief' | 'draft' | 'prompt';

const STATUSES = ['Idea', 'Brief ready', 'Drafting', 'Ready for review', 'Published'];

const SIGNAL_MAP: Record<string, string[]> = {
  'heat-pump': ['heat pump vs furnace utah', 'heat pump installation utah'],
  'ac-installation': ['ac replacement cost', 'ac replacement utah'],
  'furnace-installation': ['furnace replacement utah', 'furnace replacement cost utah'],
  'indoor-air-quality': ['duct cleaning utah', 'air purifier utah'],
  'city-service-pages': ['ac repair lehi', 'furnace repair provo'],
  'local-proof': ['ac repair lehi', 'furnace repair provo'],
  'ac-cost-guide': ['ac replacement cost', 'ac replacement utah'],
  'furnace-cost-guide': ['furnace replacement cost utah', 'furnace repair utah'],
  'repair-vs-replace': ['repair or replace furnace'],
  'heat-pump-vs-furnace': ['heat pump vs furnace utah'],
  'learning-hub': ['furnace not igniting', 'ac not blowing cold air'],
  'maintenance-plan': ['ac tune up', 'hvac maintenance utah county'],
  'emergency-upgrade': ['furnace not igniting', 'ac not blowing cold air'],
  'city-hub-refresh': ['ac repair lehi', 'furnace repair provo'],
};

const SIGNAL_SEED_LABELS: Record<string, string> = {
  'heat pump vs furnace utah': 'Heat pump vs furnace',
  'heat pump installation utah': 'Heat pump installation',
  'ac replacement cost': 'AC replacement cost',
  'ac replacement utah': 'AC replacement Utah',
  'furnace replacement utah': 'Furnace replacement Utah',
  'furnace replacement cost utah': 'Furnace replacement cost Utah',
  'duct cleaning utah': 'Duct cleaning Utah',
  'air purifier utah': 'Air purifier Utah',
  'ac repair lehi': 'AC repair Lehi',
  'furnace repair provo': 'Furnace repair Provo',
  'furnace repair utah': 'Furnace repair Utah',
  'repair or replace furnace': 'Repair or replace furnace',
  'furnace not igniting': 'Furnace not igniting',
  'ac not blowing cold air': 'AC not blowing cold air',
  'ac tune up': 'AC tune-up',
  'hvac maintenance utah county': 'HVAC maintenance Utah County',
};

const PRIORITY_GROUPS = [
  { p: 'P0', label: 'P0 · Do now', color: '#e7762d' },
  { p: 'P1', label: 'P1 · Next', color: '#2f6fb2' },
  { p: 'P2', label: 'P2 · Later', color: '#8b95a3' },
] as const;

function defaultsFor(opp: Opportunity): StudioEntry {
  return { status: 'Brief ready', title: opp.seoTitle, meta: opp.metaDescription, slug: opp.slug };
}

export function ContentStudio({ selectedId, onSelect, showToast }: Props) {
  const { autocomplete } = audit;
  const opportunities = audit.opportunities.filter((o) => o.kind !== 'fix');
  const opp = opportunities.find((o) => o.id === selectedId) ?? opportunities[0];
  const [store, setStore] = useLocalStorage<Record<string, StudioEntry>>('sullys-seo-studio-v1', {});
  const [tab, setTab] = useState<StudioTab>('brief');

  useEffect(() => {
    setTab('brief');
  }, [opp.id]);

  const saved = store[opp.id];
  const entry: StudioEntry = { ...defaultsFor(opp), ...(saved ?? {}) };
  const fields: EditableFields = { title: entry.title, meta: entry.meta, slug: entry.slug };

  const save = (patch: Partial<StudioEntry>) => {
    setStore((prev) => ({ ...prev, [opp.id]: { ...defaultsFor(opp), ...(prev[opp.id] ?? {}), ...patch } }));
  };

  const draftMarkdown = useMemo(() => buildDraftMarkdown(opp, fields), [opp, fields.title, fields.meta, fields.slug]);
  const aiPrompt = useMemo(() => buildAiPrompt(opp, fields), [opp, fields.title, fields.meta, fields.slug]);

  const signals = (SIGNAL_MAP[opp.id] ?? [])
    .map((seed) => ({ seed, label: SIGNAL_SEED_LABELS[seed] ?? seed, suggestions: autocomplete[seed] ?? [] }))
    .filter((s) => s.suggestions.length > 0);

  const doCopy = async (text: string, message: string) => {
    const ok = await copyText(text);
    showToast(ok ? message : 'Copy failed — select and copy manually.');
  };

  const downloadDraft = () => {
    downloadFile(`${fileSlug(opp)}-draft.md`, draftMarkdown);
    showToast('Draft downloaded as Markdown');
  };

  const downloadPrompt = () => {
    downloadFile(`${fileSlug(opp)}-ai-prompt.txt`, aiPrompt, 'text/plain;charset=utf-8');
    showToast('AI prompt downloaded');
  };

  const titleOver = fields.title.length > 60 || fields.title.length < 20;
  const metaOver = fields.meta.length > 160 || fields.meta.length < 70;

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Content Studio · selective briefs only</span>
          <h1>
            Publish selectively. <em>Answer faster.</em>
          </h1>
          <p>
            These {opportunities.length} briefs exist only where a real service or query gap does. Tune the SEO fields, start from the brief, then use the starter draft or AI prompt.
            Target 700–1,000 focused words for service pages — never pad to a word count.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onSelect('heat-pump')}>
          <Sparkles /> Jump to top P0 page brief
        </button>
      </div>

      <div className="studio-layout">
        {/* Brief library */}
        <aside className="card studio-list" aria-label="Brief library">
          <div className="studio-list-head">
            <b>Selective briefs</b>
            <span>{opportunities.length} briefs</span>
          </div>
          <div className="studio-mobile-select-wrap">
            <label className="sr-only" htmlFor="studio-brief-select">
              Choose a brief
            </label>
            <select id="studio-brief-select" className="studio-mobile-select" value={opp.id} onChange={(e) => onSelect(e.target.value)}>
              {PRIORITY_GROUPS.map((group) => (
                <optgroup key={group.p} label={group.label}>
                  {opportunities
                    .filter((o) => o.priority === group.p)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.shortTitle}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="studio-list-items">
            {PRIORITY_GROUPS.map((group) => {
              const items = opportunities.filter((o) => o.priority === group.p);
              return (
                <div key={group.p}>
                  <div className="studio-group-label">
                    <span className="dot" style={{ background: group.color }} /> {group.label}
                  </div>
                  {items.map((o) => {
                    const st = store[o.id]?.status;
                    const dotColor = st === 'Published' ? '#1c8b74' : st === 'Ready for review' ? '#2f6fb2' : st === 'Drafting' ? '#d99a1e' : undefined;
                    return (
                      <button key={o.id} type="button" className={`studio-list-item ${o.id === opp.id ? 'active' : ''}`} onClick={() => onSelect(o.id)}>
                        <b>{o.shortTitle}</b>
                        <span>{o.targetKeyword}</span>
                        {dotColor && <i className="status-dot" style={{ background: dotColor, boxShadow: `0 0 0 3px ${dotColor}26` }} title={`Status: ${st}`} />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Workspace */}
        <section className="card studio-work">
          <div className="studio-head">
            <div className="studio-head-top">
              <span className={`pill pill-${opp.priority.toLowerCase()}`}>{opp.priority === 'P0' ? 'P0 · Do now' : opp.priority === 'P1' ? 'P1 · Next' : 'P2 · Selective'}</span>
              <span className={`pill ${opp.kind === 'page' ? 'pill-orange' : opp.kind === 'guide' ? 'pill-outline' : 'pill-navy'}`}>{opp.kind === 'page' ? 'New page' : opp.kind === 'guide' ? 'Guide' : 'Hub upgrade'}</span>
              <span className="pill pill-outline">{opp.cluster}</span>
              <span className="pill">
                <Clock /> {opp.timeframe}
              </span>
              <span className="pill">
                <Zap /> Impact {opp.impact}/10
              </span>
              <span className="pill">Effort {opp.effort}/10</span>
            </div>
            <h2>{opp.title}</h2>
            <p className="studio-head-sub">{opp.angle}</p>
            <div className="studio-actions">
              <label className="sr-only" htmlFor="studio-status">
                Brief status
              </label>
              <select id="studio-status" className="status-select" value={entry.status} onChange={(e) => save({ status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    Status: {s}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => doCopy(aiPrompt, 'AI prompt copied to clipboard')}>
                <Copy /> Copy AI prompt
              </button>
              <button type="button" className="btn btn-dark btn-sm" onClick={downloadDraft}>
                <Download /> Download brief + draft
              </button>
            </div>
          </div>

          <div className="studio-tabs" role="tablist" aria-label="Studio tabs">
            <button type="button" role="tab" aria-selected={tab === 'brief'} className={`studio-tab ${tab === 'brief' ? 'active' : ''}`} onClick={() => setTab('brief')}>
              <FileText /> Brief
            </button>
            <button type="button" role="tab" aria-selected={tab === 'draft'} className={`studio-tab ${tab === 'draft' ? 'active' : ''}`} onClick={() => setTab('draft')}>
              <PenLine /> Draft starter
            </button>
            <button type="button" role="tab" aria-selected={tab === 'prompt'} className={`studio-tab ${tab === 'prompt' ? 'active' : ''}`} onClick={() => setTab('prompt')}>
              <Sparkles /> AI prompt
            </button>
          </div>

          <div className="studio-body">
            {/* Editable SEO fields */}
            <div className="seo-fields">
              <div className="field">
                <label htmlFor="seo-title">
                  Title tag <span className={`char-count ${titleOver ? 'over' : ''}`}>{fields.title.length}/60</span>
                </label>
                <input id="seo-title" type="text" value={fields.title} onChange={(e) => save({ title: e.target.value })} spellCheck={false} />
              </div>
              <div className="field meta-field">
                <label htmlFor="seo-meta">
                  Meta description <span className={`char-count ${metaOver ? 'over' : ''}`}>{fields.meta.length}/160</span>
                </label>
                <textarea id="seo-meta" value={fields.meta} onChange={(e) => save({ meta: e.target.value })} spellCheck={false} />
              </div>
              <div className="field">
                <label htmlFor="seo-slug">URL slug</label>
                <input id="seo-slug" type="text" value={fields.slug} onChange={(e) => save({ slug: e.target.value })} spellCheck={false} />
              </div>
            </div>
            <div className="studio-meta-chips">
              <span className="pill">
                <b>Keyword:</b> {opp.targetKeyword}
              </span>
              <span className="pill">
                <b>Words:</b> {opp.wordTarget}
              </span>
              <span className="pill" title={opp.h1}>
                <b>H1:</b> {opp.h1.length > 56 ? `${opp.h1.slice(0, 56)}…` : opp.h1}
              </span>
              <span className="pill">
                <b>Intent:</b> {opp.intent}
              </span>
            </div>

            {tab === 'brief' && (
              <div className="brief-grid">
                <div>
                  <div className="brief-section">
                    <h3>
                      <Target /> Angle &amp; audience
                    </h3>
                    <p className="brief-angle">{opp.angle}</p>
                    <div className="audience-line">
                      <Users />
                      <span>{opp.audience}</span>
                    </div>
                  </div>

                  <div className="brief-section">
                    <h3>
                      <FileText /> Page outline
                    </h3>
                    <div className="outline-list">
                      {opp.outline.map((sec, i) => (
                        <div className="outline-item" key={sec.h2}>
                          <span className="outline-num">{i + 1}</span>
                          <div>
                            <h4>{sec.h2}</h4>
                            <div className="outline-note">{sec.notes}</div>
                            {sec.bullets && sec.bullets.length > 0 && (
                              <ul className="outline-bullets">
                                {sec.bullets.map((b) => (
                                  <li key={b}>{b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="brief-section">
                    <h3>
                      <Search /> FAQs to answer
                    </h3>
                    <div className="faq-list">
                      {opp.faqs.map((f) => (
                        <div className="faq-item" key={f.q}>
                          <b>{f.q}</b>
                          <p>{f.a}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="side-card orange">
                    <h4>
                      <ShieldCheck /> Why this page earns its place
                    </h4>
                    <p>{opp.evidence}</p>
                    <ul style={{ marginTop: 10 }}>
                      {opp.proof.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                    <p style={{ marginTop: 10 }}>
                      <b>Why now:</b> {opp.whyNow}
                    </p>
                  </div>

                  <div className="side-card">
                    <h4>
                      <Search /> Demand signal · {opp.demand}
                    </h4>
                    <p>{opp.demandNote}</p>
                    {signals.map((sig) => (
                      <div key={sig.seed} style={{ marginTop: 10 }}>
                        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: 4 }}>
                          {sig.label}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {sig.suggestions.slice(0, 5).map((sug) => (
                            <span className="pill" key={sug} style={{ whiteSpace: 'normal', lineHeight: 1.35 }}>
                              {sug}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    <p style={{ marginTop: 10, fontSize: 10.5, color: 'var(--ink-3)' }}>
                      Live Google Autocomplete suggestions, Dec 18, 2026. Signals query phrasing, not volume.
                    </p>
                  </div>

                  <div className="side-card">
                    <h4>
                      <Link2 /> Internal links
                    </h4>
                    <div className="link-chips">
                      {opp.internalLinks.map((l) => (
                        <div className="link-chip" key={l.to + l.label}>
                          <span>{l.label}</span>
                          <code>{l.to}</code>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="side-card">
                    <h4>
                      <ShieldCheck /> Schema &amp; conversion
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 9 }}>
                      {opp.schema.map((s) => (
                        <span className="pill pill-teal" key={s}>
                          {s}
                        </span>
                      ))}
                    </div>
                    <p>{opp.conversion}</p>
                  </div>

                  {opp.rolloutNote && (
                    <div className="side-card dark">
                      <h4>
                        <Sparkles /> Rollout note
                      </h4>
                      <p>{opp.rolloutNote}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'draft' && (
              <div>
                <div className="doc-toolbar">
                  <span>
                    Starter draft = real intro + FAQs, with section direction and proof points. Replace the editor notes with final prose — or use the AI prompt for a full first draft.
                  </span>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => doCopy(draftMarkdown, 'Starter draft copied as Markdown')}>
                      <Copy /> Copy draft
                    </button>
                    <button type="button" className="btn btn-dark btn-sm" onClick={downloadDraft}>
                      <Download /> Download .md
                    </button>
                  </div>
                </div>
                <article className="doc-preview">
                  <div className="doc-kicker">Starter draft · {opp.cluster}</div>
                  <h1>{opp.h1}</h1>
                  <div className="doc-meta-line">
                    <span className="pill pill-orange">{fields.slug}</span>
                    <span className="pill">{opp.wordTarget} words</span>
                    <span className="pill">{opp.intent}</span>
                    <span className="pill">Target: {opp.targetKeyword}</span>
                  </div>
                  <p className="doc-intro">{opp.intro}</p>

                  {opp.outline.map((sec) => (
                    <section className="doc-section" key={sec.h2}>
                      <h2>{sec.h2}</h2>
                      <div className="doc-editor-note">Editor note: {sec.notes}</div>
                      {sec.bullets && sec.bullets.length > 0 ? (
                        <ul className="doc-bullets">
                          {sec.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ marginTop: 9, fontSize: 12.5, lineHeight: 1.65, color: 'var(--ink-2)' }}>
                          Answer the questions below in this section, using real examples from Sully's jobs. [CONFIRM details with Chris.]
                        </p>
                      )}
                    </section>
                  ))}

                  <section className="doc-faq">
                    <h2>Frequently asked questions</h2>
                    {opp.faqs.map((f) => (
                      <div className="doc-faq-item" key={f.q}>
                        <h3>{f.q}</h3>
                        <p>{f.a}</p>
                      </div>
                    ))}
                  </section>

                  <div className="doc-end">
                    <b>Before publishing:</b> confirm prices, offers, rebate details, review quotes and technical claims with Chris. Add the internal links, FAQPage schema and a clear call/text CTA.
                    <div className="doc-html">
                      Internal links: {opp.internalLinks.map((l) => `${l.label} → ${l.to}`).join(' · ')}
                    </div>
                  </div>
                </article>
              </div>
            )}

            {tab === 'prompt' && (
              <div>
                <div className="doc-toolbar">
                  <span className="prompt-tip" style={{ marginBottom: 0 }}>
                    <Sparkles /> Paste into ChatGPT, Claude or Gemini. The prompt includes brand facts, guardrails, outline, FAQs and internal links.
                  </span>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => doCopy(aiPrompt, 'AI prompt copied to clipboard')}>
                      <Copy /> Copy AI prompt
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={downloadPrompt}>
                      <Download /> Download .txt
                    </button>
                  </div>
                </div>
                <pre className="prompt-box">{aiPrompt}</pre>
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="note" style={{ marginTop: 16 }}>
        <Info />
        <span>
          <b>Saved locally:</b> brief status and your edited title, meta and slug persist in this browser via localStorage. Always confirm prices, rebates, reviews and technical
          claims with Chris before publishing. Two template fixes (trust proof and title/meta cleanup) live in the Technical Audit — they are not content briefs.
        </span>
      </div>
    </div>
  );
}
