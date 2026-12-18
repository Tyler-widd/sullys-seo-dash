export type SiteId = 'sullys' | 'anyhour' | 'atyourservice' | 'western' | 'paradise' | 'onehour';
export type PillarKey = 'content' | 'breadth' | 'local' | 'tech' | 'speed';
export type Priority = 'P0' | 'P1' | 'P2';

export interface Site {
  id: SiteId;
  name: string;
  shortName: string;
  domain: string;
  url: string;
  logo: string;
  logoBg: string;
  accent: string;
  isClient: boolean;
  rank: number;
  score: number;
  pillars: Record<PillarKey, number>;
  type: string;
  verdict: string;
  positioning: string;
  market: string;
  strengths: string[];
  weaknesses: string[];
  steal: string;
  sitemapUrls: number | null;
  sitemapNote: string | null;
  stats: {
    benchmarkWords: number;
    benchmarkWordsByTopic: number[];
    breadthCount: number;
    localCities: number;
    localUrls: number;
    localPerCity: number;
    avgLcp: number;
    avgTbt: number;
    avgKb: number;
    avgRequests: number;
    speedTests: number;
    samplePages: number;
    titleOk: number;
    metaOk: number;
    faqPages: number;
    faqShare: number;
  };
  techDetail: Record<string, number>;
  localDetail: { covered: number; totalLocal: number; perCity: number; cityCov: number; depth: number; score: number };
  speedDetail: { lcp: number; fcp: number; tbt: number; kb: number; req: number; lcpS: number; tbtS: number; kbS: number; score: number; n: number };
  citiesCovered: string[];
}

export interface OutlineSection {
  h2: string;
  notes: string;
  bullets?: string[];
}

export interface Faq {
  q: string;
  a: string;
}

export interface Opportunity {
  id: string;
  title: string;
  shortTitle: string;
  cluster: string;
  priority: Priority;
  priorityOrder: number;
  intent: string;
  targetKeyword: string;
  secondaryKeywords: string[];
  slug: string;
  wordTarget: string;
  impact: number;
  effort: number;
  timeframe: string;
  demand: string;
  demandNote: string;
  evidence: string;
  proof: string[];
  whyNow: string;
  seoTitle: string;
  seoTitleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  h1: string;
  angle: string;
  audience: string;
  intro: string;
  outline: OutlineSection[];
  faqs: Faq[];
  internalLinks: { label: string; to: string }[];
  schema: string[];
  conversion: string;
  rolloutNote?: string;
}

export interface PageCell {
  exists: boolean;
  note?: string | null;
  url?: string;
  pageLabel?: string;
  pageType: string;
  words?: number;
  h2Count?: number;
  faqSchema?: boolean;
  schemas?: string[];
  titleLength?: number;
  metaLength?: number;
  h1Count?: number;
}

export interface PageTopic {
  key: string;
  label: string;
  question: string;
  insight: string;
  win: string;
  cells: Record<SiteId, PageCell>;
}

export interface RoadmapItem {
  id: string;
  title: string;
  detail: string;
  opportunityId: string;
  also?: string;
  owner: string;
  impact: string;
  effort: string;
}

export interface RoadmapPhase {
  id: string;
  label: string;
  title: string;
  summary: string;
  items: RoadmapItem[];
}

export interface Audit {
  meta: {
    client: string;
    domain: string;
    url: string;
    market: string;
    auditDate: string;
    auditDateISO: string;
    pagesSampled: number;
    speedTests: number;
    weights: { key: PillarKey; label: string; weight: number; detail: string }[];
    labNote: string;
    pageSampleNote: string;
    sitemapNote: string;
    autocompleteNote: string;
    scopeNote: string;
  };
  siteOrder: SiteId[];
  competitors: SiteId[];
  rankings: SiteId[];
  sites: Record<SiteId, Site>;
  overview: {
    fieldMedian: number;
    fieldAverage: number;
    leaderId: SiteId;
    leaderScore: number;
    leaderName: string;
    gapToLeader: number;
    clientScore: number;
    clientRank: number;
    competitorAvgWords: number;
    competitorAvgLcp: number;
    competitorAvgTbt: number;
    competitorAvgKb: number;
    clientLcp: number;
    clientKb: number;
    speedMultiple: number;
    weightMultiple: number;
    speedTests: number;
    pagesSampled: number;
    modeled: { content: number; breadth: number; local: number; tech: number; speed: number; total: number; label: string; note: string };
  };
  benchmark: { key: string; label: string; avgWords: number; values: Record<SiteId, { words: number; missing: boolean; combined: boolean }> }[];
  pageCompare: Record<string, PageTopic>;
  pageCompareOrder: string[];
  clusterFootprint: {
    cluster: string;
    sullys: number;
    bySite: Record<SiteId, number | null>;
    competitorTotal: number;
    note: string;
  }[];
  localCoverage: {
    cities: { slug: string; name: string; competitorPages: number }[];
    coverage: Record<SiteId, Record<string, number>>;
    labels: Record<SiteId, string>;
  };
  opportunities: Opportunity[];
  autocomplete: Record<string, string[]>;
  roadmap: {
    summary: string;
    phases: RoadmapPhase[];
    guardrails: { title: string; detail: string }[];
    measurement: string[];
    notConnected: string;
  };
  methodology: {
    weights: { key: PillarKey; label: string; weight: number; detail: string }[];
    howScoresWork: string;
    whatWeMeasured: string[];
  };
}

export type ViewKey = 'overview' | 'competitors' | 'pages' | 'gaps' | 'studio' | 'plan';
