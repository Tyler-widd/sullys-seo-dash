import { audit } from '../data';

export interface PerfRow {
  query: string;
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface PerfDataset {
  source: 'import' | 'demo';
  fileName: string;
  importedAt: string;
  rangeLabel: string;
  hasQuery: boolean;
  hasPage: boolean;
  rows: PerfRow[];
}

export interface IndexRow {
  url: string;
  status: 'indexed' | 'not_indexed' | 'other';
  rawStatus: string;
  reason: string;
  source: string;
}

export interface IndexDataset {
  source: 'import' | 'demo';
  fileName: string;
  importedAt: string;
  rows: IndexRow[];
}

export interface EntityRow {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  detail: string;
  rows: number;
}

export interface PerfAnalysis {
  totals: { clicks: number; impressions: number; ctr: number; position: number; rows: number };
  queries: EntityRow[];
  pages: EntityRow[];
  striking: (EntityRow & { kind: 'query' | 'page'; potential: number })[];
  ctrOpps: (EntityRow & { kind: 'query' | 'page'; expectedCtr: number; potential: number })[];
  zeroClicks: (EntityRow & { kind: 'query' | 'page' })[];
  threshold: number;
}

/* -------------------------------------------------------------------------- */
/* CSV parsing                                                                */
/* -------------------------------------------------------------------------- */

export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && input[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

const normHeader = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function findCol(headers: string[], matchers: RegExp[]): number {
  for (const m of matchers) {
    const idx = headers.findIndex((h) => m.test(h));
    if (idx >= 0) return idx;
  }
  return -1;
}

function parseNumber(raw: string | undefined): number {
  if (raw === undefined) return NaN;
  const s = raw.replace(/[%,\s]/g, '').replace(/[^0-9.\-]/g, '');
  return s === '' || s === '-' ? NaN : Number(s);
}

function parseLooseNumber(raw: string | undefined): number {
  const s = (raw ?? '').replace(/[,\s]/g, '');
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

export function parsePerformanceCsv(text: string, fileName: string): PerfDataset {
  const table = parseCsv(text);
  if (table.length < 2) throw new Error('That CSV looks empty. Export Performance data from Search Console and try again.');
  const headers = table[0].map(normHeader);
  const cQuery = findCol(headers, [/^query$/, /^queries$/, /^top queries$/, /search query/, /query/]);
  const cPage = findCol(headers, [/^page$/, /^pages$/, /^top pages$/, /^landing page$/, /landing page/, /^url$/, /page/]);
  const cClicks = findCol(headers, [/^clicks$/, /click/]);
  const cImpr = findCol(headers, [/^impressions$/, /impression/]);
  const cCtr = findCol(headers, [/^ctr$/, /ctr/]);
  const cPos = findCol(headers, [/^position$/, /^avg position$/, /average position/, /position/]);
  if (cClicks < 0 || cImpr < 0 || cPos < 0) {
    throw new Error('Could not find Clicks, Impressions and Position columns. Use the Search Console Performance export (Queries, Pages, or a combined Query + Page export).');
  }
  if (cQuery < 0 && cPage < 0) {
    throw new Error('Could not find a Query or Page column. Export the Queries or Pages table from Search Console Performance.');
  }
  const parsed: PerfRow[] = [];
  for (let r = 1; r < table.length; r++) {
    const row = table[r];
    const clicks = parseNumber(row[cClicks]);
    const impressions = parseNumber(row[cImpr]);
    const position = parseNumber(row[cPos]);
    if (!Number.isFinite(clicks) || !Number.isFinite(impressions) || !Number.isFinite(position) || impressions <= 0) continue;
    let ctr = cCtr >= 0 ? parseNumber(row[cCtr]) : NaN;
    if (!Number.isFinite(ctr)) ctr = clicks / impressions;
    else if ((row[cCtr] ?? '').includes('%')) ctr = ctr / 100;
    else if (ctr > 1) ctr = ctr / 100;
    const query = cQuery >= 0 ? (row[cQuery] ?? '').trim() : '';
    const page = cPage >= 0 ? (row[cPage] ?? '').trim() : '';
    if (!query && !page) continue;
    parsed.push({ query, page, clicks, impressions, ctr, position });
  }
  if (!parsed.length) throw new Error('No rows with impressions were found in that CSV.');
  parsed.sort((a, b) => b.impressions - a.impressions);
  const capped = parsed.slice(0, 2500);
  return {
    source: 'import',
    fileName,
    importedAt: new Date().toISOString(),
    rangeLabel: '',
    hasQuery: cQuery >= 0 && capped.some((r) => r.query !== ''),
    hasPage: cPage >= 0 && capped.some((r) => r.page !== ''),
    rows: capped,
  };
}

export function parseIndexCsv(text: string, fileName: string): IndexDataset {
  const table = parseCsv(text);
  if (table.length < 2) throw new Error('That CSV looks empty. Export the Pages report from Search Console Indexing and try again.');
  const headers = table[0].map(normHeader);
  const cUrl = findCol(headers, [/^page$/, /^url$/, /page/, /url/, /address/]);
  const cStatus = findCol(headers, [/indexing status/, /^status$/, /^indexed$/, /index status/, /status/]);
  const cReason = findCol(headers, [/^reason$/, /reason/, /issue/, /why pages/]);
  const cSource = findCol(headers, [/^source$/, /source/]);
  if (cUrl < 0 || cStatus < 0) {
    throw new Error('Could not find Page/URL and Indexing status columns. Export the Pages table from Search Console → Indexing → Pages.');
  }
  const rows: IndexRow[] = [];
  for (let r = 1; r < table.length; r++) {
    const row = table[r];
    const url = (row[cUrl] ?? '').trim();
    const rawStatus = (row[cStatus] ?? '').trim();
    if (!url || !rawStatus) continue;
    const low = rawStatus.toLowerCase();
    const status: IndexRow['status'] = low.includes('not indexed') ? 'not_indexed' : low.includes('indexed') ? 'indexed' : 'other';
    rows.push({
      url,
      status,
      rawStatus,
      reason: cReason >= 0 ? (row[cReason] ?? '').trim() : '',
      source: cSource >= 0 ? (row[cSource] ?? '').trim() : '',
    });
  }
  if (!rows.length) throw new Error('No page rows were found in that CSV.');
  return { source: 'import', fileName, importedAt: new Date().toISOString(), rows: rows.slice(0, 4000) };
}

/* -------------------------------------------------------------------------- */
/* Analysis                                                                   */
/* -------------------------------------------------------------------------- */

export function normalizeUrl(url: string): string {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://sullysheatingandair.com${url.startsWith('/') ? '' : '/'}${url}`);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    const path = u.pathname.replace(/\/+$/, '').toLowerCase() || '/';
    return `${host}${path}`;
  } catch {
    return url.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
  }
}

export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

export function expectedCtr(position: number): number {
  if (position <= 1) return 0.28;
  if (position <= 2) return 0.15;
  if (position <= 3) return 0.11;
  if (position <= 4) return 0.08;
  if (position <= 5) return 0.06;
  if (position <= 6) return 0.045;
  if (position <= 7) return 0.035;
  if (position <= 8) return 0.03;
  if (position <= 9) return 0.025;
  if (position <= 10) return 0.022;
  if (position <= 15) return 0.012;
  if (position <= 20) return 0.008;
  return 0.004;
}

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function aggregate(rows: PerfRow[], key: 'query' | 'page'): EntityRow[] {
  const map = new Map<string, { clicks: number; impressions: number; weightedPos: number; detailCounts: Map<string, number>; rows: number }>();
  for (const r of rows) {
    const k = r[key];
    if (!k) continue;
    const other = key === 'query' ? r.page : r.query;
    let cur = map.get(k);
    if (!cur) {
      cur = { clicks: 0, impressions: 0, weightedPos: 0, detailCounts: new Map(), rows: 0 };
      map.set(k, cur);
    }
    cur.clicks += r.clicks;
    cur.impressions += r.impressions;
    cur.weightedPos += r.position * r.impressions;
    cur.rows += 1;
    if (other) cur.detailCounts.set(other, (cur.detailCounts.get(other) ?? 0) + r.impressions);
  }
  return [...map.entries()]
    .map(([k, v]) => {
      const detail = [...v.detailCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
      return {
        key: k,
        clicks: v.clicks,
        impressions: v.impressions,
        ctr: v.impressions ? v.clicks / v.impressions : 0,
        position: v.impressions ? v.weightedPos / v.impressions : 0,
        detail,
        rows: v.rows,
      };
    })
    .sort((a, b) => b.impressions - a.impressions);
}

export function analyzePerformance(ds: PerfDataset): PerfAnalysis {
  const rows = ds.rows;
  const clicks = rows.reduce((a, r) => a + r.clicks, 0);
  const impressions = rows.reduce((a, r) => a + r.impressions, 0);
  const weightedPos = rows.reduce((a, r) => a + r.position * r.impressions, 0);
  const totals = { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: impressions ? weightedPos / impressions : 0, rows: rows.length };

  const queries = ds.hasQuery ? aggregate(rows, 'query') : [];
  const pages = ds.hasPage ? aggregate(rows, 'page') : [];

  // Prefer query-level opportunities when query data exists; otherwise fall back to pages.
  const usePages = !queries.length && pages.length > 0;
  const entities: (EntityRow & { kind: 'query' | 'page' })[] = (usePages ? pages : queries).map((e) => ({ ...e, kind: usePages ? 'page' : 'query' }));
  const threshold = Math.round(Math.max(5, Math.min(100, median(entities.map((e) => e.impressions)) || 5)));

  const striking = entities
    .filter((e) => e.position >= 5 && e.position <= 20 && e.impressions >= threshold)
    .map((e) => ({ ...e, potential: Math.round(e.impressions * Math.max(0.01, 0.08 - (e.position - 5) * 0.004)) }))
    .sort((a, b) => b.impressions * (1 - (b.position - 5) / 30) - a.impressions * (1 - (a.position - 5) / 30))
    .slice(0, 12);

  const ctrOpps = entities
    .filter((e) => e.position <= 10 && e.impressions >= threshold)
    .map((e) => {
      const exp = expectedCtr(e.position);
      const potential = Math.max(0, Math.round(e.impressions * Math.max(0, exp * 0.8 - e.ctr)));
      return { ...e, expectedCtr: exp, potential };
    })
    .filter((e) => e.ctr < e.expectedCtr * 0.65 && e.potential >= 1)
    .sort((a, b) => b.potential - a.potential)
    .slice(0, 12);

  const zeroClicks = entities.filter((e) => e.clicks === 0 && e.impressions >= threshold).slice(0, 8);

  return { totals, queries, pages, striking, ctrOpps, zeroClicks, threshold };
}

/* -------------------------------------------------------------------------- */
/* Demo data — clearly labelled synthetic examples, not Sully's real GSC data */
/* -------------------------------------------------------------------------- */

const DEMO_PERF: [string, string, number, number, number][] = [
  ['hvac eagle mountain', '/', 22, 610, 5.8],
  ['ac repair eagle mountain', '/services/ac-repair/', 14, 420, 6.4],
  ['hvac repair near me', '/', 4, 510, 9.8],
  ['ac repair utah county', '/services/ac-repair/', 3, 390, 8.9],
  ['hvac company eagle mountain', '/', 2, 210, 7.4],
  ['furnace repair eagle mountain', '/services/furnace-repair/', 4, 280, 8.3],
  ['furnace repair utah county', '/services/furnace-repair/', 2, 300, 9.6],
  ['ac repair lehi', '/lehi/', 4, 360, 11.2],
  ['furnace repair lehi', '/lehi/', 3, 310, 12.5],
  ['hvac repair provo', '/provo/', 2, 240, 15.6],
  ['hvac maintenance eagle mountain', '/services/hvac-maintenance/', 2, 95, 14.2],
  ['ac repair orem', '/orem/', 1, 190, 19.2],
  ['furnace repair sandy', '/sandy/', 1, 170, 21.4],
  ['emergency hvac repair utah county', '/services/emergency-hvac-repair/', 1, 160, 18.4],
  ['hvac installation utah county', '/services/hvac-installation/', 1, 120, 17.2],
  ['air conditioner repair lehi', '/lehi/', 1, 130, 14.8],
  ['ac installation eagle mountain', '/services/hvac-installation/', 0, 140, 24.5],
  ['furnace replacement lehi', '/services/hvac-installation/', 0, 110, 27.8],
  ['hvac repair salt lake city', '/salt-lake-city/', 0, 150, 28.6],
  ['ac tune up eagle mountain', '/services/hvac-maintenance/', 0, 75, 16.3],
  ['furnace tune up lehi', '/lehi/', 0, 60, 23.0],
  ['heat pump repair utah county', '/services/ac-repair/', 0, 85, 32.0],
  ['indoor air quality utah county', '/services/', 0, 45, 28.0],
  ['ac replacement cost utah', '/services/ac-repair/', 0, 70, 34.5],
  ['furnace repair price utah', '/services/furnace-repair/', 0, 55, 30.2],
  ['hvac diagnostics eagle mountain', '/services/hvac-diagnostics/', 0, 40, 22.8],
  ['thermostat repair utah county', '/services/thermostat-repair/', 0, 35, 26.4],
  ['furnace maintenance lehi', '/lehi/', 0, 30, 19.5],
];

export function buildDemoPerformance(): PerfDataset {
  const rows: PerfRow[] = DEMO_PERF.map(([query, page, clicks, impressions, position]) => ({
    query,
    page,
    clicks,
    impressions,
    ctr: clicks / impressions,
    position,
  }));
  return {
    source: 'demo',
    fileName: 'demo-search-console.csv',
    importedAt: new Date().toISOString(),
    rangeLabel: 'Demo · last 28 days',
    hasQuery: true,
    hasPage: true,
    rows,
  };
}

export function buildDemoIndex(): IndexDataset {
  const pages = audit.technical.pages;
  const notIndexed: Record<string, { reason: string; source: string }> = {
    '/coupons/': { reason: 'Crawled – currently not indexed', source: 'Website' },
    '/scholarship/': { reason: 'Discovered – currently not indexed', source: 'Website' },
    '/tools/savings-calculator/': { reason: 'Crawled – currently not indexed', source: 'Website' },
    '/tools/troubleshooter/': { reason: 'Crawled – currently not indexed', source: 'Website' },
    '/alta/': { reason: 'Crawled – currently not indexed', source: 'Website' },
    '/brighton/': { reason: 'Crawled – currently not indexed', source: 'Website' },
  };
  const rows: IndexRow[] = pages.map((p) => {
    const miss = notIndexed[p.path];
    if (miss) return { url: p.url, status: 'not_indexed', rawStatus: 'Not indexed', reason: miss.reason, source: miss.source };
    return { url: p.url, status: 'indexed', rawStatus: 'Indexed', reason: '', source: 'Website' };
  });
  return { source: 'demo', fileName: 'demo-pages-indexing.csv', importedAt: new Date().toISOString(), rows };
}

/* -------------------------------------------------------------------------- */
/* Templates                                                                  */
/* -------------------------------------------------------------------------- */

export const PERF_TEMPLATE = `Query,Page,Clicks,Impressions,CTR,Position
ac repair eagle mountain,https://sullysheatingandair.com/services/ac-repair/,12,420,2.86%,6.4
furnace repair lehi,https://sullysheatingandair.com/lehi/,3,310,0.97%,12.5
`;

export const INDEX_TEMPLATE = `Indexing status,Source,Page,Reason
Indexed,Website,https://sullysheatingandair.com/, 
Not indexed,Website,https://sullysheatingandair.com/coupons/,Crawled – currently not indexed
Indexed,Website,https://sullysheatingandair.com/lehi/,
`;

export function csvToDemoRows(): string {
  return buildDemoPerformance()
    .rows.map((r) => [r.query, `https://sullysheatingandair.com${r.page}`, r.clicks, r.impressions, `${(r.ctr * 100).toFixed(2)}%`, r.position].join(','))
    .join('\n');
}
