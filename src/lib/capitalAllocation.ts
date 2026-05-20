import {
  capitalAssetUniverse,
  CapitalAsset,
  Region,
  CapAssetType,
  LiquidityTier,
} from '../data/capitalUniverse';

export type RiskTolerance = 'Low' | 'Balanced' | 'Aggressive';

export type CapitalInputs = {
  totalCapital: number;
  targetIRR: number;
  riskTolerance: RiskTolerance;
  holdPeriodYears: number;
  geographies: Region[];
  assetTypes: CapAssetType[];
  maxExposurePct: number;
  liquidity: LiquidityTier;
};

export type AllocationRow = {
  asset: CapitalAsset;
  capital: number;
  weightPct: number;
  expectedIrr: number;
  baseIrr: number;
  expectedLoss: number;
  baseExpectedLoss: number;
  stabilizationMonths: number;
  baseStabilizationMonths: number;
  riskScore: number;
  baseRiskScore: number;
  irrUpliftBps: number;
  riskReductionPct: number;
};

export type AllocationSummary = {
  totalDeployed: number;
  blendedIrr: number;
  baseBlendedIrr: number;
  totalExpectedLoss: number;
  baseTotalExpectedLoss: number;
  avgStabilizationMonths: number;
  baseAvgStabilizationMonths: number;
  capitalCycles: number;
  baseCapitalCycles: number;
  irrUpliftPct: number;
  lossReductionPct: number;
  stabilizationSavedMonths: number;
  additionalCycles: number;
  highRiskPctBase: number;
  highRiskPctHomnox: number;
  stabilizedPctBase: number;
  stabilizedPctHomnox: number;
  valueFromIrrUplift: number;
  downsideRemoved: number;
  baseExitValue: number;
  homnoxExitValue: number;
  additionalExitValue: number;
  valueFromSpeed: number;
  interestSaved: number;
  weightedDebtRatio: number;
};

const riskToleranceRiskCap: Record<RiskTolerance, number> = {
  Low: 35,
  Balanced: 50,
  Aggressive: 70,
};

const liquidityRank: Record<LiquidityTier, number> = {
  Core: 1,
  'Core+': 2,
  'Value-add': 3,
  Opportunistic: 4,
};

export function filterUniverse(inputs: CapitalInputs): CapitalAsset[] {
  const riskCap = riskToleranceRiskCap[inputs.riskTolerance];
  const maxLiquidity = liquidityRank[inputs.liquidity];
  return capitalAssetUniverse.filter((a) => {
    if (!inputs.geographies.includes(a.region)) return false;
    if (!inputs.assetTypes.includes(a.type)) return false;
    if (a.riskScore > riskCap + 8) return false;
    if (liquidityRank[a.liquidity] > maxLiquidity + 1) return false;
    return true;
  });
}

function scoreAsset(asset: CapitalAsset, inputs: CapitalInputs): number {
  const irrFit = 1 / (1 + Math.abs(asset.baseIrr - inputs.targetIRR) / 4);
  const riskPenalty = 1 / (1 + asset.riskScore / 45);
  const lossPenalty = 1 / (1 + asset.baseExpectedLoss / 2.5);
  return irrFit * 0.45 + riskPenalty * 0.3 + lossPenalty * 0.25;
}

export function buildAllocations(inputs: CapitalInputs): AllocationRow[] {
  const pool = filterUniverse(inputs);
  if (!pool.length) return [];

  const scored = pool
    .map((asset) => ({ asset, score: scoreAsset(asset, inputs) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(Math.max(5, Math.round(pool.length * 0.8)), 8));

  const totalScore = scored.reduce((acc, s) => acc + s.score, 0);
  const maxCap = inputs.totalCapital * (inputs.maxExposurePct / 100);

  const rawWeights = scored.map((s) => ({
    ...s,
    weight: s.score / totalScore,
  }));

  let allocs = rawWeights.map((w) => {
    const dollar = Math.min(inputs.totalCapital * w.weight, maxCap);
    return { asset: w.asset, capital: dollar };
  });
  const allocated = allocs.reduce((a, r) => a + r.capital, 0);
  const residual = inputs.totalCapital - allocated;
  if (residual > 0 && allocs.length) {
    const addable = allocs.filter((r) => r.capital < maxCap - 1);
    const bump = residual / Math.max(addable.length, 1);
    allocs = allocs.map((r) =>
      r.capital < maxCap - 1 ? { ...r, capital: Math.min(r.capital + bump, maxCap) } : r
    );
  }

  return allocs.map(({ asset, capital }) => {
    const irrLiftBps = homnoxIrrLiftBps(asset, inputs);
    const expectedIrr = asset.baseIrr + irrLiftBps / 100;
    const lossReduction = homnoxLossReduction(asset, inputs);
    const expectedLoss = Math.max(0, asset.baseExpectedLoss * (1 - lossReduction));
    const stabCompression = homnoxStabilizationCompressionMonths(asset, inputs);
    const stabMonths = Math.max(3, asset.baseStabilizationMonths - stabCompression);
    const riskCompression = homnoxRiskCompression(asset, inputs);
    const riskScore = Math.max(10, Math.round(asset.riskScore * (1 - riskCompression)));
    return {
      asset,
      capital,
      weightPct: (capital / inputs.totalCapital) * 100,
      expectedIrr,
      baseIrr: asset.baseIrr,
      expectedLoss,
      baseExpectedLoss: asset.baseExpectedLoss,
      stabilizationMonths: stabMonths,
      baseStabilizationMonths: asset.baseStabilizationMonths,
      riskScore,
      baseRiskScore: asset.riskScore,
      irrUpliftBps: irrLiftBps,
      riskReductionPct: riskCompression * 100,
    };
  });
}

function homnoxIrrLiftBps(asset: CapitalAsset, inputs: CapitalInputs): number {
  const baseLift = 180;
  const riskFactor = 1 + (asset.riskScore - 30) / 120;
  const toleranceFactor =
    inputs.riskTolerance === 'Aggressive' ? 1.15 : inputs.riskTolerance === 'Low' ? 0.9 : 1;
  return Math.round(baseLift * riskFactor * toleranceFactor);
}

function homnoxLossReduction(asset: CapitalAsset, inputs: CapitalInputs): number {
  const base = 0.35;
  const tolerance = inputs.riskTolerance === 'Low' ? 0.08 : 0;
  return Math.min(0.55, base + (asset.riskScore > 40 ? 0.08 : 0) + tolerance);
}

function homnoxStabilizationCompressionMonths(asset: CapitalAsset, _inputs: CapitalInputs): number {
  return Math.min(4, Math.max(1, Math.round(asset.baseStabilizationMonths * 0.28)));
}

function homnoxRiskCompression(_asset: CapitalAsset, inputs: CapitalInputs): number {
  if (inputs.riskTolerance === 'Low') return 0.34;
  if (inputs.riskTolerance === 'Balanced') return 0.28;
  return 0.22;
}

export function buildSummary(inputs: CapitalInputs, rows: AllocationRow[]): AllocationSummary {
  const totalDeployed = rows.reduce((a, r) => a + r.capital, 0);
  const weight = (v: number, w: number) => v * (w / Math.max(totalDeployed, 1));

  const blendedIrr = rows.reduce((a, r) => a + weight(r.expectedIrr, r.capital), 0);
  const baseBlendedIrr = rows.reduce((a, r) => a + weight(r.baseIrr, r.capital), 0);

  const totalExpectedLoss = rows.reduce((a, r) => a + (r.expectedLoss / 100) * r.capital, 0);
  const baseTotalExpectedLoss = rows.reduce(
    (a, r) => a + (r.baseExpectedLoss / 100) * r.capital,
    0
  );

  const avgStab = rows.reduce((a, r) => a + weight(r.stabilizationMonths, r.capital), 0);
  const baseAvgStab = rows.reduce((a, r) => a + weight(r.baseStabilizationMonths, r.capital), 0);

  const horizonMonths = inputs.holdPeriodYears * 12;
  const baseCycleMonths = baseAvgStab + 16;
  const homnoxCycleMonths = avgStab + 10;
  const baseCapitalCycles = horizonMonths / baseCycleMonths;
  const capitalCycles = horizonMonths / homnoxCycleMonths;

  const highRiskPctBase =
    (rows.filter((r) => r.baseRiskScore >= 45).reduce((a, r) => a + r.capital, 0) /
      Math.max(totalDeployed, 1)) *
    100;
  const highRiskPctHomnox =
    (rows.filter((r) => r.riskScore >= 45).reduce((a, r) => a + r.capital, 0) /
      Math.max(totalDeployed, 1)) *
    100;
  const stabilizedPctBase =
    (rows.filter((r) => r.baseStabilizationMonths <= 9).reduce((a, r) => a + r.capital, 0) /
      Math.max(totalDeployed, 1)) *
    100;
  const stabilizedPctHomnox =
    (rows.filter((r) => r.stabilizationMonths <= 7).reduce((a, r) => a + r.capital, 0) /
      Math.max(totalDeployed, 1)) *
    100;

  const irrUpliftPct = blendedIrr - baseBlendedIrr;
  const additionalCycles = capitalCycles - baseCapitalCycles;
  const years = inputs.holdPeriodYears;

  const baseExitValue = totalDeployed * Math.pow(1 + baseBlendedIrr / 100, years);
  const homnoxExitValue = totalDeployed * Math.pow(1 + blendedIrr / 100, years);
  const additionalExitValue = homnoxExitValue - baseExitValue;
  const valueFromIrrUplift = additionalExitValue;
  const downsideRemoved = Math.max(0, baseTotalExpectedLoss - totalExpectedLoss);
  const valueFromSpeed = totalDeployed * additionalCycles * 0.06;
  const weightedDebtRatio =
    rows.reduce((a, r) => a + (r.asset.debtRatio / 100) * r.capital, 0) /
    Math.max(totalDeployed, 1);
  const interestSaved = totalDeployed * weightedDebtRatio * 0.0045 * years;

  return {
    totalDeployed,
    blendedIrr,
    baseBlendedIrr,
    totalExpectedLoss,
    baseTotalExpectedLoss,
    avgStabilizationMonths: avgStab,
    baseAvgStabilizationMonths: baseAvgStab,
    capitalCycles,
    baseCapitalCycles,
    irrUpliftPct,
    lossReductionPct:
      ((baseTotalExpectedLoss - totalExpectedLoss) / Math.max(baseTotalExpectedLoss, 1)) * 100,
    stabilizationSavedMonths: baseAvgStab - avgStab,
    additionalCycles,
    highRiskPctBase,
    highRiskPctHomnox,
    stabilizedPctBase,
    stabilizedPctHomnox,
    valueFromIrrUplift,
    downsideRemoved,
    baseExitValue,
    homnoxExitValue,
    additionalExitValue,
    valueFromSpeed,
    interestSaved,
    weightedDebtRatio: weightedDebtRatio * 100,
  };
}

export function formatMoney(value: number): string {
  if (Math.abs(value) >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}
