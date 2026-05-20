export type PortfolioAsset = {
  id: string;
  name: string;
  type: 'Office' | 'Multifamily' | 'Industrial' | 'Retail' | 'Mixed-Use' | 'Hospitality';
  market: string;
  irr: number;
  expectedLoss: number;
  stabilizationMonths: number;
  riskScore: number;
  baseWeight: number;
};

export const portfolioAssets: PortfolioAsset[] = [
  {
    id: 'asset-01',
    name: '1250 West Loop Tower',
    type: 'Office',
    market: 'Houston, TX',
    irr: 18.4,
    expectedLoss: 3.2,
    stabilizationMonths: 8,
    riskScore: 42,
    baseWeight: 14,
  },
  {
    id: 'asset-02',
    name: 'Riverside Industrial Park',
    type: 'Industrial',
    market: 'Phoenix, AZ',
    irr: 16.1,
    expectedLoss: 2.1,
    stabilizationMonths: 6,
    riskScore: 28,
    baseWeight: 18,
  },
  {
    id: 'asset-03',
    name: 'Bayside Multifamily',
    type: 'Multifamily',
    market: 'Tampa, FL',
    irr: 14.2,
    expectedLoss: 1.8,
    stabilizationMonths: 10,
    riskScore: 24,
    baseWeight: 16,
  },
  {
    id: 'asset-04',
    name: 'Midtown Retail Strip',
    type: 'Retail',
    market: 'Nashville, TN',
    irr: 12.8,
    expectedLoss: 4.1,
    stabilizationMonths: 12,
    riskScore: 55,
    baseWeight: 8,
  },
  {
    id: 'asset-05',
    name: 'North Campus Mixed-Use',
    type: 'Mixed-Use',
    market: 'Austin, TX',
    irr: 19.6,
    expectedLoss: 3.8,
    stabilizationMonths: 9,
    riskScore: 48,
    baseWeight: 12,
  },
  {
    id: 'asset-06',
    name: 'Harborview Hotel',
    type: 'Hospitality',
    market: 'Charleston, SC',
    irr: 21.2,
    expectedLoss: 6.4,
    stabilizationMonths: 14,
    riskScore: 72,
    baseWeight: 6,
  },
  {
    id: 'asset-07',
    name: 'Logistics Center East',
    type: 'Industrial',
    market: 'Atlanta, GA',
    irr: 15.4,
    expectedLoss: 2.4,
    stabilizationMonths: 7,
    riskScore: 30,
    baseWeight: 14,
  },
  {
    id: 'asset-08',
    name: 'Clearwater Multifamily',
    type: 'Multifamily',
    market: 'Raleigh, NC',
    irr: 13.9,
    expectedLoss: 1.6,
    stabilizationMonths: 9,
    riskScore: 22,
    baseWeight: 12,
  },
];
