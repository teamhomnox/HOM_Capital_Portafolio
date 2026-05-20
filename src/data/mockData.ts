export type Scenario = 'traditional' | 'homnox';

export const assetData = {
  name: '1250 West Loop Tower',
  type: 'Office',
  size: 310000,
  acquisitionPrice: 58,
  vacancy: 46,
  yearBuilt: 1987,
  marketRent: 34,
  currentNOI: 2.9,
  capRate: 9.25,
  region: 'Sunbelt',
};

export const summaryCards = [
  { label: 'Brown Asset Exposure', value: 'High', color: 'text-red-500', bg: 'bg-red-50' },
  { label: 'Carbon Exposure', value: '82 tCO₂e/yr', color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Insurance Stress', value: 'Elevated', color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Strategic Fit Score', value: '74 / 100', color: 'text-emerald-600', bg: 'bg-emerald-50' },
];

export const scenarioMetrics: Record<Scenario, {
  irr: number;
  timeToStabilize: number;
  expectedLoss: number;
  noiStabilized: number;
  pd: number;
  lgd: number;
  ead: number;
  ltv: number;
  carbonPenalty: number;
  insuranceCost: number;
  resilienceScore: number;
  telemetryConfidence: number;
  capex: number;
  exitValue: number;
  moic: number;
  stabilizedOccupancy: number;
  valueCreation: number;
}> = {
  traditional: {
    irr: 11.8,
    timeToStabilize: 24,
    expectedLoss: 14.1,
    noiStabilized: 7.2,
    pd: 8.4,
    lgd: 42,
    ead: 58,
    ltv: 72,
    carbonPenalty: 2.1,
    insuranceCost: 1.8,
    resilienceScore: 54,
    telemetryConfidence: 0,
    capex: 18.5,
    exitValue: 88,
    moic: 1.51,
    stabilizedOccupancy: 78,
    valueCreation: 30,
  },
  homnox: {
    irr: 17.1,
    timeToStabilize: 6,
    expectedLoss: 3.9,
    noiStabilized: 8.4,
    pd: 2.3,
    lgd: 18,
    ead: 34,
    ltv: 58,
    carbonPenalty: 0.4,
    insuranceCost: 0.9,
    resilienceScore: 91,
    telemetryConfidence: 97,
    capex: 14.2,
    exitValue: 104,
    moic: 1.79,
    stabilizedOccupancy: 92,
    valueCreation: 46,
  },
};

export const elTrajectoryData = [
  { month: 'M0', traditional: 14.1, homnox: 14.1 },
  { month: 'M3', traditional: 13.8, homnox: 10.2 },
  { month: 'M6', traditional: 13.2, homnox: 6.8 },
  { month: 'M9', traditional: 12.4, homnox: 5.1 },
  { month: 'M12', traditional: 11.9, homnox: 4.3 },
  { month: 'M18', traditional: 10.1, homnox: 3.9 },
  { month: 'M24', traditional: 8.6, homnox: 3.9 },
  { month: 'M30', traditional: 7.2, homnox: 3.9 },
];

export const noiRecoveryData = [
  { month: 'M0', traditional: 2.9, homnox: 2.9 },
  { month: 'M3', traditional: 3.2, homnox: 4.8 },
  { month: 'M6', traditional: 3.6, homnox: 7.1 },
  { month: 'M9', traditional: 4.1, homnox: 7.9 },
  { month: 'M12', traditional: 4.8, homnox: 8.2 },
  { month: 'M18', traditional: 5.9, homnox: 8.4 },
  { month: 'M24', traditional: 7.2, homnox: 8.4 },
];

export const irrSensitivityData = [
  { months: 6, traditional: 10.2, homnox: 17.1 },
  { months: 9, traditional: 10.8, homnox: 16.4 },
  { months: 12, traditional: 11.1, homnox: 15.8 },
  { months: 18, traditional: 11.5, homnox: 14.9 },
  { months: 24, traditional: 11.8, homnox: 14.1 },
  { months: 30, traditional: 11.6, homnox: 13.4 },
  { months: 36, traditional: 11.0, homnox: 12.8 },
];

export const verifiedEvents = [
  {
    id: 1,
    event: 'MeasurementBundleValidated',
    subsystem: 'Sensor Fusion',
    impact: 'Expected Loss ↓ 12%',
    time: '14:32:07',
    severity: 'positive',
  },
  {
    id: 2,
    event: 'StructuralMilestoneCertified',
    subsystem: 'Build Orchestration',
    impact: 'LTV adjusted −4pts',
    time: '14:28:51',
    severity: 'positive',
  },
  {
    id: 3,
    event: 'RiskModelUpdated',
    subsystem: 'Risk Engine',
    impact: 'PD revised to 2.3%',
    time: '14:21:14',
    severity: 'neutral',
  },
  {
    id: 4,
    event: 'PremiumCurveAdjusted',
    subsystem: 'Insurance Module',
    impact: 'Insurance cost ↓ 22bps',
    time: '14:18:43',
    severity: 'positive',
  },
  {
    id: 5,
    event: 'CapitalReserveReleased',
    subsystem: 'Sovereign Capital Engine',
    impact: 'Reserve freed: $2.1M',
    time: '14:09:02',
    severity: 'positive',
  },
  {
    id: 6,
    event: 'ComplianceCheckPassed',
    subsystem: 'Policy Engine',
    impact: 'ESG gate cleared',
    time: '14:01:38',
    severity: 'positive',
  },
];
