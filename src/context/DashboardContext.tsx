import { createContext, useContext, useMemo, useState } from 'react';
import { Scenario } from '../data/mockData';

export type PrimaryTab = 'Overview' | 'Portfolio' | 'Capital' | 'Risk' | 'Intelligence';

export type SubTab =
  | 'None'
  | 'Assets'
  | 'PortfolioView'
  | 'Simulation'
  | 'Allocation'
  | 'Velocity'
  | 'Strategy'
  | 'ICMode'
  | 'Distribution'
  | 'StressTesting'
  | 'ResilienceAlpha'
  | 'RegulatoryDefense'
  | 'ExecutionTelemetry'
  | 'EventStream'
  | 'PerformanceAnalytics'
  | 'Models';

export const subTabMap: Record<PrimaryTab, { key: SubTab; label: string }[]> = {
  Overview: [],
  Portfolio: [
    { key: 'Assets', label: 'Assets' },
    { key: 'PortfolioView', label: 'Portfolio View' },
    { key: 'Simulation', label: 'Simulation' },
  ],
  Capital: [
    { key: 'Allocation', label: 'Allocation' },
    { key: 'Velocity', label: 'Velocity' },
    { key: 'Strategy', label: 'Strategy' },
    { key: 'ICMode', label: 'IC Mode' },
  ],
  Risk: [
    { key: 'Distribution', label: 'Distribution' },
    { key: 'StressTesting', label: 'Stress Testing' },
    { key: 'ResilienceAlpha', label: 'Resilience Alpha' },
    { key: 'RegulatoryDefense', label: 'Regulatory Defense' },
  ],
  Intelligence: [
    { key: 'ExecutionTelemetry', label: 'Execution Telemetry' },
    { key: 'EventStream', label: 'Event Stream' },
    { key: 'PerformanceAnalytics', label: 'Performance Analytics' },
    { key: 'Models', label: 'Models' },
  ],
};

const defaultSubMap: Record<PrimaryTab, SubTab> = {
  Overview: 'None',
  Portfolio: 'PortfolioView',
  Capital: 'Allocation',
  Risk: 'Distribution',
  Intelligence: 'ExecutionTelemetry',
};

interface DashboardContextValue {
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
  activePrimary: PrimaryTab;
  activeSub: SubTab;
  setPrimary: (t: PrimaryTab) => void;
  setSub: (s: SubTab) => void;
  icMode: boolean;
  setIcMode: (v: boolean) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [scenario, setScenario] = useState<Scenario>('traditional');
  const [activePrimary, setActivePrimary] = useState<PrimaryTab>('Overview');
  const [activeSub, setActiveSub] = useState<SubTab>('None');
  const [icMode, setIcMode] = useState(false);

  const value = useMemo<DashboardContextValue>(
    () => ({
      scenario,
      setScenario,
      activePrimary,
      activeSub,
      setPrimary: (t) => {
        setActivePrimary(t);
        setActiveSub(defaultSubMap[t]);
      },
      setSub: (s) => setActiveSub(s),
      icMode,
      setIcMode,
    }),
    [scenario, activePrimary, activeSub, icMode]
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
