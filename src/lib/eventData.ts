export type EventType = 'war_conflict' | 'natural_calamity' | 'policy_regulation' | 'financial_crisis' | 'pandemic_health' | 'commodity_shock';

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  war_conflict: 'War / Conflict',
  natural_calamity: 'Natural Calamity',
  policy_regulation: 'Policy / Regulation',
  financial_crisis: 'Financial Crisis',
  pandemic_health: 'Pandemic / Health',
  commodity_shock: 'Commodity Shock',
};

export const EVENT_TYPE_COLORS: Record<EventType, string> = {
  war_conflict: 'bg-red-100 text-red-700 border-red-200',
  natural_calamity: 'bg-orange-100 text-orange-700 border-orange-200',
  policy_regulation: 'bg-blue-100 text-blue-700 border-blue-200',
  financial_crisis: 'bg-purple-100 text-purple-700 border-purple-200',
  pandemic_health: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  commodity_shock: 'bg-amber-100 text-amber-700 border-amber-200',
};

export type ImpactDirection = 'up' | 'down' | 'neutral';
export type MagnitudeBand = 'low' | 'medium' | 'high';

export interface IndicatorLink {
  indicatorName: string;
  indicatorId: string;
  linkConfidence: number;
}

export interface PredictedImpact {
  indicatorGroup: string;
  direction: ImpactDirection;
  magnitude: MagnitudeBand;
  confidence: number;
  rationale: string;
}

export interface MacroEvent {
  id: string;
  title: string;
  type: EventType;
  severity: number;
  regions: string[];
  startDate: string;
  endDate: string | null;
  summary: string;
  tags: string[];
  linkedIndicators: IndicatorLink[];
  predictedImpacts: PredictedImpact[];
}

export interface EvidenceDocument {
  id: string;
  source: 'NSO' | 'UN' | 'Central Bank' | 'News' | 'Disaster DB';
  title: string;
  publishedAt: string;
  url: string;
  snippet: string;
  extractedEntities: string[];
  linkedEventIds: string[];
  linkedIndicatorNames: string[];
}

export type AgentState = 'IDLE' | 'RUNNING' | 'ERROR';

export interface AgentLogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface AgentStatus {
  state: AgentState;
  lastRunAt: string;
  lastError: string | null;
  stats: {
    documentsIngested: number;
    eventsUpdated: number;
    indicatorsLinked: number;
  };
  logs: AgentLogEntry[];
}

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600000).toISOString();
}

function daysAgo(d: number) {
  return new Date(Date.now() - d * 86400000).toISOString().split('T')[0];
}

export const MOCK_EVENTS: MacroEvent[] = [
  {
    id: 'evt_1',
    title: 'Red Sea Shipping Disruption',
    type: 'war_conflict',
    severity: 4,
    regions: ['g7', 'eu', 'uk'],
    startDate: '2024-01-15',
    endDate: null,
    summary: 'Houthi attacks on commercial vessels in the Red Sea have disrupted major trade routes, forcing shipping companies to reroute around the Cape of Good Hope, increasing transit times by 10-14 days and freight costs by 200-300%.',
    tags: ['shipping', 'trade disruption', 'supply chain', 'freight costs', 'Suez Canal'],
    linkedIndicators: [
      { indicatorName: 'Trade Balance', indicatorId: 'trade_bal', linkConfidence: 0.94 },
      { indicatorName: 'Headline CPI', indicatorId: 'cpi_headline', linkConfidence: 0.87 },
      { indicatorName: 'Headline PPI', indicatorId: 'ppi_headline', linkConfidence: 0.91 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'External', direction: 'down', magnitude: 'medium', confidence: 0.89, rationale: 'Trade flow disruption and higher shipping costs reduce net exports for import-dependent G7 economies.' },
      { indicatorGroup: 'Inflation', direction: 'up', magnitude: 'low', confidence: 0.82, rationale: 'Freight cost pass-through to consumer prices with 2-3 month lag, particularly in energy and food categories.' },
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'low', confidence: 0.65, rationale: 'Supply chain delays may marginally reduce output in manufacturing-heavy economies.' },
    ],
  },
  {
    id: 'evt_2',
    title: 'ECB Rate Cut Cycle Begins',
    type: 'policy_regulation',
    severity: 3,
    regions: ['eu'],
    startDate: '2024-06-06',
    endDate: '2025-03-01',
    summary: 'The European Central Bank initiated its easing cycle with a 25bp rate cut, signaling further reductions as Eurozone inflation approaches the 2% target while growth remains sluggish.',
    tags: ['monetary policy', 'ECB', 'interest rates', 'eurozone', 'easing cycle'],
    linkedIndicators: [
      { indicatorName: 'Central Bank Policy Rate', indicatorId: 'policy_rate', linkConfidence: 0.99 },
      { indicatorName: '10-Year Govt Bond Yield', indicatorId: 'yield_10y', linkConfidence: 0.95 },
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.78 },
      { indicatorName: 'Credit Spread (IG)', indicatorId: 'credit_spread', linkConfidence: 0.85 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'Financial', direction: 'down', magnitude: 'medium', confidence: 0.94, rationale: 'Policy rate cuts directly lower short-end yields and compress credit spreads through improved borrowing conditions.' },
      { indicatorGroup: 'GDP', direction: 'up', magnitude: 'low', confidence: 0.72, rationale: 'Lower financing costs stimulate investment and consumption with a 6-9 month transmission lag.' },
      { indicatorGroup: 'Inflation', direction: 'up', magnitude: 'low', confidence: 0.58, rationale: 'Looser monetary conditions may modestly support demand-pull inflation, though deflationary pressures persist.' },
    ],
  },
  {
    id: 'evt_3',
    title: 'Japan Earthquake & Tsunami Warning',
    type: 'natural_calamity',
    severity: 5,
    regions: ['jp'],
    startDate: '2025-01-01',
    endDate: '2025-01-15',
    summary: 'A 7.6 magnitude earthquake struck the Noto Peninsula, Ishikawa Prefecture, causing significant infrastructure damage, displacing over 30,000 residents, and disrupting manufacturing supply chains in the region.',
    tags: ['earthquake', 'Japan', 'infrastructure', 'supply chain', 'manufacturing'],
    linkedIndicators: [
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.91 },
      { indicatorName: 'Fiscal Balance', indicatorId: 'fiscal_bal', linkConfidence: 0.88 },
      { indicatorName: 'Trade Balance', indicatorId: 'trade_bal', linkConfidence: 0.76 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'medium', confidence: 0.87, rationale: 'Production halts and infrastructure damage reduce Q1 GDP output by an estimated 0.2-0.4pp.' },
      { indicatorGroup: 'Fiscal', direction: 'down', magnitude: 'high', confidence: 0.92, rationale: 'Emergency reconstruction spending and disaster relief expand the fiscal deficit significantly.' },
      { indicatorGroup: 'External', direction: 'down', magnitude: 'low', confidence: 0.68, rationale: 'Temporary manufacturing disruptions reduce export capacity, partially offset by reconstruction imports.' },
    ],
  },
  {
    id: 'evt_4',
    title: 'US Tariff Escalation on Chinese Goods',
    type: 'policy_regulation',
    severity: 4,
    regions: ['us', 'cn', 'g7'],
    startDate: '2025-02-01',
    endDate: null,
    summary: 'The US administration announced additional tariffs of 10-25% on $300B of Chinese imports, targeting semiconductors, EVs, and steel. China has signaled retaliatory measures on US agricultural exports.',
    tags: ['tariffs', 'trade war', 'US-China', 'semiconductors', 'protectionism'],
    linkedIndicators: [
      { indicatorName: 'Trade Balance', indicatorId: 'trade_bal', linkConfidence: 0.96 },
      { indicatorName: 'Headline CPI', indicatorId: 'cpi_headline', linkConfidence: 0.88 },
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.82 },
      { indicatorName: 'Headline PPI', indicatorId: 'ppi_headline', linkConfidence: 0.90 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'External', direction: 'down', magnitude: 'high', confidence: 0.93, rationale: 'Bilateral trade volumes decline sharply as tariffs raise costs above competitive thresholds for affected goods.' },
      { indicatorGroup: 'Inflation', direction: 'up', magnitude: 'medium', confidence: 0.86, rationale: 'Tariff pass-through to consumer prices estimated at 40-60% within 6 months, concentrated in durable goods.' },
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'medium', confidence: 0.78, rationale: 'Trade uncertainty suppresses business investment; consumer purchasing power eroded by higher prices.' },
    ],
  },
  {
    id: 'evt_5',
    title: 'OPEC+ Production Cut Extension',
    type: 'commodity_shock',
    severity: 3,
    regions: ['g7', 'brics', 'us', 'eu'],
    startDate: '2024-11-01',
    endDate: '2025-06-30',
    summary: 'OPEC+ agreed to extend voluntary production cuts of 2.2M barrels per day through mid-2025, keeping Brent crude above $80/barrel and supporting member state fiscal positions.',
    tags: ['oil', 'OPEC', 'energy prices', 'crude oil', 'production cuts'],
    linkedIndicators: [
      { indicatorName: 'Headline CPI', indicatorId: 'cpi_headline', linkConfidence: 0.92 },
      { indicatorName: 'Headline PPI', indicatorId: 'ppi_headline', linkConfidence: 0.94 },
      { indicatorName: 'Trade Balance', indicatorId: 'trade_bal', linkConfidence: 0.85 },
      { indicatorName: 'Current Account Balance', indicatorId: 'cur_acct', linkConfidence: 0.80 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'Inflation', direction: 'up', magnitude: 'medium', confidence: 0.91, rationale: 'Elevated energy prices feed through to headline inflation via transportation and heating costs.' },
      { indicatorGroup: 'External', direction: 'down', magnitude: 'medium', confidence: 0.84, rationale: 'Oil-importing economies see deteriorating trade and current account balances.' },
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'low', confidence: 0.62, rationale: 'Higher energy costs act as a tax on consumption but are partially offset by energy sector investment.' },
    ],
  },
  {
    id: 'evt_6',
    title: 'Brazil Drought & Agricultural Crisis',
    type: 'natural_calamity',
    severity: 4,
    regions: ['br', 'brics'],
    startDate: '2024-08-01',
    endDate: '2025-02-28',
    summary: 'Severe drought conditions across Brazil\'s key agricultural regions have reduced soybean, corn, and coffee yields by 15-25%, driving global soft commodity prices to multi-year highs.',
    tags: ['drought', 'agriculture', 'Brazil', 'food prices', 'commodities'],
    linkedIndicators: [
      { indicatorName: 'Headline CPI', indicatorId: 'cpi_headline', linkConfidence: 0.90 },
      { indicatorName: 'Trade Balance', indicatorId: 'trade_bal', linkConfidence: 0.93 },
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.84 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'Inflation', direction: 'up', magnitude: 'high', confidence: 0.90, rationale: 'Food price inflation spikes domestically and transmits globally through commodity markets.' },
      { indicatorGroup: 'External', direction: 'down', magnitude: 'high', confidence: 0.88, rationale: 'Reduced export volumes of key agricultural commodities directly impact trade surplus.' },
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'medium', confidence: 0.80, rationale: 'Agriculture accounts for ~7% of Brazil GDP; supply-side shock reduces output and farmer income.' },
    ],
  },
  {
    id: 'evt_7',
    title: 'India Digital Public Infrastructure Rollout',
    type: 'policy_regulation',
    severity: 2,
    regions: ['in', 'brics'],
    startDate: '2024-04-01',
    endDate: null,
    summary: 'India launched the next phase of its Digital Public Infrastructure initiative, expanding UPI-based payments to cross-border transactions and integrating Aadhaar-linked financial services for 200M+ previously unbanked citizens.',
    tags: ['digital infrastructure', 'India', 'fintech', 'financial inclusion', 'UPI'],
    linkedIndicators: [
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.75 },
      { indicatorName: 'Labor Force Participation', indicatorId: 'participation', linkConfidence: 0.70 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'GDP', direction: 'up', magnitude: 'low', confidence: 0.70, rationale: 'Financial inclusion and digital payments reduce transaction costs and support formal economic activity.' },
      { indicatorGroup: 'Labor', direction: 'up', magnitude: 'low', confidence: 0.60, rationale: 'Access to formal financial services enables micro-enterprise formation and labor market participation.' },
    ],
  },
  {
    id: 'evt_8',
    title: 'China Property Sector Restructuring',
    type: 'financial_crisis',
    severity: 5,
    regions: ['cn', 'brics'],
    startDate: '2024-01-01',
    endDate: null,
    summary: 'Ongoing restructuring of major Chinese property developers continues to weigh on domestic demand, with new housing starts down 35% YoY and local government land revenues falling by 40%, triggering broader fiscal stress.',
    tags: ['property crisis', 'China', 'real estate', 'systemic risk', 'local government debt'],
    linkedIndicators: [
      { indicatorName: 'Real GDP Growth', indicatorId: 'gdp_real', linkConfidence: 0.95 },
      { indicatorName: 'Govt Debt to GDP', indicatorId: 'debt_gdp', linkConfidence: 0.92 },
      { indicatorName: 'Fiscal Balance', indicatorId: 'fiscal_bal', linkConfidence: 0.90 },
      { indicatorName: 'Net FDI', indicatorId: 'fdi_net', linkConfidence: 0.85 },
    ],
    predictedImpacts: [
      { indicatorGroup: 'GDP', direction: 'down', magnitude: 'high', confidence: 0.93, rationale: 'Property sector accounts for ~25% of GDP including upstream/downstream; sustained weakness materially impacts growth.' },
      { indicatorGroup: 'Fiscal', direction: 'down', magnitude: 'high', confidence: 0.91, rationale: 'Collapsing land sale revenues strain local government finances, requiring central government transfers.' },
      { indicatorGroup: 'External', direction: 'down', magnitude: 'medium', confidence: 0.78, rationale: 'Reduced growth expectations and policy uncertainty deter foreign direct investment flows.' },
    ],
  },
];

export const MOCK_EVIDENCE: EvidenceDocument[] = [
  {
    id: 'doc_1',
    source: 'UN',
    title: 'Global Trade Update: Red Sea Disruption Impact Assessment',
    publishedAt: '2024-02-15T10:00:00Z',
    url: '#',
    snippet: 'UNCTAD estimates that the rerouting of vessels around the Cape of Good Hope has increased average shipping distances by 30%, with container freight rates on Asia-Europe routes tripling since November 2023...',
    extractedEntities: ['Red Sea', 'Suez Canal', 'UNCTAD', 'container shipping'],
    linkedEventIds: ['evt_1'],
    linkedIndicatorNames: ['Trade Balance', 'Headline CPI'],
  },
  {
    id: 'doc_2',
    source: 'Central Bank',
    title: 'ECB Monetary Policy Decision — June 2024',
    publishedAt: '2024-06-06T14:30:00Z',
    url: '#',
    snippet: 'The Governing Council decided to lower the three key ECB interest rates by 25 basis points. Based on an updated assessment of the inflation outlook, the dynamics of underlying inflation...',
    extractedEntities: ['ECB', 'interest rates', 'inflation target', 'deposit facility rate'],
    linkedEventIds: ['evt_2'],
    linkedIndicatorNames: ['Central Bank Policy Rate', '10-Year Govt Bond Yield'],
  },
  {
    id: 'doc_3',
    source: 'NSO',
    title: 'Japan Statistical Bureau — Noto Earthquake Economic Impact Report',
    publishedAt: '2025-01-20T09:00:00Z',
    url: '#',
    snippet: 'Preliminary estimates indicate the earthquake caused ¥2.6 trillion in direct infrastructure damage. Manufacturing output in Ishikawa Prefecture fell 45% in January, with ripple effects on automotive supply chains...',
    extractedEntities: ['Noto Peninsula', 'Ishikawa Prefecture', 'infrastructure damage', 'manufacturing output'],
    linkedEventIds: ['evt_3'],
    linkedIndicatorNames: ['Real GDP Growth', 'Fiscal Balance'],
  },
  {
    id: 'doc_4',
    source: 'News',
    title: 'US Announces New Tariff Package on Chinese Imports',
    publishedAt: '2025-02-01T16:00:00Z',
    url: '#',
    snippet: 'The White House confirmed tariffs of 10% on all remaining Chinese imports and 25% on targeted sectors including semiconductors, electric vehicles, and steel products, effective March 1, 2025...',
    extractedEntities: ['tariffs', 'China', 'semiconductors', 'electric vehicles', 'steel'],
    linkedEventIds: ['evt_4'],
    linkedIndicatorNames: ['Trade Balance', 'Headline CPI', 'Real GDP Growth'],
  },
  {
    id: 'doc_5',
    source: 'News',
    title: 'OPEC+ Extends Production Cuts Through Mid-2025',
    publishedAt: '2024-11-30T12:00:00Z',
    url: '#',
    snippet: 'OPEC+ members agreed to extend current voluntary production cuts of 2.2 million barrels per day through June 2025, citing a need to "support market stability" amid softening global demand forecasts...',
    extractedEntities: ['OPEC+', 'production cuts', 'crude oil', 'Brent'],
    linkedEventIds: ['evt_5'],
    linkedIndicatorNames: ['Headline CPI', 'Headline PPI', 'Trade Balance'],
  },
  {
    id: 'doc_6',
    source: 'Disaster DB',
    title: 'EM-DAT: Brazil 2024 Drought Classification — Extreme',
    publishedAt: '2024-09-10T08:00:00Z',
    url: '#',
    snippet: 'The 2024 Brazilian drought has been classified as "extreme" across Mato Grosso, Goiás, and Minas Gerais states. Soybean yields are projected 18% below 5-year average...',
    extractedEntities: ['drought', 'Brazil', 'soybean', 'Mato Grosso', 'Goiás'],
    linkedEventIds: ['evt_6'],
    linkedIndicatorNames: ['Headline CPI', 'Trade Balance', 'Real GDP Growth'],
  },
  {
    id: 'doc_7',
    source: 'Central Bank',
    title: 'RBI Bulletin — Digital Payment Infrastructure Expansion',
    publishedAt: '2024-05-15T10:00:00Z',
    url: '#',
    snippet: 'UPI transaction volumes reached 14.04 billion in April 2024, a 56% year-on-year increase. The cross-border linkage with Singapore PayNow has processed $2.3B in its first year...',
    extractedEntities: ['UPI', 'RBI', 'digital payments', 'financial inclusion'],
    linkedEventIds: ['evt_7'],
    linkedIndicatorNames: ['Real GDP Growth', 'Labor Force Participation'],
  },
  {
    id: 'doc_8',
    source: 'News',
    title: 'China Evergrande Liquidation Order — Systemic Risk Analysis',
    publishedAt: '2024-01-29T06:00:00Z',
    url: '#',
    snippet: 'A Hong Kong court ordered the liquidation of China Evergrande Group, the world\'s most indebted property developer with $300B in liabilities, raising concerns about contagion across the $60T Chinese property sector...',
    extractedEntities: ['Evergrande', 'property sector', 'liquidation', 'systemic risk'],
    linkedEventIds: ['evt_8'],
    linkedIndicatorNames: ['Real GDP Growth', 'Govt Debt to GDP', 'Net FDI'],
  },
  {
    id: 'doc_9',
    source: 'UN',
    title: 'UN FAO Food Price Index — January 2025',
    publishedAt: '2025-01-08T10:00:00Z',
    url: '#',
    snippet: 'The FAO Food Price Index averaged 128.5 points in December 2024, up 8.2% from a year earlier, driven primarily by sugar (+32%), cereals (+12%), and vegetable oils (+15%)...',
    extractedEntities: ['FAO', 'food prices', 'sugar', 'cereals', 'vegetable oils'],
    linkedEventIds: ['evt_5', 'evt_6'],
    linkedIndicatorNames: ['Headline CPI', 'Core CPI Inflation'],
  },
  {
    id: 'doc_10',
    source: 'NSO',
    title: 'US Bureau of Labor Statistics — February 2025 CPI Report',
    publishedAt: '2025-03-12T08:30:00Z',
    url: '#',
    snippet: 'The Consumer Price Index for All Urban Consumers increased 0.4 percent in February on a seasonally adjusted basis, reflecting higher energy costs and tariff-related price increases in durable goods...',
    extractedEntities: ['CPI', 'BLS', 'inflation', 'energy costs', 'durable goods'],
    linkedEventIds: ['evt_4', 'evt_5'],
    linkedIndicatorNames: ['Headline CPI', 'Core CPI Inflation', 'PCE Price Index'],
  },
];

export const MOCK_AGENT_STATUS: AgentStatus = {
  state: 'IDLE',
  lastRunAt: hoursAgo(4),
  lastError: null,
  stats: {
    documentsIngested: 847,
    eventsUpdated: 42,
    indicatorsLinked: 186,
  },
  logs: [
    { timestamp: hoursAgo(4), level: 'info', message: 'Event Intelligence scan completed successfully.' },
    { timestamp: hoursAgo(4.05), level: 'info', message: 'Linked 3 new documents to existing events.' },
    { timestamp: hoursAgo(4.1), level: 'info', message: 'Updated impact predictions for evt_4 (US Tariff Escalation).' },
    { timestamp: hoursAgo(4.15), level: 'info', message: 'Ingested 12 new documents from NSO feeds.' },
    { timestamp: hoursAgo(4.2), level: 'info', message: 'Scanning UN/UNData bulletin feeds...' },
    { timestamp: hoursAgo(4.25), level: 'info', message: 'Scanning Central Bank release feeds...' },
    { timestamp: hoursAgo(4.3), level: 'info', message: 'Agent run initiated by scheduled trigger.' },
    { timestamp: hoursAgo(28), level: 'info', message: 'Event Intelligence scan completed successfully.' },
    { timestamp: hoursAgo(28.1), level: 'warn', message: 'Timeout connecting to Disaster DB feed. Retrying...' },
    { timestamp: hoursAgo(28.15), level: 'info', message: 'Ingested 8 new documents from News feeds.' },
    { timestamp: hoursAgo(28.2), level: 'info', message: 'Created new event: evt_8 (China Property Sector Restructuring).' },
    { timestamp: hoursAgo(28.3), level: 'info', message: 'Agent run initiated by manual trigger.' },
    { timestamp: hoursAgo(72), level: 'error', message: 'Failed to connect to NSO API endpoint. HTTP 503.' },
    { timestamp: hoursAgo(72.05), level: 'info', message: 'Partial scan completed. 4/6 sources processed.' },
    { timestamp: hoursAgo(72.1), level: 'info', message: 'Agent run initiated by scheduled trigger.' },
  ],
};

export const EVENT_EVIDENCE_SOURCES = [
  'NSO Documents',
  'UN/UNData Bulletins',
  'Central Bank Releases',
  'News / Press Releases',
  'Disaster Databases',
] as const;

export function getEventsForRegion(regionIds: string[]): MacroEvent[] {
  if (regionIds.length === 0) return MOCK_EVENTS;
  return MOCK_EVENTS.filter(e => e.regions.some(r => regionIds.includes(r)));
}

export function getEvidenceForEvent(eventId: string): EvidenceDocument[] {
  return MOCK_EVIDENCE.filter(d => d.linkedEventIds.includes(eventId));
}

export function getTopEventsForProduct(regionIds: string[], indicatorIds: string[], limit = 3): MacroEvent[] {
  const scored = MOCK_EVENTS
    .filter(e => regionIds.length === 0 || e.regions.some(r => regionIds.includes(r)))
    .map(e => {
      const indicatorOverlap = e.linkedIndicators.filter(li => indicatorIds.includes(li.indicatorId)).length;
      const regionOverlap = e.regions.filter(r => regionIds.includes(r)).length;
      return { event: e, score: indicatorOverlap * 2 + regionOverlap + e.severity * 0.5 };
    })
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.event);
}
