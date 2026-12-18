export type SiteId = 'sullys' | 'anyhour' | 'atyourservice' | 'western' | 'paradise' | 'onehour';
export type PillarKey = 'tech' | 'content' | 'local' | 'trust' | 'speed';
export type Priority = 'P0' | 'P1' | 'P2';
export type OppKind = 'fix' | 'page' | 'guide' | 'upgrade';

export interface TrustDetail {
  reviews: number;
  credentials: number;
  licensed: number;
  pricing: number;
  warranty: number;
  financing: number;
  awards: number;
  score: number;
  weights: Record<string, number>;
}

export interface LocalDetail {
  covered: number;
  totalLocal: number;
  perCity: number;
  cityCov: number;
  depthScore: number;
  faqShare: number;
  faqPages: number;
  localPagesSampled: number;
  score: number;
}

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
    trustScore: number;
    localFaqShare: number;
  };
  techDetail: Record<string, number>;
  trustDetail: TrustDetail;
  localDetail: LocalDetail;
  contentDetail: { avgWords: number; depthScore: number; breadthScore: number };
  speedDetail: { lcp: number; fcp: number; tbt: number; kb: number; req: number; lcpS: number; tbtS: number; kbS: number; score: number; n: number };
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

export interface FixStep {
  title: string;
  detail: string;
}

export interface Opportunity {
  id: string;
  kind: OppKind;
  title: string;
  shortTitle: string;
  cluster: string;
  priority: Priority;
  priorityOrder: number;
  kindOrder: number;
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
  fixScope: string;
  steps: FixStep[];
  acceptance: string[];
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
  opportunityId?: string;
  also?: string;
  view?: ViewKey;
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

export interface TechIssue {
  type: string;
  severity: 'high' | 'medium' | 'low' | 'enhancement';
  label: string;
}

export interface TechnicalPage {
  url: string;
  path: string;
  type: string;
  status: number;
  title: string;
  titleLength: number;
  metaDescriptionLength: number;
  h1Count: number;
  wordCount: number;
  faqSchema: boolean;
  schemas: string[];
  inbound: number;
  trust: { reviews: boolean; pricing: boolean; licensed: boolean; warranty: boolean; financing: boolean };
  issues: TechIssue[];
  enhancements: TechIssue[];
}

export interface TechnicalSummary {
  crawled: number;
  okPages: number;
  sitemapUrls: number;
  noindex: number;
  canonicalOk: number;
  h1Ok: number;
  titlesOk: number;
  titleLong: number;
  titleShort: number;
  metasOk: number;
  metaLong: number;
  metaShort: number;
  dupTitles: number;
  dupMetas: number;
  brokenInternal: number;
  orphans: string[];
  weakLinks: { path: string; inbound: number }[];
  cityHubs: number;
  cityHubsFaq: number;
  servicePages: number;
  servicePagesFaq: number;
  faqSchemaTotal: number;
  jsonLdTotal: number;
  trustPages: { reviews: number; pricing: number; licensed: number; warranty: number; financing: number };
  cityWordsAvg: number;
  cityWordsMin: number;
  cityWordsMax: number;
  lowWordService: { path: string; words: number }[];
  serviceWordCounts: { path: string; words: number }[];
  titleLongPages: string[];
  metaLongPages: string[];
  fixCount: number;
  fixPages: number;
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
    fullSitePages: number;
    pagesAnalysed: number;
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
    pagesAnalysed: number;
    modeled: { tech: number; content: number; local: number; trust: number; speed: number; total: number; label: string; note: string };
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
  strategy: {
    title: string;
    subtitle: string;
    legend: string;
    columns: { tone: 'do' | 'selective' | 'dont'; label: string; items: string[] }[];
  };
  roadmap: {
    summary: string;
    phases: RoadmapPhase[];
    guardrails: { title: string; detail: string }[];
    measurement: string[];
    notConnected: string;
  };
  technical: { summary: TechnicalSummary; pages: TechnicalPage[] };
  methodology: {
    weights: { key: PillarKey; label: string; weight: number; detail: string }[];
    howScoresWork: string;
    whatWeMeasured: string[];
  };
}

export type ViewKey = 'overview' | 'search' | 'technical' | 'competitors' | 'pages' | 'gaps' | 'studio' | 'plan';
