export type DataStatus = 'live' | 'cached' | 'stale';

export interface MarketMetric {
  key: string;
  label: string;
  baselineValue: string;
  baselineRaw: number;
  homnoxValue: string;
  homnoxRaw: number;
  unit: string;
  source: string;
  sourceUrl: string;
  endpoint: string;
  updatedAt: string;
  status: DataStatus;
  deltaLabel: string;
  deltaPositive: boolean;
  description: string;
  financialLink: string;
}

export interface ApiEndpoint {
  name: string;
  provider: string;
  endpoint: string;
  method: 'GET' | 'POST';
  latency: number;
  status: 'ok' | 'degraded' | 'error';
  lastCalled: string;
  recordsReturned: number;
}

export const apiEndpoints: ApiEndpoint[] = [
  {
    name: 'Market Stats',
    provider: 'ZipMarketData',
    endpoint: 'GET /market-stats?zip_code=78701',
    method: 'GET',
    latency: 142,
    status: 'ok',
    lastCalled: '14:33:11',
    recordsReturned: 8,
  },
  {
    name: 'Market Intelligence',
    provider: 'PropData',
    endpoint: 'GET /v1/market?zip=78701',
    method: 'GET',
    latency: 218,
    status: 'ok',
    lastCalled: '14:33:09',
    recordsReturned: 12,
  },
  {
    name: 'Rent Comparables',
    provider: 'RentComp',
    endpoint: 'POST /v1/comps',
    method: 'POST',
    latency: 187,
    status: 'ok',
    lastCalled: '14:33:07',
    recordsReturned: 6,
  },
  {
    name: 'Macro Rates',
    provider: 'FRED / St. Louis Fed',
    endpoint: 'GET /series/observations?series_id=MORTGAGE30US',
    method: 'GET',
    latency: 96,
    status: 'ok',
    lastCalled: '14:32:58',
    recordsReturned: 1,
  },
];

export const marketMetrics: MarketMetric[] = [
  {
    key: 'market_rent',
    label: 'Market Rent',
    baselineValue: '$31.20 psf',
    baselineRaw: 31.2,
    homnoxValue: '$34.80 psf',
    homnoxRaw: 34.8,
    unit: 'psf/yr',
    source: 'RentComp · /v1/comps',
    sourceUrl: 'rentcomp.io',
    endpoint: 'POST /v1/comps',
    updatedAt: 'Apr 2025',
    status: 'live',
    deltaLabel: '+$3.60 psf Homnox uplift',
    deltaPositive: true,
    description: 'Estimated achievable rent based on 14 comparable leases within 0.5 mile radius. Confidence: 94%.',
    financialLink: 'Drives NOI calculation and stabilized cash flow projection',
  },
  {
    key: 'median_sale_price',
    label: 'Median Sale Price',
    baselineValue: '$284 psf',
    baselineRaw: 284,
    homnoxValue: '$321 psf',
    homnoxRaw: 321,
    unit: 'psf',
    source: 'ZipMarketData · /market-stats',
    sourceUrl: 'zipmarketdata.com',
    endpoint: 'GET /market-stats?zip_code=78701',
    updatedAt: 'Mar 2025',
    status: 'live',
    deltaLabel: '+$37 psf repositioned premium',
    deltaPositive: true,
    description: 'Median transaction price for comparable Class B/A- office in 78701 ZIP. YoY: +4.2%.',
    financialLink: 'Informs exit value and cap rate sensitivity',
  },
  {
    key: 'inventory',
    label: 'Inventory Level',
    baselineValue: '1.4M sqft',
    baselineRaw: 1.4,
    homnoxValue: '1.4M sqft',
    homnoxRaw: 1.4,
    unit: 'M sqft',
    source: 'ZipMarketData · /market-stats',
    sourceUrl: 'zipmarketdata.com',
    endpoint: 'GET /market-stats?zip_code=78701',
    updatedAt: 'Mar 2025',
    status: 'live',
    deltaLabel: 'Market-wide (shared signal)',
    deltaPositive: false,
    description: 'Total available office supply in submarket. Supply constraint index: Moderate.',
    financialLink: 'Calibrates absorption pace and time-to-stabilize estimate',
  },
  {
    key: 'days_on_market',
    label: 'Days on Market',
    baselineValue: '94 days',
    baselineRaw: 94,
    homnoxValue: '41 days',
    homnoxRaw: 41,
    unit: 'days',
    source: 'ZipMarketData · /market-stats',
    sourceUrl: 'zipmarketdata.com',
    endpoint: 'GET /market-stats?zip_code=78701',
    updatedAt: 'Mar 2025',
    status: 'live',
    deltaLabel: '−53 days via Homnox execution',
    deltaPositive: true,
    description: 'Median days to lease execution in submarket. Homnox figure reflects verified fit-out certification speed.',
    financialLink: 'Primary driver of time-to-stabilize compression',
  },
  {
    key: 'mortgage_rate',
    label: 'Mortgage Rate',
    baselineValue: '6.87%',
    baselineRaw: 6.87,
    homnoxValue: '6.87%',
    homnoxRaw: 6.87,
    unit: '%',
    source: 'FRED · MORTGAGE30US',
    sourceUrl: 'fred.stlouisfed.org',
    endpoint: 'GET /series/observations',
    updatedAt: 'Apr 10, 2025',
    status: 'live',
    deltaLabel: 'Macro signal (shared)',
    deltaPositive: false,
    description: '30-year fixed conventional mortgage rate. Weekly release. Used as financing cost floor.',
    financialLink: 'Anchors cost of debt; feeds IRR sensitivity and DSCR computation',
  },
  {
    key: 'inflation',
    label: 'CPI Inflation',
    baselineValue: '3.2% YoY',
    baselineRaw: 3.2,
    homnoxValue: '3.2% YoY',
    homnoxRaw: 3.2,
    unit: '%',
    source: 'FRED · CPIAUCSL',
    sourceUrl: 'fred.stlouisfed.org',
    endpoint: 'GET /series/observations',
    updatedAt: 'Mar 2025',
    status: 'cached',
    deltaLabel: 'Macro signal (shared)',
    deltaPositive: false,
    description: 'Consumer Price Index, all urban consumers. Indexed to March 2025 release.',
    financialLink: 'Applied to rent escalation schedules and real return computation',
  },
  {
    key: 'affordability',
    label: 'Affordability Index',
    baselineValue: '71.4',
    baselineRaw: 71.4,
    homnoxValue: '71.4',
    homnoxRaw: 71.4,
    unit: 'index',
    source: 'PropData · /v1/market',
    sourceUrl: 'propdata.io',
    endpoint: 'GET /v1/market?zip=78701',
    updatedAt: 'Q1 2025',
    status: 'live',
    deltaLabel: 'Market-wide (shared signal)',
    deltaPositive: false,
    description: 'Composite affordability score for commercial tenants in submarket. Scale: 0–100 (100 = fully affordable).',
    financialLink: 'Influences tenant demand model and absorption rate assumptions',
  },
  {
    key: 'climate_risk',
    label: 'Climate Risk Score',
    baselineValue: '62 / 100',
    baselineRaw: 62,
    homnoxValue: '38 / 100',
    homnoxRaw: 38,
    unit: 'score',
    source: 'PropData · /v1/market',
    sourceUrl: 'propdata.io',
    endpoint: 'GET /v1/market?zip=78701',
    updatedAt: 'Q1 2025',
    status: 'live',
    deltaLabel: '−24pts via Homnox resilience stack',
    deltaPositive: true,
    description: 'Composite physical climate risk score (flood, heat, wind, wildfire). Lower = better. Homnox adjusted via structural mitigation and sensor monitoring.',
    financialLink: 'Feeds PD / LGD model and insurance premium curve',
  },
];

export interface RentCompResult {
  estimatedRent: number;
  rentPerSqft: number;
  confidenceScore: number;
  comparables: number;
  radius: string;
}

export const rentCompResult: RentCompResult = {
  estimatedRent: 34.8,
  rentPerSqft: 34.8,
  confidenceScore: 94,
  comparables: 14,
  radius: '0.5 mi',
};

export type RefreshState = 'idle' | 'refreshing' | 'complete';
