// MOCK DATA for the entire platform

export type Tier = 'Free' | 'Pro' | 'Enterprise';
export type Role = 'viewer' | 'analyst' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  tier: Tier;
  role: Role;
  org: string;
  kycStatus: 'pending' | 'approved' | 'rejected' | 'none';
}

export const mockUser: User = {
  id: 'usr_123',
  name: 'Eleanor Sterling',
  email: 'eleanor@sterlingmacro.co',
  tier: 'Enterprise',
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
  { id: 'cpi_core', name: 'Core CPI Inflation', category: 'Inflation', unit: '%' },
  { id: 'ppi_headline', name: 'Headline PPI', category: 'Inflation', unit: '%' },
  { id: 'unemp_rate', name: 'Unemployment Rate', category: 'Labor', unit: '%' },
  { id: 'wage_growth', name: 'Wage Growth (YoY)', category: 'Labor', unit: '%' },
  { id: 'trade_bal', name: 'Trade Balance', category: 'External', unit: 'USD Billions' },
  { id: 'fdi_net', name: 'Net FDI', category: 'External', unit: 'USD Billions' },
  { id: 'debt_gdp', name: 'Govt Debt to GDP', category: 'Fiscal', unit: '%' },
  { id: 'fiscal_bal', name: 'Fiscal Balance', category: 'Fiscal', unit: '% of GDP' },
  { id: 'policy_rate', name: 'Central Bank Policy Rate', category: 'Financial', unit: '%' },
  { id: 'yield_10y', name: '10-Year Govt Bond Yield', category: 'Financial', unit: '%' },
];

export const MOCK_SOURCES = [
  { id: 'wb', name: 'World Bank', reliability: 'High', coverage: 98 },
  { id: 'imf', name: 'IMF', reliability: 'High', coverage: 95 },
  { id: 'fred', name: 'FRED (St. Louis Fed)', reliability: 'Very High', coverage: 100 },
  { id: 'ecb', name: 'ECB Data Portal', reliability: 'High', coverage: 90 },
  { id: 'bis', name: 'Bank for International Settlements', reliability: 'High', coverage: 85 },
];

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

export const MOCK_SUBSCRIPTIONS = [
  { id: 'sub_1', title: 'Global GDP Pack', price: '$499/mo', features: ['Real GDP', 'Nominal GDP', 'GDP per capita', 'Quarterly updates'], active: true },
  { id: 'sub_2', title: 'Inflation Deep Dive', price: '$799/mo', features: ['Core CPI', 'Headline', 'PCE', 'Monthly updates', 'Forecasts'], active: false },
  { id: 'sub_3', title: 'Labor Dynamics', price: '$399/mo', features: ['Unemployment', 'Participation rate', 'Wage growth'], active: false },
  { id: 'sub_4', title: 'Ultimate Macro Bundle', price: 'Contact Sales', features: ['All indicators', 'API Access', 'Daily frequency', 'Custom models'], active: false },
];

export const MOCK_CHAT_HISTORY = [
  { id: 'chat_1', title: 'US Inflation Trends vs EU', date: '2025-02-20' },
  { id: 'chat_2', title: 'Impact of rate cuts on EM FX', date: '2025-02-18' },
  { id: 'chat_3', title: 'Japan Yield Curve Control exit', date: '2025-02-10' },
];

// Generate some random time series data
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
