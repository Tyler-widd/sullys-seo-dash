import {
  LayoutDashboard,
  Trophy,
  Files,
  Lightbulb,
  PenLine,
  ListChecks,
  Share2,
  Printer,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { asset, audit } from '../data';
import type { SiteId, ViewKey } from '../types';

export const NAV_ITEMS: { key: ViewKey; label: string; icon: typeof LayoutDashboard; count?: string }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'competitors', label: 'Competitors', icon: Trophy },
  { key: 'pages', label: 'Page Compare', icon: Files },
  { key: 'gaps', label: 'Content Gaps', icon: Lightbulb, count: String(audit.opportunities.length) },
  { key: 'studio', label: 'Content Studio', icon: PenLine },
  { key: 'plan', label: 'Action Plan', icon: ListChecks, count: '16' },
];

export const VIEW_LABELS: Record<ViewKey, string> = {
  overview: 'Overview',
  competitors: 'Competitor Benchmark',
  pages: 'Page Comparison',
  gaps: 'Content Gaps',
  studio: 'Content Studio',
  plan: 'Action Plan',
};

const totalMoves = audit.roadmap.phases.reduce((sum, phase) => sum + phase.items.length, 0);
const modeled = audit.overview.modeled;

export function Sidebar({ view, onNavigate }: { view: ViewKey; onNavigate: (v: ViewKey) => void }) {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <a
        className="sidebar-brand"
        href="#overview"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('overview');
        }}
      >
        <span className="brand-tile">
          <img src={asset('logos/sullys.png')} alt="" />
        </span>
        <span className="brand-text">
          <b>Sully's SEO Dash</b>
          <span>Local search command center</span>
        </span>
      </a>

      <div className="nav-label">Workspace</div>
      <nav className="nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button key={item.key} type="button" className={`nav-item ${active ? 'active' : ''}`} onClick={() => onNavigate(item.key)} aria-current={active ? 'page' : undefined}>
              <Icon />
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{item.count}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="side-promo">
        <div className="eyebrow">Modeled with plan</div>
        <div className="side-promo-num">
          <span className="from">{Math.round(audit.overview.clientScore)}</span>
          <span className="arrow">→</span>
          <span className="to">{modeled.total.toFixed(1)}</span>
        </div>
        <p>On-page benchmark score if all {totalMoves} moves in the 90-day plan ship.</p>
        <div className="side-promo-bar">
          <span style={{ width: `${Math.round((audit.overview.clientScore / modeled.total) * 100)}%` }} />
        </div>
      </div>

      <div className="sidebar-foot">
        <a href={audit.meta.url} target="_blank" rel="noreferrer">
          {audit.meta.domain} <ExternalLink size={11} />
        </a>
        <span>Audit snapshot · {audit.meta.auditDate}</span>
      </div>
    </aside>
  );
}

export function MobileChrome({ view, onNavigate, onShare }: { view: ViewKey; onNavigate: (v: ViewKey) => void; onShare: () => void }) {
  return (
    <div className="mobile-chrome">
      <div className="mobile-head">
        <a
          className="mobile-brand"
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('overview');
          }}
        >
          <span className="brand-tile">
            <img src={asset('logos/sullys.png')} alt="" />
          </span>
          <span>
            <b>Sully's SEO Dash</b>
            <span>Local search command center</span>
          </span>
        </a>
        <div className="mobile-head-actions">
          <button type="button" className="icon-btn" onClick={onShare} aria-label="Copy share link">
            <Share2 />
          </button>
        </div>
      </div>
      <div className="mobile-tabs" role="tablist" aria-label="Sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button key={item.key} type="button" role="tab" aria-selected={active} className={`mobile-tab ${active ? 'active' : ''}`} onClick={() => onNavigate(item.key)}>
              <Icon />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Topbar({ view, onShare, onPrint }: { view: ViewKey; onShare: () => void; onPrint: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar-crumb">
        <span>Sully's SEO Dash</span>
        <ChevronRight />
        <b>{VIEW_LABELS[view]}</b>
      </div>
      <div className="topbar-actions">
        <a className="btn btn-ghost btn-sm" href={audit.meta.url} target="_blank" rel="noreferrer">
          <ExternalLink /> Visit site
        </a>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onShare}>
          <Share2 /> Copy share link
        </button>
        <button type="button" className="btn btn-dark btn-sm" onClick={onPrint}>
          <Printer /> Print / PDF
        </button>
      </div>
    </header>
  );
}

export function PageFooter({ onNavigate }: { onNavigate: (v: ViewKey) => void }) {
  return (
    <footer className="page-footer">
      <div>
        <b>Sully's SEO Dash</b> · Live benchmark of {audit.meta.domain} against five Utah HVAC competitors · {audit.meta.auditDate}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', alignItems: 'center' }}>
        <span>
          {audit.meta.pagesSampled} pages · {audit.meta.speedTests} mobile lab tests · 39 cities · 25+ autocomplete seeds
        </span>
        <button type="button" className="text-link navy" onClick={() => onNavigate('competitors')}>
          <CheckCircle2 size={13} /> Scoring methodology
        </button>
      </div>
    </footer>
  );
}

export function siteColor(id: SiteId) {
  return audit.sites[id].accent;
}
