export type Role = 'viewer' | 'analyst' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  org: string;
  kycStatus: 'pending' | 'approved' | 'rejected' | 'none';
}

export const mockUser: User = {
  id: 'usr_123',
  name: 'Eleanor Sterling',
  email: 'eleanor@sterlingmacro.co',
  role: 'admin',
  org: 'Sterling Macro Strategies',
  kycStatus: 'approved'
};

export const MOCK_REGIONS = [
  { id: 'g7', name: 'G7 Nations', type: 'group' },
  { id: 'brics', name: 'BRICS+', type: 'group' },
  { id: 'us', name: 'United States', type: 'country' },
  { id: 'uk', name: 'United Kingdom', type: 'country' },
  { id: 'eu', name: 'Eurozone', type: 'group' },
  { id: 'jp', name: 'Japan', type: 'country' },
  { id: 'cn', name: 'China', type: 'country' },
  { id: 'in', name: 'India', type: 'country' },
  { id: 'br', name: 'Brazil', type: 'country' },
];

export const MOCK_INDICATORS = [
  { id: 'gdp_real', name: 'Real GDP Growth', category: 'GDP', unit: '%' },
  { id: 'gdp_nominal', name: 'Nominal GDP', category: 'GDP', unit: 'USD Trillions' },
  { id: 'gdp_per_cap', name: 'GDP per Capita', category: 'GDP', unit: 'USD' },
  { id: 'cpi_core', name: 'Core CPI Inflation', category: 'Inflation', unit: '%' },
  { id: 'cpi_headline', name: 'Headline CPI', category: 'Inflation', unit: '%' },
  { id: 'ppi_headline', name: 'Headline PPI', category: 'Inflation', unit: '%' },
  { id: 'pce', name: 'PCE Price Index', category: 'Inflation', unit: '%' },
  { id: 'unemp_rate', name: 'Unemployment Rate', category: 'Labor', unit: '%' },
  { id: 'participation', name: 'Labor Force Participation', category: 'Labor', unit: '%' },
  { id: 'wage_growth', name: 'Wage Growth (YoY)', category: 'Labor', unit: '%' },
  { id: 'trade_bal', name: 'Trade Balance', category: 'External', unit: 'USD Billions' },
  { id: 'fdi_net', name: 'Net FDI', category: 'External', unit: 'USD Billions' },
  { id: 'cur_acct', name: 'Current Account Balance', category: 'External', unit: '% of GDP' },
  { id: 'debt_gdp', name: 'Govt Debt to GDP', category: 'Fiscal', unit: '%' },
  { id: 'fiscal_bal', name: 'Fiscal Balance', category: 'Fiscal', unit: '% of GDP' },
  { id: 'policy_rate', name: 'Central Bank Policy Rate', category: 'Financial', unit: '%' },
  { id: 'yield_10y', name: '10-Year Govt Bond Yield', category: 'Financial', unit: '%' },
  { id: 'credit_spread', name: 'Credit Spread (IG)', category: 'Financial', unit: 'bps' },
];

export const MOCK_SOURCES = [
  { id: 'wb', name: 'World Bank', reliability: 'High', coverage: 98 },
  { id: 'imf', name: 'IMF', reliability: 'High', coverage: 95 },
  { id: 'fred', name: 'FRED (St. Louis Fed)', reliability: 'Very High', coverage: 100 },
  { id: 'undata', name: 'UNData', reliability: 'High', coverage: 88 },
];

export interface CatalogTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  indicatorIds: string[];
  supportedSources: string[];
  typicalFrequency: 'daily' | 'monthly' | 'quarterly';
  coverageNotes: string;
  icon: string;
}

export const MOCK_CATALOG: CatalogTemplate[] = [
  {
    id: 'tpl_gdp',
    name: 'GDP Pack',
    description: 'Comprehensive GDP metrics including real growth, nominal output, and per-capita figures across selected economies.',
    category: 'GDP',
    indicatorIds: ['gdp_real', 'gdp_nominal', 'gdp_per_cap'],
    supportedSources: ['wb', 'imf', 'fred'],
    typicalFrequency: 'quarterly',
    coverageNotes: 'Full coverage for G7 + BRICS. Quarterly releases with ~2 month lag.',
    icon: 'globe',
  },
  {
    id: 'tpl_inflation',
    name: 'Inflation Pack',
    description: 'Core and headline CPI, PPI, and PCE data for deep inflation analysis and cross-country comparison.',
    category: 'Inflation',
    indicatorIds: ['cpi_core', 'cpi_headline', 'ppi_headline', 'pce'],
    supportedSources: ['fred', 'imf', 'wb'],
    typicalFrequency: 'monthly',
    coverageNotes: 'Monthly releases. PCE only available for US via FRED.',
    icon: 'trending-up',
  },
  {
    id: 'tpl_labor',
    name: 'Labor Pack',
    description: 'Unemployment rates, labor force participation, and wage growth dynamics across major economies.',
    category: 'Labor',
    indicatorIds: ['unemp_rate', 'participation', 'wage_growth'],
    supportedSources: ['fred', 'wb', 'imf', 'undata'],
    typicalFrequency: 'monthly',
    coverageNotes: 'Monthly for advanced economies. Some EM data quarterly only.',
    icon: 'users',
  },
  {
    id: 'tpl_external',
    name: 'External Sector Pack',
    description: 'Trade balances, FDI flows, and current account positions for global trade analysis.',
    category: 'External',
    indicatorIds: ['trade_bal', 'fdi_net', 'cur_acct'],
    supportedSources: ['imf', 'wb', 'undata'],
    typicalFrequency: 'quarterly',
    coverageNotes: 'Quarterly with significant lag for EM countries. IMF primary source.',
    icon: 'ship',
  },
  {
    id: 'tpl_fiscal',
    name: 'Fiscal Pack',
    description: 'Government debt-to-GDP ratios and fiscal balance metrics for sovereign risk monitoring.',
    category: 'Fiscal',
    indicatorIds: ['debt_gdp', 'fiscal_bal'],
    supportedSources: ['imf', 'wb'],
    typicalFrequency: 'quarterly',
    coverageNotes: 'Quarterly/annual. IMF Fiscal Monitor primary source for projections.',
    icon: 'landmark',
  },
  {
    id: 'tpl_financial',
    name: 'Financial Conditions Pack',
    description: 'Policy rates, government bond yields, and credit spreads for financial conditions assessment.',
    category: 'Financial',
    indicatorIds: ['policy_rate', 'yield_10y', 'credit_spread'],
    supportedSources: ['fred', 'imf'],
    typicalFrequency: 'daily',
    coverageNotes: 'Daily for rates/yields (US/EU). Monthly for EM credit spreads.',
    icon: 'bar-chart',
  },
];

export type UpdateType = 'NEW_DATA' | 'REVISION' | 'CONFIG_UPDATED' | 'SOURCE_SWITCH';
export type SubscriptionStatus = 'fresh' | 'updating' | 'stale';

export interface UpdateLogEntry {
  id: string;
  timestamp: string;
  source: string;
  indicatorsUpdated: number;
  type: UpdateType;
  message: string;
}

export interface ProvenanceEntry {
  indicatorId: string;
  indicatorName: string;
  chosenSource: string;
  fallbackSource: string;
  confidence: number;
  lastUpdated: string;
}

export interface TrackedSubscription {
  id: string;
  templateId: string;
  name: string;
  regions: string[];
  indicatorIds: string[];
  sources: string[];
  sourcePreference: 'auto' | 'locked';
  datePolicy: { type: 'rolling'; window: string } | { type: 'fixed'; start: string; end: string };
  refreshPolicy: { cadence: string; onRelease: boolean };
  alerts: { inApp: boolean; email: boolean };
  autoRefreshEnabled: boolean;
  status: SubscriptionStatus;
  createdAt: string;
  lastCheckedAt: string;
  lastUpdatedAt: string;
  nextCheckAt: string;
  updateLog: UpdateLogEntry[];
  provenance: ProvenanceEntry[];
  chartData: Array<Record<string, any>>;
}

function randomId() {
  return Math.random().toString(36).substring(2, 10);
}

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600000).toISOString();
}

function hoursFromNow(h: number) {
  return new Date(Date.now() + h * 3600000).toISOString();
}

export function generateTimeSeries(months: number, startVal: number, volatility: number) {
  const data = [];
  let currentVal = startVal;
  const now = new Date();
  for (let i = months; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    currentVal = currentVal + (Math.random() - 0.5) * volatility;
    data.push({
      date: d.toISOString().split('T')[0],
      value: Number(currentVal.toFixed(2)),
    });
  }
  return data;
}

export const MOCK_CHART_DATA = generateTimeSeries(24, 3.5, 0.4).map(d => ({
  date: d.date,
  US: d.value,
  EU: Number((d.value * 0.8 + (Math.random() * 0.5)).toFixed(2)),
  UK: Number((d.value * 1.1 + (Math.random() * 0.8)).toFixed(2)),
}));

export const MOCK_PRODUCTS = [
  {
    id: 'prod_1',
    name: 'G7 Inflation Core Matrix',
    description: 'Aggregated core inflation metrics across G7 nations, harmonized for cross-country comparison.',
    createdAt: '2025-01-15T10:00:00Z',
    status: 'active',
    indicators: ['cpi_core', 'ppi_headline'],
    regions: ['g7'],
    metrics: {
      momentum: 0.8,
      volatility: 0.4,
      regime: 'Disinflation',
      surpriseScore: -0.2
    }
  },
  {
    id: 'prod_2',
    name: 'Emerging Markets Labor Monitor',
    description: 'High-frequency labor market indicators for BRICS+ economies.',
    createdAt: '2025-02-01T14:30:00Z',
    status: 'active',
    indicators: ['unemp_rate', 'wage_growth'],
    regions: ['brics'],
    metrics: {
      momentum: 0.2,
      volatility: 0.7,
      regime: 'Stagflation Risk',
      surpriseScore: 0.5
    }
  },
  {
    id: 'prod_3',
    name: 'US Fiscal Dominance Tracker',
    description: 'Deep dive into US debt issuance, fiscal balances, and central bank policy alignment.',
    createdAt: '2025-02-20T09:15:00Z',
    status: 'building',
    indicators: ['debt_gdp', 'fiscal_bal', 'policy_rate', 'yield_10y'],
    regions: ['us'],
    metrics: {
      momentum: 0.9,
      volatility: 0.8,
      regime: 'Fiscal Expansion',
      surpriseScore: 0.8
    }
  }
];

export function makeChartData(indicatorIds: string[], months: number) {
  const base = generateTimeSeries(months, 2 + Math.random() * 3, 0.3);
  return base.map(d => {
    const row: Record<string, any> = { date: d.date };
    indicatorIds.forEach((ind, i) => {
      row[ind] = Number((d.value + (i * 0.5) + (Math.random() * 0.3 - 0.15)).toFixed(2));
    });
    return row;
  });
}

export const MOCK_TRACKED_SUBSCRIPTIONS: TrackedSubscription[] = [
  {
    id: 'sub_1',
    templateId: 'tpl_gdp',
    name: 'G7 GDP Tracker',
    regions: ['g7'],
    indicatorIds: ['gdp_real', 'gdp_nominal', 'gdp_per_cap'],
    sources: ['imf', 'wb'],
    sourcePreference: 'auto',
    datePolicy: { type: 'rolling', window: '5Y' },
    refreshPolicy: { cadence: 'daily', onRelease: true },
    alerts: { inApp: true, email: false },
    autoRefreshEnabled: true,
    status: 'fresh',
    createdAt: '2025-01-10T08:00:00Z',
    lastCheckedAt: hoursAgo(2),
    lastUpdatedAt: hoursAgo(6),
    nextCheckAt: hoursFromNow(4),
    updateLog: [
      { id: randomId(), timestamp: hoursAgo(6), source: 'IMF', indicatorsUpdated: 2, type: 'NEW_DATA', message: 'Q4 2024 GDP figures released for G7 nations.' },
      { id: randomId(), timestamp: hoursAgo(30), source: 'World Bank', indicatorsUpdated: 1, type: 'REVISION', message: 'Q3 2024 GDP per Capita revised upward for Japan (+0.3%).' },
      { id: randomId(), timestamp: hoursAgo(72), source: 'IMF', indicatorsUpdated: 3, type: 'NEW_DATA', message: 'Q3 2024 nominal GDP updated across all G7 members.' },
    ],
    provenance: [
      { indicatorId: 'gdp_real', indicatorName: 'Real GDP Growth', chosenSource: 'IMF', fallbackSource: 'World Bank', confidence: 0.95, lastUpdated: hoursAgo(6) },
      { indicatorId: 'gdp_nominal', indicatorName: 'Nominal GDP', chosenSource: 'IMF', fallbackSource: 'World Bank', confidence: 0.92, lastUpdated: hoursAgo(6) },
      { indicatorId: 'gdp_per_cap', indicatorName: 'GDP per Capita', chosenSource: 'World Bank', fallbackSource: 'IMF', confidence: 0.88, lastUpdated: hoursAgo(30) },
    ],
    chartData: makeChartData(['gdp_real', 'gdp_nominal', 'gdp_per_cap'], 20),
  },
  {
    id: 'sub_2',
    templateId: 'tpl_inflation',
    name: 'US Inflation Monitor',
    regions: ['us'],
    indicatorIds: ['cpi_core', 'cpi_headline', 'pce'],
    sources: ['fred'],
    sourcePreference: 'locked',
    datePolicy: { type: 'rolling', window: '3Y' },
    refreshPolicy: { cadence: 'every 6h', onRelease: true },
    alerts: { inApp: true, email: true },
    autoRefreshEnabled: true,
    status: 'fresh',
    createdAt: '2025-01-20T12:00:00Z',
    lastCheckedAt: hoursAgo(1),
    lastUpdatedAt: hoursAgo(3),
    nextCheckAt: hoursFromNow(5),
    updateLog: [
      { id: randomId(), timestamp: hoursAgo(3), source: 'FRED', indicatorsUpdated: 3, type: 'NEW_DATA', message: 'January 2025 CPI and PCE data released.' },
      { id: randomId(), timestamp: hoursAgo(48), source: 'FRED', indicatorsUpdated: 1, type: 'REVISION', message: 'December 2024 Core CPI revised from 3.2% to 3.1%.' },
    ],
    provenance: [
      { indicatorId: 'cpi_core', indicatorName: 'Core CPI Inflation', chosenSource: 'FRED', fallbackSource: 'IMF', confidence: 0.99, lastUpdated: hoursAgo(3) },
      { indicatorId: 'cpi_headline', indicatorName: 'Headline CPI', chosenSource: 'FRED', fallbackSource: 'IMF', confidence: 0.99, lastUpdated: hoursAgo(3) },
      { indicatorId: 'pce', indicatorName: 'PCE Price Index', chosenSource: 'FRED', fallbackSource: 'N/A', confidence: 0.98, lastUpdated: hoursAgo(3) },
    ],
    chartData: makeChartData(['cpi_core', 'cpi_headline', 'pce'], 36),
  },
  {
    id: 'sub_3',
    templateId: 'tpl_labor',
    name: 'EM Labor Dashboard',
    regions: ['brics', 'in', 'br'],
    indicatorIds: ['unemp_rate', 'wage_growth'],
    sources: ['wb', 'imf', 'undata'],
    sourcePreference: 'auto',
    datePolicy: { type: 'fixed', start: '2020-01-01', end: '2025-12-31' },
    refreshPolicy: { cadence: 'weekly', onRelease: false },
    alerts: { inApp: false, email: false },
    autoRefreshEnabled: false,
    status: 'stale',
    createdAt: '2025-02-05T16:00:00Z',
    lastCheckedAt: hoursAgo(168),
    lastUpdatedAt: hoursAgo(240),
    nextCheckAt: hoursFromNow(0),
    updateLog: [
      { id: randomId(), timestamp: hoursAgo(240), source: 'World Bank', indicatorsUpdated: 2, type: 'NEW_DATA', message: 'Q3 2024 labor data for BRICS economies.' },
    ],
    provenance: [
      { indicatorId: 'unemp_rate', indicatorName: 'Unemployment Rate', chosenSource: 'World Bank', fallbackSource: 'UNData', confidence: 0.85, lastUpdated: hoursAgo(240) },
      { indicatorId: 'wage_growth', indicatorName: 'Wage Growth (YoY)', chosenSource: 'IMF', fallbackSource: 'World Bank', confidence: 0.78, lastUpdated: hoursAgo(240) },
    ],
    chartData: makeChartData(['unemp_rate', 'wage_growth'], 24),
  },
];

export interface RunRecord {
  id: string;
  name: string;
  regions: string[];
  indicatorIds: string[];
  sources: string[];
  dateRange: { start: string; end: string };
  frequency: string;
  createdAt: string;
  status: 'completed' | 'processing' | 'failed';
  chartData: Array<Record<string, any>>;
  provenance: ProvenanceEntry[];
}

export const MOCK_RUNS: RunRecord[] = [
  {
    id: 'run_1',
    name: 'G7 GDP Snapshot — Q4 2024',
    regions: ['g7'],
    indicatorIds: ['gdp_real', 'gdp_nominal'],
    sources: ['imf', 'wb'],
    dateRange: { start: '2020-01-01', end: '2025-03-01' },
    frequency: 'quarterly',
    createdAt: hoursAgo(48),
    status: 'completed',
    chartData: makeChartData(['gdp_real', 'gdp_nominal'], 20),
    provenance: [
      { indicatorId: 'gdp_real', indicatorName: 'Real GDP Growth', chosenSource: 'IMF', fallbackSource: 'World Bank', confidence: 0.95, lastUpdated: hoursAgo(48) },
      { indicatorId: 'gdp_nominal', indicatorName: 'Nominal GDP', chosenSource: 'IMF', fallbackSource: 'World Bank', confidence: 0.92, lastUpdated: hoursAgo(48) },
    ],
  },
];

export const MOCK_CHAT_HISTORY = [
  { id: 'chat_1', title: 'US Inflation Trends vs EU', date: '2025-02-20' },
  { id: 'chat_2', title: 'Impact of rate cuts on EM FX', date: '2025-02-18' },
  { id: 'chat_3', title: 'Japan Yield Curve Control exit', date: '2025-02-10' },
];
