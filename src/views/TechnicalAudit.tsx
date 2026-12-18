import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Gauge,
  Info,
  Link2,
  Search,
  ShieldCheck,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import { audit, clamp, fmt, fmtSec } from '../data';
import type { ViewKey } from '../types';
import { IndexationPanel } from '../components/IndexationPanel';

interface Props {
  showToast: (msg: string) => void;
  onNavigate: (view: ViewKey) => void;
}

type FilterKey = 'issues' | 'all' | 'titles' | 'meta' | 'city' | 'service';

const FILTERS: { key: FilterKey; label: string; count: number }[] = [
  { key: 'issues', label: 'Fix list', count: audit.technical.summary.fixPages },
  { key: 'all', label: 'All pages', count: audit.technical.pages.length },
  { key: 'titles', label: 'Titles > 60', count: audit.technical.summary.titleLong },
  { key: 'meta', label: 'Meta > 160', count: audit.technical.summary.metaLong },
  { key: 'city', label: 'City hubs', count: audit.technical.summary.cityHubs },
  { key: 'service', label: 'Service pages', count: audit.technical.summary.servicePages },
];

export function TechnicalAudit({ showToast, onNavigate }: Props) {
  const { technical, sites, opportunities } = audit;
  const ts = technical.summary;
  const pages = technical.pages;
  const client = sites.sullys;
  const trustFix = opportunities.find((o) => o.id === 'trust-proof');
  const [filter, setFilter] = useState<FilterKey>('issues');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = pages.filter((p) => {
      if (filter === 'issues') return p.issues.some((i) => i.severity === 'high' || i.severity === 'medium');
      if (filter === 'titles') return p.titleLength > 60;
      if (filter === 'meta') return p.metaDescriptionLength > 160;
      if (filter === 'city') return p.type === 'City hub';
      if (filter === 'service') return p.type === 'Service page';
      return true;
    });
    if (q) rows = rows.filter((p) => p.path.toLowerCase().includes(q) || p.title.toLowerCase().includes(q));
    if (filter === 'issues') {
      const sev = (p: (typeof pages)[number]) => (p.issues.some((i) => i.severity === 'high') ? 0 : 1);
      rows = [...rows].sort((a, b) => sev(a) - sev(b) || a.path.localeCompare(b.path));
    }
    return rows;
  }, [filter, query, pages]);

  const trustRows = [
    { label: 'Reviews / testimonials', count: ts.trustPages.reviews, tone: 'good' },
    { label: 'Pricing transparency', count: ts.trustPages.pricing, tone: 'good' },
    { label: 'Financing available', count: ts.trustPages.financing, tone: 'warn' },
    { label: 'Work warranty', count: ts.trustPages.warranty, tone: 'warn' },
    { label: 'Licensed & insured', count: ts.trustPages.licensed, tone: 'warn' },
  ];

  return (
    <div className="view">
      <div className="page-head">
        <div>
          <span className="eyebrow">Technical audit · full 57-page crawl</span>
          <h1>
            All {ts.crawled} pages load. <em>{ts.fixCount} fixes in plain sight.</em>
          </h1>
          <p>
            We crawled every URL in Sully's sitemap, not a sample. The foundation is solid — every page is indexable, canonical and has one H1, and there are no broken internal links.
            The work is removing friction on pages that already exist, not rebuilding the site.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('search')}>
          <FileSpreadsheet /> Check GSC indexing <ArrowUpRight />
        </button>
      </div>

      {/* KPI cards */}
      <section className="tech-kpis">
        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon teal">
              <CheckCircle2 />
            </span>
            Crawl health
          </div>
          <div className="tech-kpi-value">
            {ts.okPages}<small>/{ts.crawled}</small>
          </div>
          <div className="tech-kpi-sub">
            return 200, are indexable, self-canonical and have one H1. {ts.noindex} noindex · {ts.dupTitles + ts.dupMetas} duplicate tags · {ts.brokenInternal} broken internal links.
          </div>
        </article>

        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon orange">
              <FileCheck2 />
            </span>
            Title tags
          </div>
          <div className="tech-kpi-value">
            {ts.titlesOk}<small>/{ts.crawled} in range</small>
          </div>
          <div className="tech-kpi-sub">
            {ts.titleLong} titles are over 60 characters — including the homepage, services hub and 6 of 7 service pages. {ts.titleShort} are too short.
          </div>
          <span className="kpi-delta neg">{ts.titleLong} title rewrites</span>
        </article>

        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon orange">
              <Wrench />
            </span>
            Meta descriptions
          </div>
          <div className="tech-kpi-value">
            {ts.metasOk}<small>/{ts.crawled} in range</small>
          </div>
          <div className="tech-kpi-sub">
            {ts.metaLong} meta descriptions are over 160 characters (Homepage, About, Services, AC Repair, Testimonials, Savings Calculator). {ts.metaShort} are too short.
          </div>
          <span className="kpi-delta neg">{ts.metaLong} meta rewrites</span>
        </article>

        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon blue">
              <Link2 />
            </span>
            Internal links
          </div>
          <div className="tech-kpi-value">
            {ts.orphans.length}<small> orphan pages</small>
          </div>
          <div className="tech-kpi-sub">
            {ts.orphans.join(' and ')} have zero inbound links from other sitemap pages. Both free tools have only one inbound link. Real broken internal links: {ts.brokenInternal}.
          </div>
          <span className="kpi-delta neutral">{ts.orphans.length} orphans · {ts.weakLinks.length} weak pages</span>
        </article>

        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon navy">
              <ShieldCheck />
            </span>
            Trust proof coverage
          </div>
          <div className="tech-kpi-value">
            {ts.trustPages.licensed}<small>/{ts.crawled} licensed</small>
          </div>
          <div className="tech-kpi-sub">
            Licensed &amp; insured on {ts.trustPages.licensed} page, work warranty on {ts.trustPages.warranty}, financing on {ts.trustPages.financing}. Reviews appear on {ts.trustPages.reviews}.
          </div>
          <span className="kpi-delta neg">Biggest conversion + trust leak</span>
        </article>

        <article className="tech-kpi">
          <div className="tech-kpi-head">
            <span className="kpi-icon teal">
              <Gauge />
            </span>
            Speed moat
          </div>
          <div className="tech-kpi-value">
            {fmtSec(client.stats.avgLcp)}
          </div>
          <div className="tech-kpi-sub">
            avg mobile LCP across three lab tests; {client.stats.avgKb}KB average page weight, {client.stats.avgTbt}ms blocking time. Protect this in every template change.
          </div>
          <span className="kpi-delta pos">3.3× faster than competitors</span>
        </article>
      </section>

      {/* Trust visibility + fix playbook */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <ShieldCheck /> Trust visibility · your differentiators are hidden
            </div>
            <div className="card-sub">
              Sully's already has the proof homeowners care about. It just does not appear where they decide. That is a template fix — not a request for more articles.
            </div>
          </div>
          <span className="pill pill-orange">Fix first · zero new content</span>
        </div>
        <div className="trust-fix">
          <div className="trust-bars">
            {trustRows.map((row) => {
              const pct = (row.count / ts.crawled) * 100;
              return (
                <div className="trust-bar-row" key={row.label}>
                  <div className="trust-bar-top">
                    <span>{row.label}</span>
                    <b>
                      {row.count}/{ts.crawled} pages
                    </b>
                  </div>
                  <div className="bar-track">
                    <span className={`bar-fill ${row.tone === 'warn' ? 'orange' : 'teal'}`} style={{ width: `${clamp(pct)}%` }} />
                  </div>
                </div>
              );
            })}
            <div className="note orange" style={{ marginTop: 6 }}>
              <Info />
              <span>
                Chris's 20+ years of experience and MTECH instructor role live on the homepage and About page. Put them on every service and city template alongside licensing, warranty
                and reviews — one compact row of chips, no new paragraphs.
              </span>
            </div>
          </div>
          {trustFix && (
            <div className="trust-playbook">
              <div className="trust-playbook-head">
                <span className="eyebrow">Fix playbook</span>
                <h4>{trustFix.title}</h4>
                <p>{trustFix.whyNow}</p>
              </div>
              <ol className="playbook-steps">
                {trustFix.steps.map((s) => (
                  <li key={s.title}>
                    <b>{s.title}</b>
                    <span>{s.detail}</span>
                  </li>
                ))}
              </ol>
              <details className="trust-acceptance">
                <summary>Acceptance criteria</summary>
                <ul>
                  {trustFix.acceptance.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </details>
            </div>
          )}
        </div>
      </section>

      {/* Indexation */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <FileSpreadsheet /> Indexation · confirm Google has all 57 pages
            </div>
            <div className="card-sub">
              On-page checks prove a page <i>can</i> be indexed — not that it <i>is</i>. Import the Search Console Pages export (or preview with demo data) to match indexing status
              against Sully's sitemap.
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('search')}>
            Search Console imports <ArrowUpRight />
          </button>
        </div>
        <IndexationPanel showToast={showToast} />
      </section>

      {/* Structured data + local + opportunities summary */}
      <section className="tech-insights">
        <article className="tech-insight-card">
          <div className="tech-insight-head">
            <FileCheck2 />
            <b>Structured data is solid — with one optional upgrade</b>
          </div>
          <p>
            JSON-LD is present on all {ts.jsonLdTotal} pages. All {ts.servicePagesFaq} service pages have visible FAQs with FAQPage schema. City hubs have Service, BreadcrumbList and
            HVACBusiness schema; adding FAQPage is optional and should only happen when real FAQs are visible and GSC queries justify them.
          </p>
          <div className="tech-insight-nums">
            <span>{ts.jsonLdTotal}/{ts.crawled} JSON-LD</span>
            <span>{ts.servicePagesFaq}/{ts.servicePages} service FAQs</span>
            <span>{ts.cityHubsFaq}/{ts.cityHubs} hub FAQs</span>
          </div>
        </article>
        <article className="tech-insight-card">
          <div className="tech-insight-head">
            <Link2 />
            <b>Two orphans and two weak tool pages</b>
          </div>
          <p>
            Link <b>/coupons/</b> from maintenance and installation pages, and <b>/scholarship/</b> from About. Add links to <b>/tools/troubleshooter/</b> and{' '}
            <b>/tools/savings-calculator/</b> from relevant service and city pages so they are not left to the sitemap alone.
          </p>
          <div className="tech-insight-nums">
            {ts.orphans.map((o) => (
              <span key={o}>{o} · 0 inbound</span>
            ))}
          </div>
        </article>
        <article className="tech-insight-card">
          <div className="tech-insight-head">
            <Gauge />
            <b>City hubs are clean but thin on proof</b>
          </div>
          <p>
            Across {ts.cityHubs} city hubs, main content averages {ts.cityWordsAvg} words ({ts.cityWordsMin}–{ts.cityWordsMax}). That is not automatically a problem — add one authentic
            local job story with a photo and optional FAQs to priority hubs instead of padding them to 1,500 words.
          </p>
          <div className="tech-insight-nums">
            <span>{ts.cityHubs} hubs</span>
            <span>avg {ts.cityWordsAvg} words</span>
            <span>{ts.cityHubsFaq} with FAQ schema</span>
          </div>
        </article>
      </section>

      {/* Full page table */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div>
            <div className="card-title">
              <Wrench /> Page-level fix list
            </div>
            <div className="card-sub">
              All {ts.crawled} sitemap URLs. "Fix list" shows the {ts.fixPages} pages with {ts.fixCount} high/medium issues; optional enhancements are shown in grey and do not count
              as errors.
            </div>
          </div>
        </div>

        <div className="tech-controls">
          <div className="tabs-row">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" className={`chip ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
                {f.label} <span style={{ opacity: 0.65 }}>{f.count}</span>
              </button>
            ))}
          </div>
          <div className="search-box">
            <Search />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search path or title…" aria-label="Search pages" />
          </div>
        </div>

        <div className="tech-table-wrap">
          <table className="tech-table">
            <thead>
              <tr>
                <th>Page</th>
                <th className="num">Title</th>
                <th className="num">Meta</th>
                <th className="num">H1</th>
                <th className="num">Words</th>
                <th className="num">Inbound</th>
                <th className="num">FAQ</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.path}>
                  <td>
                    <div className="tech-page">
                      <a href={p.url} target="_blank" rel="noreferrer">
                        {p.path} <ExternalLink size={11} />
                      </a>
                      <small title={p.title}>{p.title || '—'}</small>
                      <span className={`pill ${p.type === 'City hub' ? 'pill-outline' : p.type === 'Service page' ? 'pill-orange' : ''}`}>{p.type}</span>
                    </div>
                  </td>
                  <td className={`num ${p.titleLength > 60 ? 'warn' : p.titleLength >= 25 ? 'ok' : 'warn'}`}>{p.titleLength}</td>
                  <td className={`num ${p.metaDescriptionLength > 160 || p.metaDescriptionLength < 70 ? 'warn' : 'ok'}`}>{p.metaDescriptionLength}</td>
                  <td className={`num ${p.h1Count === 1 ? 'ok' : 'warn'}`}>{p.h1Count}</td>
                  <td className="num">{fmt(p.wordCount)}</td>
                  <td className={`num ${p.inbound === 0 ? 'warn' : p.inbound <= 2 ? 'softwarn' : ''}`}>{p.inbound}</td>
                  <td className="num">
                    {p.faqSchema ? <span className="ok">Yes</span> : p.type === 'City hub' ? <span className="muted">Optional</span> : <span className="muted">—</span>}
                  </td>
                  <td>
                    <div className="flag-cell">
                      {p.issues.map((i) => (
                        <span key={i.type} className={`flag ${i.severity === 'high' ? 'flag-red' : 'flag-gold'}`} title={i.severity === 'high' ? 'High priority' : 'Medium priority'}>
                          {i.severity === 'high' ? <CircleAlert size={11} /> : <TriangleAlert size={11} />} {i.label}
                        </span>
                      ))}
                      {p.enhancements.slice(0, 2).map((e) => (
                        <span key={e.type} className="flag flag-ghost">
                          {e.label}
                        </span>
                      ))}
                      {p.enhancements.length > 2 && <span className="flag flag-ghost">+{p.enhancements.length - 2} optional</span>}
                      {p.issues.length === 0 && p.enhancements.length === 0 && (
                        <span className="flag flag-green">
                          <CheckCircle2 size={11} /> Clean
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--ink-3)' }}>
                    No pages match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="tech-foot">
          <span>
            Showing <b>{filtered.length}</b> of {ts.crawled} pages · {ts.fixCount} high/medium issues on {ts.fixPages} pages
          </span>
          <span className="muted">Cloudflare's /cdn-cgi/l/email-protection path was excluded from link checks. No changes were made to the production site.</span>
        </div>
      </section>
    </div>
  );
}
