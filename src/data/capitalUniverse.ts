export type Region = 'US' | 'UAE' | 'Europe' | 'Global';
export type CapAssetType = 'Office' | 'Residential' | 'Mixed-Use' | 'Industrial';
export type LiquidityTier = 'Core' | 'Core+' | 'Value-add' | 'Opportunistic';

export type CapitalAsset = {
  id: string;
  name: string;
  location: string;
  region: Region;
  type: CapAssetType;
  baseIrr: number;
  baseExpectedLoss: number;
  baseStabilizationMonths: number;
  riskScore: number;
  liquidity: LiquidityTier;
  debtRatio: number;
};

export const capitalAssetUniverse: CapitalAsset[] = [
  {
    id: 'cap-01',
    name: '1250 West Loop Tower',
    location: 'Houston, TX',
    region: 'US',
    type: 'Office',
    baseIrr: 18.4,
    baseExpectedLoss: 3.2,
    baseStabilizationMonths: 8,
    riskScore: 42,
    liquidity: 'Core+',
    debtRatio: 58,
  },
  {
    id: 'cap-02',
    name: 'Bayside Residences',
    location: 'Tampa, FL',
    region: 'US',
    type: 'Residential',
    baseIrr: 14.2,
    baseExpectedLoss: 1.8,
    baseStabilizationMonths: 10,
    riskScore: 24,
    liquidity: 'Core',
    debtRatio: 55,
  },
  {
    id: 'cap-03',
    name: 'Riverside Logistics Park',
    location: 'Phoenix, AZ',
    region: 'US',
    type: 'Industrial',
    baseIrr: 16.1,
    baseExpectedLoss: 2.1,
    baseStabilizationMonths: 6,
    riskScore: 28,
    liquidity: 'Core+',
    debtRatio: 50,
  },
  {
    id: 'cap-04',
    name: 'Marina Quarter Mixed-Use',
    location: 'Dubai, UAE',
    region: 'UAE',
    type: 'Mixed-Use',
    baseIrr: 19.6,
    baseExpectedLoss: 2.4,
    baseStabilizationMonths: 11,
    riskScore: 35,
    liquidity: 'Value-add',
    debtRatio: 45,
  },
  {
    id: 'cap-05',
    name: 'Saadiyat Residential Phase II',
    location: 'Abu Dhabi, UAE',
    region: 'UAE',
    type: 'Residential',
    baseIrr: 17.2,
    baseExpectedLoss: 2.0,
    baseStabilizationMonths: 9,
    riskScore: 30,
    liquidity: 'Core+',
    debtRatio: 48,
  },
  {
    id: 'cap-06',
    name: 'Canary Wharf North Office',
    location: 'London, UK',
    region: 'Europe',
    type: 'Office',
    baseIrr: 12.8,
    baseExpectedLoss: 3.6,
    baseStabilizationMonths: 14,
    riskScore: 48,
    liquidity: 'Core',
    debtRatio: 60,
  },
  {
    id: 'cap-07',
    name: 'Frankfurt Logistics Hub',
    location: 'Frankfurt, DE',
    region: 'Europe',
    type: 'Industrial',
    baseIrr: 13.9,
    baseExpectedLoss: 1.6,
    baseStabilizationMonths: 7,
    riskScore: 22,
    liquidity: 'Core',
    debtRatio: 52,
  },
  {
    id: 'cap-08',
    name: 'Lisbon Mixed-Use Block',
    location: 'Lisbon, PT',
    region: 'Europe',
    type: 'Mixed-Use',
    baseIrr: 15.4,
    baseExpectedLoss: 2.8,
    baseStabilizationMonths: 12,
    riskScore: 38,
    liquidity: 'Value-add',
    debtRatio: 55,
  },
  {
    id: 'cap-09',
    name: 'North Campus Sunbelt',
    location: 'Austin, TX',
    region: 'US',
    type: 'Mixed-Use',
    baseIrr: 16.8,
    baseExpectedLoss: 2.6,
    baseStabilizationMonths: 9,
    riskScore: 32,
    liquidity: 'Core+',
    debtRatio: 53,
  },
  {
    id: 'cap-10',
    name: 'Global Select Fund Sleeve',
    location: 'Multi-Region',
    region: 'Global',
    type: 'Industrial',
    baseIrr: 14.6,
    baseExpectedLoss: 1.9,
    baseStabilizationMonths: 8,
    riskScore: 26,
    liquidity: 'Core+',
    debtRatio: 50,
  },
];
