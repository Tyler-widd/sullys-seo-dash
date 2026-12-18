import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileUp,
  Info,
  MousePointerClick,
  RotateCcw,
  Search,
  Target,
  TrendingUp,
} from 'lucide-react';
import { audit, fmt } from '../data';
import type { ViewKey } from '../types';
import { IndexationPanel } from '../components/IndexationPanel';
import { downloadFile, useLocalStorage } from '../lib/hooks';
import {
  analyzePerformance,
  buildDemoPerformance,
  parsePerformanceCsv,
  PERF_TEMPLATE,
  prettyUrl,
  type EntityRow,
  type PerfDataset,
} from '../lib/search';

interface Props {
  showToast: (msg: string) => void;
  onNavigate: (view: ViewKey) => void;
}

type EntityTab = 'queries' | 'pages';

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso;
  }
};
const fmtCtr = (ctr: number) => (ctr >= 0.1 ? `${(ctr * 100).toFixed(1)}%` : `${(ctr * 100).toFixed(2)}%`);

const pageHref = (key: string) => {
  if (/^https?:\/\//i.test(key)) return key;
  if (key.startsWith('/')) return `${audit.meta.url.replace(/\/$/, '')}${key}`;
  return undefined;
};

function entityLabel(e: EntityRow, kind: 'query' | 'page') {
  return kind === 'query' ? e.key : prettyUrl(e.key);
}

function EntityTable({
  rows,
  kind,
  search,
  showAll,
  onToggleAll,
}: {
  rows: EntityRow[];
  kind: 'query' | 'page';
  search: string;
  showAll: boolean;
  onToggleAll: () => void;
}) {
  const q = search.trim().toLowerCase();
  const filtered = q ? rows.filter((r) => r.key.toLowerCase().includes(q) || r.detail.toLowerCase().includes(q)) : rows;
  const visible = showAll ? filtered : filtered.slice(0, 15);
  const maxImpr = Math.max(1, ...rows.map((r) => r.impressions));
  return (
    <div>
      <div className="sc-table-wrap">
        <table className="sc-table">
          <thead>
            <tr>
              <th>{kind === 'query' ? 'Query' : 'Page'}</th>
              <th className="num">Clicks</th>
              <th className="num">Impressions</th>
              <th>Share of impressions</th>
              <th className="num">CTR</th>
              <th className="num">Avg. position</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const href = kind === 'page' ? pageHref(r.key) : undefined;
              return (
                <tr key={r.key}>
                  <td>
                    <div className="sc-key">
                      {href ? (
                        <a href={href} target="_blank" rel="noreferrer">
                          {entityLabel(r, kind)} <ExternalLink size={11} />
                        </a>
                      ) : (
                        <b>{entityLabel(r, kind)}</b>
                      )}
                      {r.detail && (
                        <small>
                          {kind === 'query' ? 'Top page: ' : 'Top query: '}
                          {kind === 'query' ? prettyUrl(r.detail) : r.detail}
                        </small>
                      )}
                    </div>
                  </td>
                  <td className="num">{fmt(r.clicks)}</td>
                  <td className="num">{fmt(r.impressions)}</td>
                  <td>
                    <div className="bar-track sc-share">
                      <span className="bar-fill blue" style={{ width: `${Math.max(2, (r.impressions / maxImpr) * 100)}%` }} />
                    </div>
                  </td>
                  <td className="num">{fmtCtr(r.ctr)}</td>
                  <td className="num">{r.position.toFixed(1)}</td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--ink-3)' }}>
                  No {kind} match “{search}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {filtered.length > 15 && (
        <button type="button" className="text-link navy" style={{ marginTop: 10 }} onClick={onToggleAll}>
          {showAll ? 'Show top 15' : `Show all ${filtered.length} ${kind === 'query' ? 'queries' : 'pages'}`}
        </button>
      )}
    </div>
  );
}

export function SearchConsole({ showToast, onNavigate }: Props) {
  const [data, setData] = useLocalStorage<PerfDataset | null>('sullys-seo-gsc-perf-v1', null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<EntityTab>('queries');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const analysis = useMemo(() => (data ? analyzePerformance(data) : null), [data]);
  const dsKey = data?.importedAt ?? '';

  useEffect(() => {
    if (!data) return;
    setTab(data.hasQuery ? 'queries' : 'pages');
    setSearch('');
    setShowAll(false);
  }, [dsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setError('');
    try {
      const text = await file.text();
      const ds = parsePerformanceCsv(text, file.name);
      setData(ds);
      showToast(`Performance CSV imported — ${ds.rows.length} rows parsed locally`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not parse that CSV.';
      setError(msg);
      showToast('Import failed — check the error below');
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const loadDemo = () => {
    setError('');
    setData(buildDemoPerformance());
    showToast('Demo Performance data loaded — illustrative, not your Search Console');
  };

  const clear = () => {
    setData(null);
    showToast('Performance data cleared');
  };

  const downloadActionList = () => {
    if (!analysis) return;
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ['Opportunity', 'Type', 'Query or page', 'Top page/query', 'Clicks', 'Impressions', 'CTR', 'Position', 'Est. opportunity note'];
    const lines = [header.join(',')];
    for (const r of analysis.striking) {
      lines.push(['Striking distance (pos 5–20)', r.kind, r.key, r.detail, r.clicks, r.impressions, (r.ctr * 100).toFixed(2) + '%', r.position.toFixed(1), 'Improve title, internal links and answer clarity'].map(esc).join(','));
    }
    for (const r of analysis.ctrOpps) {
      lines.push(['CTR fix (top 10, low clicks)', r.kind, r.key, r.detail, r.clicks, r.impressions, (r.ctr * 100).toFixed(2) + '%', r.position.toFixed(1), `Est. +${r.potential} clicks if CTR approaches a generic pos-${Math.round(r.position)} benchmark`].map(esc).join(','));
    }
    downloadFile('sullys-search-opportunities.csv', lines.join('\n'), 'text/csv;charset=utf-8');
    showToast('Opportunity action list downloaded');
  };

  const fileInput = (
    <input ref={inputRef} type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files?.[0])} aria-label="Choose Search Console performance CSV" />
  );

  const tabs: { key: EntityTab; label: string; count: number }[] = [];
  if (data?.hasQuery) tabs.push({ key: 'queries', label: 'Queries', count: analysis?.queries.length ?? 0 });
  if (data?.hasPage) tabs.push({ key: 'pages', label: 'Pages', count: analysis?.pages.length ?? 0 });
  const activeTab: EntityTab = tabs.some((t) => t.key === tab) ? tab : tabs[0]?.key ?? 'queries';
  const tableRows = activeTab === 'queries' ? analysis?.queries ?? [] : analysis?.pages ?? [];

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Search Console · real query data</span>
          <h1>
            Stop guessing. <em>See what already works.</em>
          </h1>
          <p>
            Import your Google Search Console exports to see which queries and pages already get impressions, where you're stuck in positions 5–20, and where titles or meta
            descriptions are leaving clicks on the table. Files are parsed in this browser and never uploaded.
          </p>
        </div>
      </div>

      {/* Performance */}
      <section className="card card-pad">
        <div className="card-head sc-perf-head">
          <div>
            <div className="card-title">
              <TrendingUp /> Performance · queries &amp; pages
            </div>
            <div className="card-sub">
              Export from Search Console → <b>Performance → Export</b>. The Queries export, Pages export, or a combined Query + Page CSV all work. Page + query mapping unlocks the
              clearest opportunities.
            </div>
          </div>
          {data && analysis && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={downloadActionList}>
                <Download /> Download action list
              </button>
            </div>
          )}
        </div>

        {!data || !analysis ? (
          <div className="sc-onboard">
            {fileInput}
            <div className="import-empty">
              <div className="import-empty-icon">
                <FileUp />
              </div>
              <div className="import-empty-copy">
                <h3>Import Search Console Performance</h3>
                <p>Use the Queries CSV, Pages CSV, or a combined Query + Page CSV. We'll calculate striking-distance queries, CTR fixes and your top pages instantly.</p>
                <div className="import-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => inputRef.current?.click()}>
                    <FileSpreadsheet /> Choose Performance CSV
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={loadDemo}>
                    Preview with demo data
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadFile('gsc-performance-template.csv', PERF_TEMPLATE, 'text/csv;charset=utf-8')}>
                    <Download /> CSV template
                  </button>
                </div>
                <p className="import-privacy">Expected columns: Query, Page, Clicks, Impressions, CTR, Position. Extra columns are ignored.</p>
                {error && (
                  <div className="import-error" role="alert">
                    {error}
                  </div>
                )}
              </div>
            </div>
            <ol className="sc-steps">
              <li>
                <b>Open Search Console</b>
                <span>Choose the sullysheatingandair.com property → Performance → Search results.</span>
              </li>
              <li>
                <b>Export the data</b>
                <span>Click Export. For the richest view, export Queries and Pages. A combined Query + Page export (e.g. from the API or bulk export) works best.</span>
              </li>
              <li>
                <b>Import here</b>
                <span>Nothing leaves your browser. Data stays in localStorage until you remove it. Use demo data if you just want to see the workflow.</span>
              </li>
            </ol>
          </div>
        ) : (
          <>
            <div className={`import-banner ${data.source === 'demo' ? 'demo' : ''}`}>
              <div className="import-banner-main">
                <span className={`pill ${data.source === 'demo' ? 'pill-orange' : 'pill-teal'}`}>{data.source === 'demo' ? 'Demo data · illustrative' : 'Imported CSV · local only'}</span>
                <b>{data.fileName}</b>
                <span>
                  {fmt(data.rows.length)} rows · {fmtDate(data.importedAt)} · {data.hasQuery && data.hasPage ? 'query + page' : data.hasQuery ? 'queries' : 'pages'}
                </span>
              </div>
              <div className="import-banner-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => inputRef.current?.click()}>
                  <FileUp /> Replace CSV
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
                  <RotateCcw /> Remove
                </button>
              </div>
            </div>
            {fileInput}

            {data.source === 'demo' && (
              <div className="note warn" style={{ marginTop: 10 }}>
                <Info />
                <span>
                  <b>Demo preview only.</b> These numbers are synthetic examples built on real Sully's URLs so you can see how the platform reads Search Console data. Replace them
                  with your real Performance export before making decisions.
                </span>
              </div>
            )}
            {error && (
              <div className="import-error" role="alert" style={{ marginTop: 10 }}>
                {error}
              </div>
            )}

            <div className="sc-kpis">
              <div className="sc-kpi">
                <span>Total clicks</span>
                <b>{fmt(analysis.totals.clicks)}</b>
                <small>from imported rows</small>
              </div>
              <div className="sc-kpi">
                <span>Total impressions</span>
                <b>{fmt(analysis.totals.impressions)}</b>
                <small>{fmt(analysis.totals.rows)} exported rows</small>
              </div>
              <div className="sc-kpi">
                <span>Average CTR</span>
                <b>{fmtCtr(analysis.totals.ctr)}</b>
                <small>clicks ÷ impressions</small>
              </div>
              <div className="sc-kpi">
                <span>Average position</span>
                <b>{analysis.totals.position.toFixed(1)}</b>
                <small>weighted by impressions</small>
              </div>
            </div>

            {/* Opportunity lists */}
            <div className="sc-opps">
              <div className="sc-opp-card">
                <div className="sc-opp-head">
                  <div>
                    <h3>
                      <Target /> Striking distance
                    </h3>
                    <p>Already visible in positions 5–20. Improve the title, internal links and answer clarity before publishing anything new.</p>
                  </div>
                  <span className="pill pill-orange">≥ {analysis.threshold} impressions</span>
                </div>
                {analysis.striking.length === 0 ? (
                  <div className="note teal">
                    <Info />
                    <span>No queries or pages meet the current striking-distance threshold. Lower-value long-tail rows may still be worth a look in the table below.</span>
                  </div>
                ) : (
                  <div className="sc-opp-list">
                    {analysis.striking.slice(0, 7).map((r) => (
                      <div className="sc-opp-row" key={`${r.kind}-${r.key}`}>
                        <div className="sc-opp-label">
                          <b>{r.key}</b>
                          {r.detail && <small>{r.kind === 'query' ? prettyUrl(r.detail) : r.detail}</small>}
                        </div>
                        <div className="sc-opp-stats">
                          <span>
                            <small>Pos</small> {r.position.toFixed(1)}
                          </span>
                          <span>
                            <small>Impr</small> {fmt(r.impressions)}
                          </span>
                        </div>
                        <span className="sc-act">Title · links · answer</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="sc-opp-card">
                <div className="sc-opp-head">
                  <div>
                    <h3>
                      <MousePointerClick /> CTR fixes
                    </h3>
                    <p>Top-10 rankings with fewer clicks than a typical result in that position. Start with the title tag and meta description — no new content required.</p>
                  </div>
                  <span className="pill pill-orange">≥ {analysis.threshold} impressions</span>
                </div>
                {analysis.ctrOpps.length === 0 ? (
                  <div className="note teal">
                    <Info />
                    <span>No top-10 query or page is far enough below the generic CTR benchmark to flag. Check back after more data accumulates.</span>
                  </div>
                ) : (
                  <div className="sc-opp-list">
                    {analysis.ctrOpps.slice(0, 7).map((r) => (
                      <div className="sc-opp-row" key={`${r.kind}-ctr-${r.key}`}>
                        <div className="sc-opp-label">
                          <b>{r.key}</b>
                          {r.detail && <small>{r.kind === 'query' ? prettyUrl(r.detail) : r.detail}</small>}
                        </div>
                        <div className="sc-opp-stats">
                          <span>
                            <small>Pos</small> {r.position.toFixed(1)}
                          </span>
                          <span>
                            <small>CTR</small> {fmtCtr(r.ctr)}
                          </span>
                          <span>
                            <small>Typical</small> {fmtCtr(r.expectedCtr)}
                          </span>
                        </div>
                        <span className="sc-act">Rewrite title + meta</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {analysis.zeroClicks.length > 0 && (
              <div className="sc-zero">
                <div className="sc-zero-head">
                  <Eye />
                  <b>Zero-click queries with impressions</b>
                  <span>These are questions Google already associates with Sully's — check whether the landing page answers them clearly.</span>
                </div>
                <div className="sc-zero-chips">
                  {analysis.zeroClicks.map((r) => (
                    <span key={r.key} className="pill" title={`${fmt(r.impressions)} impressions · avg position ${r.position.toFixed(1)}${r.detail ? ` · ${r.detail}` : ''}`}>
                      {r.key} <small style={{ opacity: 0.6 }}>· {fmt(r.impressions)} impr · pos {r.position.toFixed(1)}</small>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Data table */}
            <div className="sc-table-head">
              <div>
                <h3>Queries &amp; pages</h3>
                <p>Sorted by impressions. Search to filter; click a page to open it on sullysheatingandair.com.</p>
              </div>
              <div className="sc-table-controls">
                {tabs.length > 1 && (
                  <div className="tabs-row">
                    {tabs.map((t) => (
                      <button key={t.key} type="button" className={`chip ${activeTab === t.key ? 'active' : ''}`} onClick={() => { setTab(t.key); setSearch(''); setShowAll(false); }}>
                        {t.label} <span style={{ opacity: 0.65 }}>{fmt(t.count)}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="search-box" style={{ minWidth: 190 }}>
                  <Search />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setShowAll(false); }}
                    placeholder={activeTab === 'queries' ? 'Search queries…' : 'Search pages…'}
                    aria-label="Search imported rows"
                  />
                </div>
              </div>
            </div>
            <EntityTable rows={tableRows} kind={activeTab === 'queries' ? 'query' : 'page'} search={search} showAll={showAll} onToggleAll={() => setShowAll((v) => !v)} />

            <div className="sc-notes">
              <div className="note">
                <Info />
                <span>
                  Totals are weighted by impressions from the imported rows. The "Typical CTR" column is a generic industry curve by position — not Google data and not a promise.
                  Validate every rewrite by comparing CTR before and after over 2–3 weeks. Rows with fewer than {analysis.threshold} impressions are left out of the opportunity lists.
                </span>
              </div>
              <div className="note">
                <ClipboardList />
                <span>
                  <b>How to turn these into action:</b> rewrite titles/metas for CTR fixes; add internal links and a direct answer for striking-distance rows; only create a new page
                  when a query has clear impressions/intent and no relevant page exists. Use Priority Fixes for the current action list.
                </span>
              </div>
            </div>
          </>
        )}
        {error && (!data || !analysis) && null}
      </section>

      {/* Indexation */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <FileSpreadsheet /> Indexation · are all 57 pages in Google?
            </div>
            <div className="card-sub">
              Export <b>Indexing → Pages</b> from Search Console and import it here. We match the export against every URL in Sully's sitemap and surface anything that isn't indexed.
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('technical')}>
            Open full technical audit <ArrowUpRight />
          </button>
        </div>
        <IndexationPanel showToast={showToast} />
      </section>
    </div>
  );
}
