import { useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import Header from './components/Header';
import ArchitectureStrip from './components/ArchitectureStrip';
import AssetIntake from './components/AssetIntake';
import MarketDataLayer from './components/MarketDataLayer';
import ScenarioToggle from './components/ScenarioToggle';
import ExecutiveMetrics from './components/ExecutiveMetrics';
import SystemIntelligence from './components/SystemIntelligence';
import Charts from './components/Charts';
import StressTest from './components/StressTest';
import EventStream from './components/EventStream';
import InvestorCommand from './components/InvestorCommand';
import CapitalStructure from './components/CapitalStructure';
import RefinancingRisk from './components/RefinancingRisk';
import CapitalVelocity from './components/CapitalVelocity';
import PortfolioView from './views/PortfolioView';
import PortfolioSimulationView from './views/PortfolioSimulationView';
import CapitalAllocationView from './views/CapitalAllocationView';
import ICModeOverlay from './components/ICModeOverlay';
import InvestmentCommitteeOverlay from './components/InvestmentCommitteeOverlay';
import AnalyticsView from './views/AnalyticsView';
import RiskView from './views/RiskView';
import ExecutionTelemetryView from './views/ExecutionTelemetryView';
import ResilienceAlphaView from './views/ResilienceAlphaView';
import RegulatoryDefenseView from './views/RegulatoryDefenseView';

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-px flex-1 bg-gray-100" />
      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-[0.2em]">{label}</span>
      <div className="h-px flex-1 bg-gray-100" />
    </div>
  );
}

function FadeSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function OverviewContent() {
  const { scenario } = useDashboard();

  return (
    <>
      <FadeSection delay={0.05}>
        <AssetIntake />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Capital Structure" />
      </FadeSection>

      <FadeSection>
        <CapitalStructure />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Refinancing Risk" />
      </FadeSection>

      <FadeSection>
        <RefinancingRisk />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Market & Risk Data" />
      </FadeSection>

      <FadeSection>
        <MarketDataLayer />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Scenario Analysis" />
      </FadeSection>

      <FadeSection>
        <section className="flex flex-col items-center gap-12">
          <ScenarioToggle />
          <div className="w-full">
            <ExecutiveMetrics scenario={scenario} />
          </div>
        </section>
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Capital Velocity" />
      </FadeSection>

      <FadeSection>
        <CapitalVelocity />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="System Layer" />
      </FadeSection>

      <FadeSection>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <SystemIntelligence scenario={scenario} />
          </div>
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-7">
              <div className="w-px h-6 bg-emerald-500 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Verified Event Stream</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">Real-time evidence layer</p>
              </div>
            </div>
            <EventStream />
          </div>
        </div>
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Performance Analytics" />
      </FadeSection>

      <FadeSection>
        <Charts />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Risk Modelling" />
      </FadeSection>

      <FadeSection>
        <StressTest />
      </FadeSection>

      <FadeSection>
        <SectionDivider label="Capital Summary" />
      </FadeSection>

      <FadeSection>
        <InvestorCommand />
      </FadeSection>
    </>
  );
}

function PortfolioContent() {
  const { activeSub } = useDashboard();
  if (activeSub === 'Assets') return <AssetIntake />;
  if (activeSub === 'Simulation') return <PortfolioSimulationView />;
  return <PortfolioView />;
}

function CapitalContent() {
  const { activeSub } = useDashboard();
  if (activeSub === 'Velocity') return <CapitalVelocity />;
  if (activeSub === 'Strategy') return <CapitalStructure />;
  return <CapitalAllocationView />;
}

function RiskContent() {
  const { activeSub } = useDashboard();
  if (activeSub === 'StressTesting') return <StressTest />;
  if (activeSub === 'ResilienceAlpha') return <ResilienceAlphaView />;
  if (activeSub === 'RegulatoryDefense') return <RegulatoryDefenseView />;
  return <RiskView />;
}

function IntelligenceContent() {
  const { activeSub, scenario } = useDashboard();
  if (activeSub === 'EventStream') {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-7">
          <div className="w-px h-6 bg-emerald-500 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
              Verified Event Stream
            </h2>
            <p className="text-[11px] text-gray-400 mt-0.5">Real-time evidence layer</p>
          </div>
        </div>
        <EventStream />
      </div>
    );
  }
  if (activeSub === 'PerformanceAnalytics') return <AnalyticsView />;
  if (activeSub === 'Models') return <SystemIntelligence scenario={scenario} />;
  return <ExecutionTelemetryView />;
}

function DashboardContent() {
  const { activePrimary, activeSub, icMode } = useDashboard();
  const routeKey = `${activePrimary}:${activeSub}`;

  return (
    <>
      <div
        className={`transition-all duration-300 ${
          icMode ? 'opacity-40 pointer-events-none blur-[1px]' : 'opacity-100'
        }`}
        aria-hidden={icMode}
      >
        <Header />
        <ArchitectureStrip />
        <main className="max-w-7xl mx-auto px-6 lg:px-10 py-12 space-y-14">
          <ICModeOverlay />
        <AnimatePresence mode="wait">
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePrimary === 'Overview' && <OverviewContent />}
            {activePrimary === 'Portfolio' && (
              <FadeSection delay={0.05}>
                <PortfolioContent />
              </FadeSection>
            )}
            {activePrimary === 'Capital' && (
              <FadeSection delay={0.05}>
                <CapitalContent />
              </FadeSection>
            )}
            {activePrimary === 'Risk' && (
              <FadeSection delay={0.05}>
                <RiskContent />
              </FadeSection>
            )}
            {activePrimary === 'Intelligence' && (
              <FadeSection delay={0.05}>
                <IntelligenceContent />
              </FadeSection>
            )}
          </motion.div>
        </AnimatePresence>
        </main>

        <footer style={{ backgroundColor: '#0F744C' }} className="mt-4">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-20">
              <img
                src="https://auacshfstiixbameivqu.supabase.co/storage/v1/object/public/web.page.imges/HOM_Web_Horizontal.png"
                alt="Homnox"
                className="h-8 w-auto object-contain"
              />
              <div className="w-px h-4 bg-white/80" />
              <span className="text-[11px] text-white/80 font-medium">Real Asset Intelligence & Execution Layer</span>
            </div>
            <span className="text-[11px] text-white/80 font-medium">Investor Demo · Confidential · {new Date().getFullYear()}</span>
          </div>
        </footer>
      </div>
      <InvestmentCommitteeOverlay />
    </>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <div className="min-h-screen bg-[#f8f8f7]">
        <DashboardContent />
      </div>
    </DashboardProvider>
  );
}
