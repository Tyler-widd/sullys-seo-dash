import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { audit } from './data';
import type { ViewKey } from './types';
import { MobileChrome, PageFooter, Sidebar, Topbar, VIEW_LABELS } from './components/Chrome';
import { Overview } from './views/Overview';
import { Competitors } from './views/Competitors';
import { PageCompare } from './views/PageCompare';
import { ContentGaps } from './views/ContentGaps';
import { ContentStudio } from './views/ContentStudio';
import { ActionPlan } from './views/ActionPlan';
import { copyText } from './lib/hooks';

const VIEWS: ViewKey[] = ['overview', 'competitors', 'pages', 'gaps', 'studio', 'plan'];

function parseHash(): { view: ViewKey; studioId?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [v, id] = raw.split('/');
  if ((VIEWS as string[]).includes(v)) {
    return { view: v as ViewKey, studioId: id ? decodeURIComponent(id) : undefined };
  }
  return { view: 'overview' };
}

function validStudioId(id?: string): string | undefined {
  return id && audit.opportunities.some((o) => o.id === id) ? id : undefined;
}

export default function App() {
  const initial = parseHash();
  const [view, setView] = useState<ViewKey>(initial.view);
  const [studioId, setStudioId] = useState<string>(validStudioId(initial.studioId) ?? audit.opportunities[0].id);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  // Keep view in sync with the URL hash (back/forward, shared links).
  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      setView(next.view);
      const sid = validStudioId(next.studioId);
      if (next.view === 'studio' && sid) setStudioId(sid);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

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

  const openBrief = useCallback((id: string) => {
    setStudioId(id);
    setView('studio');
    setHash(`#studio/${id}`);
    window.scrollTo(0, 0);
  }, []);

  const selectBrief = useCallback((id: string) => {
    setStudioId(id);
    setHash(`#studio/${id}`, true);
  }, []);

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
          {view === 'competitors' && <Competitors onNavigate={navigate} onOpenBrief={openBrief} />}
          {view === 'pages' && <PageCompare onOpenBrief={openBrief} />}
          {view === 'gaps' && <ContentGaps onOpenBrief={openBrief} />}
          {view === 'studio' && <ContentStudio selectedId={studioId} onSelect={selectBrief} showToast={showToast} />}
          {view === 'plan' && <ActionPlan onOpenBrief={openBrief} showToast={showToast} />}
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
