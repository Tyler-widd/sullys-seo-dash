import raw from './data/audit.json';
import type { Audit, PillarKey, SiteId } from './types';

export const audit = raw as unknown as Audit;

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const PILLARS: { key: PillarKey; label: string; short: string; weight: number }[] = [
  { key: 'tech', label: 'Technical', short: 'Tech', weight: 25 },
  { key: 'content', label: 'Content & coverage', short: 'Content', weight: 20 },
  { key: 'local', label: 'Local relevance', short: 'Local', weight: 20 },
  { key: 'trust', label: 'Trust visibility', short: 'Trust', weight: 20 },
  { key: 'speed', label: 'Speed & UX', short: 'Speed', weight: 15 },
];

export const KIND_LABELS: Record<string, string> = {
  fix: 'Fix',
  page: 'Page',
  guide: 'Guide',
  upgrade: 'Upgrade',
};

export const SITE_COLORS: Record<SiteId, string> = {
  sullys: '#e7762d',
  anyhour: '#d99a1e',
  atyourservice: '#c44b3b',
  western: '#2f6fb2',
  paradise: '#1c8b74',
  onehour: '#5b6070',
};

export const fmt = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toLocaleString('en-US'));

export const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`);

export const fmtSec = (ms: number) => `${(ms / 1000).toFixed(2)}s`;

export const fmtCompact = (n: number) => {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 1 : 2)}k`;
  return String(n);
};

export const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));
