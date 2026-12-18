import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, CircleAlert, Download, FileSpreadsheet, FileUp, Info, RotateCcw, TriangleAlert } from 'lucide-react';
import { audit } from '../data';
import { buildDemoIndex, INDEX_TEMPLATE, normalizeUrl, parseIndexCsv, prettyUrl, type IndexDataset } from '../lib/search';
import { downloadFile, useLocalStorage } from '../lib/hooks';

interface Props {
  showToast: (msg: string) => void;
}

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso;
  }
};

export function IndexationPanel({ showToast }: Props) {
  const [data, setData] = useLocalStorage<IndexDataset | null>('sullys-seo-gsc-index-v1', null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  const analyze = (ds: IndexDataset) => {
    const rows = ds.rows;
    const indexed = rows.filter((r) => r.status === 'indexed').length;
    const notIndexed = rows.filter((r) => r.status === 'not_indexed').length;
    const other = rows.filter((r) => r.status === 'other').length;
    const byUrl = new Map(rows.map((r) => [normalizeUrl(r.url), r]));
    const sitemapKeys = new Set(audit.technical.pages.map((p) => normalizeUrl(p.url)));
    const matches = audit.technical.pages.map((p) => {
      const hit = byUrl.get(normalizeUrl(p.url));
      return { page: p, row: hit };
    });
    const missing = matches.filter((m) => !m.row);
    const notIdx = matches.filter((m) => m.row?.status === 'not_indexed');
    const indexedSitemap = matches.filter((m) => m.row?.status === 'indexed').length;
    const extra = rows.filter((r) => !sitemapKeys.has(normalizeUrl(r.url)));
    const reasons = new Map<string, number>();
    for (const r of rows.filter((x) => x.status === 'not_indexed')) {
      const key = r.reason || r.rawStatus || 'No reason provided';
      reasons.set(key, (reasons.get(key) ?? 0) + 1);
    }
    return {
      indexed, notIndexed, other, missing, notIdx, indexedSitemap, extra, matches,
      reasons: [...reasons.entries()].sort((a, b) => b[1] - a[1]),
      issues: matches.filter((m) => !m.row || m.row.status !== 'indexed'),
    };
  };

  const analysis = useMemo(() => (data ? analyze(data) : null), [data]);

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setError('');
    try {
      const text = await file.text();
      const ds = parseIndexCsv(text, file.name);
      setData(ds);
      setShowAll(false);
      showToast(`Indexation CSV imported — ${ds.rows.length} URLs parsed locally`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not parse that CSV.';
      setError(msg);
      showToast('Indexation import failed — check the error below');
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const loadDemo = () => {
    setError('');
    setData(buildDemoIndex());
    setShowAll(false);
    showToast('Demo indexation data loaded — illustrative, not your Search Console');
  };

  const clear = () => {
    setData(null);
    setShowAll(false);
    showToast('Indexation data cleared');
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept=".csv,text/csv"
      style={{ display: 'none' }}
      onChange={(e) => handleFile(e.target.files?.[0])}
      aria-label="Choose Search Console pages indexing CSV"
    />
  );

  if (!data || !analysis) {
    return (
      <div className="import-empty">
        {fileInput}
        <div className="import-empty-icon">
          <FileUp />
        </div>
        <div className="import-empty-copy">
          <h3>Is every one of Sully's 57 pages indexed?</h3>
          <p>
            In Search Console open <b>Indexing → Pages</b>, click <b>Export</b> and import the CSV here. We'll match it against all 57 sitemap URLs and show what's indexed, what isn't
            and why.
          </p>
          <div className="import-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => inputRef.current?.click()}>
              <FileSpreadsheet /> Choose Pages CSV
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadDemo}>
              Preview with demo data
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadFile('gsc-pages-indexing-template.csv', INDEX_TEMPLATE, 'text/csv;charset=utf-8')}>
              <Download /> CSV template
            </button>
          </div>
          <p className="import-privacy">Parsed in this browser only — the file is never uploaded to a server.</p>
        </div>
      </div>
    );
  }

  const ds = data;
  const a = analysis;
  const coveragePct = Math.round((a.indexedSitemap / audit.technical.pages.length) * 100);

  return (
    <div>
      {fileInput}
      <div className={`import-banner ${ds.source === 'demo' ? 'demo' : ''}`}>
        <div className="import-banner-main">
          <span className={`pill ${ds.source === 'demo' ? 'pill-orange' : 'pill-teal'}`}>{ds.source === 'demo' ? 'Demo data · illustrative' : 'Imported CSV · local only'}</span>
          <b>{ds.fileName}</b>
          <span>
            {ds.rows.length} rows · {fmtDate(ds.importedAt)}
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

      {ds.source === 'demo' && (
        <div className="note warn" style={{ marginTop: 10 }}>
          <Info />
          <span>
            <b>Demo preview only.</b> These indexed/not-indexed statuses are illustrative so you can see how the report works. Import your real Search Console Pages CSV to replace them.
          </span>
        </div>
      )}

      <div className="index-summary">
        <div className="index-stat">
          <span>Indexed in export</span>
          <b>{a.indexed}</b>
          <small>of {ds.rows.length} URLs</small>
        </div>
        <div className="index-stat warn">
          <span>Not indexed</span>
          <b>{a.notIndexed}</b>
          <small>in the export</small>
        </div>
        <div className="index-stat">
          <span>Sitemap URLs confirmed indexed</span>
          <b>
            {a.indexedSitemap}<small>/{audit.technical.pages.length}</small>
          </b>
          <div className="mini-bar">
            <span style={{ width: `${coveragePct}%` }} />
          </div>
        </div>
        <div className="index-stat warn">
          <span>Needs attention</span>
          <b>{a.issues.length}</b>
          <small>{a.missing.length} not in export · {a.notIdx.length} not indexed</small>
        </div>
      </div>

      <div className="index-columns">
        <div className="index-col">
          <h4>
            <CircleAlert /> Sitemap URLs to check
          </h4>
          {a.issues.length === 0 ? (
            <div className="note teal">
              <CheckCircle2 />
              <span>Every sitemap URL in the export is indexed. Confirm again after publishing new pages.</span>
            </div>
          ) : (
            <>
              <div className="index-alert-list">
                {(showAll ? a.issues : a.issues.slice(0, 8)).map(({ page, row }) => (
                  <div className="index-alert-row" key={page.path}>
                    <div>
                      <b>{page.path}</b>
                      <small>{page.type}</small>
                    </div>
                    <div className="index-alert-status">
                      {row ? (
                        <>
                          <span className="pill pill-red">Not indexed</span>
                          <small>{row.reason || row.rawStatus}</small>
                        </>
                      ) : (
                        <>
                          <span className="pill">Not in export</span>
                          <small>May be indexed under another URL, filtered out, or not discovered yet</small>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {a.issues.length > 8 && (
                <button type="button" className="text-link navy" style={{ marginTop: 8 }} onClick={() => setShowAll((v) => !v)}>
                  {showAll ? 'Show fewer' : `Show all ${a.issues.length}`}
                </button>
              )}
            </>
          )}
          {a.extra.length > 0 && (
            <p className="import-privacy" style={{ marginTop: 10 }}>
              {a.extra.length} URL{a.extra.length === 1 ? '' : 's'} in the export {a.extra.length === 1 ? 'is' : 'are'} not in Sully's sitemap (e.g. tagged or legacy URLs):{' '}
              {a.extra.slice(0, 3).map((r) => prettyUrl(r.url)).join(', ')}
              {a.extra.length > 3 ? '…' : ''}.
            </p>
          )}
          {ds.source !== 'demo' && (
            <div className="note" style={{ marginTop: 12 }}>
              <ArrowUpRight />
              <span>Open any URL in Search Console's URL Inspection tool before changing it — a missing URL in the export is a prompt to check, not proof of a problem.</span>
            </div>
          )}
        </div>

        <div className="index-col">
          <h4>
            <TriangleAlert /> Why pages aren't indexed
          </h4>
          {a.reasons.length === 0 ? (
            <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.6 }}>
              No “Not indexed” rows in this export.
            </p>
          ) : (
            <div className="reason-list">
              {a.reasons.slice(0, 6).map(([reason, count]) => (
                <div className="reason-row" key={reason}>
                  <span>{reason}</span>
                  <b>{count}</b>
                </div>
              ))}
            </div>
          )}
          {ds.source === 'demo' && (
            <p className="import-privacy" style={{ marginTop: 12 }}>
              Demo note: Sully's full crawl found 22 on-page issues, including two orphan pages (<b>/coupons/</b> and <b>/scholarship/</b>) with zero inbound internal links — a likely
              reason Google deprioritizes discovery.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
