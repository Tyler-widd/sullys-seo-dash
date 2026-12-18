import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { audit } from './data';
import type { ViewKey } from './types';
import { MobileChrome, PageFooter, Sidebar, Topbar, VIEW_LABELS } from './components/Chrome';
import { Overview } from './views/Overview';
import { SearchConsole } from './views/SearchConsole';
import { TechnicalAudit } from './views/TechnicalAudit';
import { Competitors } from './views/Competitors';
import { PageCompare } from './views/PageCompare';
import { PriorityFixes } from './views/PriorityFixes';
import { ContentStudio } from './views/ContentStudio';
import { ActionPlan } from './views/ActionPlan';
import { copyText } from './lib/hooks';

const VIEWS: ViewKey[] = ['overview', 'search', 'technical', 'competitors', 'pages', 'gaps', 'studio', 'plan'];
const CONTENT_OPPS = audit.opportunities.filter((o) => o.kind !== 'fix');

function parseHash(): { view: ViewKey; studioId?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [v, id] = raw.split('/');
  if ((VIEWS as string[]).includes(v)) {
    return { view: v as ViewKey, studioId: id ? decodeURIComponent(id) : undefined };
  }
  return { view: 'overview' };
}

function validStudioId(id?: string): string | undefined {
  return id && CONTENT_OPPS.some((o) => o.id === id) ? id : undefined;
}

export default function App() {
  const initial = parseHash();
  const [view, setView] = useState<ViewKey>(initial.view);
  const [studioId, setStudioId] = useState<string>(validStudioId(initial.studioId) ?? CONTENT_OPPS[0].id);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      setView(next.view);
      const sid = validStudioId(next.studioId);
      if (next.view === 'studio') {
        const target = sid ?? CONTENT_OPPS[0].id;
        setStudioId(target);
        if (next.studioId && !sid) {
          window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#studio/${target}`);
        }
      }
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Normalize an invalid or fix-only studio hash (e.g. #studio/trust-proof) to a real brief.
  useEffect(() => {
    const init = parseHash();
    if (init.view === 'studio' && init.studioId && !validStudioId(init.studioId)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#studio/${studioId}`);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.title = `${VIEW_LABELS[view]} · Sully's SEO Dash`;
  }, [view]);

  const setHash = (hash: string, replace = false) => {
    if (window.location.hash === hash) return;
    if (replace) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
    } else {
      window.location.hash = hash;
    }
  };

  const navigate = useCallback(
    (next: ViewKey) => {
      if (next === 'studio') {
        setView('studio');
        setHash(`#studio/${studioId}`);
      } else {
        setView(next);
        setHash(`#${next}`);
      }
      window.scrollTo(0, 0);
    },
    [studioId],
  );

  const selectBrief = useCallback((id: string) => {
    const safe = validStudioId(id) ?? CONTENT_OPPS[0].id;
    setStudioId(safe);
    setHash(`#studio/${safe}`, true);
  }, []);

  /** Open a content brief in Studio. Fix items route to the Technical Audit instead. */
  const openBrief = useCallback(
    (id: string) => {
      const opp = audit.opportunities.find((o) => o.id === id);
      if (!opp || opp.kind === 'fix') {
        setView('technical');
        setHash('#technical');
        window.scrollTo(0, 0);
        return;
      }
      setStudioId(id);
      setView('studio');
      setHash(`#studio/${id}`);
      window.scrollTo(0, 0);
    },
    [],
  );

  const share = useCallback(async () => {
    const ok = await copyText(window.location.href);
    showToast(ok ? 'Share link copied to clipboard' : 'Copy failed — copy the URL from the address bar.');
  }, [showToast]);

  const print = useCallback(() => window.print(), []);

  return (
    <div className="app-shell">
      <Sidebar view={view} onNavigate={navigate} />
      <MobileChrome view={view} onNavigate={navigate} onShare={share} />
      <div className="main">
        <Topbar view={view} onShare={share} onPrint={print} />
        <main className="content" id="main-content">
          {view === 'overview' && <Overview onNavigate={navigate} onOpenBrief={openBrief} />}
          {view === 'search' && <SearchConsole showToast={showToast} onNavigate={navigate} />}
          {view === 'technical' && <TechnicalAudit showToast={showToast} onNavigate={navigate} />}
          {view === 'competitors' && <Competitors onNavigate={navigate} onOpenBrief={openBrief} />}
          {view === 'pages' && <PageCompare onOpenBrief={openBrief} />}
          {view === 'gaps' && <PriorityFixes onNavigate={navigate} onOpenBrief={openBrief} />}
          {view === 'studio' && <ContentStudio selectedId={studioId} onSelect={selectBrief} showToast={showToast} />}
          {view === 'plan' && <ActionPlan onOpenBrief={openBrief} onNavigate={navigate} showToast={showToast} />}
          <PageFooter onNavigate={navigate} />
        </main>
      </div>
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 /> {toast}
        </div>
      )}
    </div>
  );
}
