import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot,
} from 'recharts';
import { useDashboard } from '../context/DashboardContext';
import { elTrajectoryData, noiRecoveryData, irrSensitivityData, scenarioMetrics } from '../data/mockData';

function ChartCard({ title, subtitle, children, scenario }: { title: string; subtitle: string; children: React.ReactNode; scenario: string }) {
  const isHomnox = scenario === 'homnox';
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-6 overflow-hidden transition-all duration-300"
      style={{ boxShadow: isHomnox ? '0 4px 20px rgba(16,185,129,0.07)' : '0 2px 12px rgba(0,0,0,0.04)' }}
    >
      <div className="mb-5">
        <h3 className="text-[13px] font-semibold text-gray-900 tracking-tight">{title}</h3>
        <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
      </div>
      {children}
      <div className="flex items-center gap-5 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-px" style={{ borderTop: '2px dashed #d1d5db' }} />
          <span className={`text-[10px] transition-colors duration-300 ${!isHomnox ? 'text-gray-700 font-semibold' : 'text-gray-400'}`}>Traditional</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-0.5 bg-emerald-500 rounded" />
          <span className={`text-[10px] transition-colors duration-300 ${isHomnox ? 'text-emerald-600 font-semibold' : 'text-gray-400'}`}>Homnox</span>
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ color: string; name: string; value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-xl px-4 py-3 text-xs">
        <p className="text-gray-400 text-[10px] uppercase tracking-wider mb-2 font-semibold">{label}</p>
        {payload.map((p) => (
          <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="text-gray-500 text-[11px]">{p.name}</span>
            <span className="font-bold text-gray-900 text-[11px] ml-1 tabular-nums">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const axisStyle = { fontSize: 10, fill: '#d1d5db' };

export default function Charts() {
  const { scenario } = useDashboard();
  const isHomnox = scenario === 'homnox';
  const m = scenarioMetrics[scenario];

  const traditionStroke = isHomnox ? '#e5e7eb' : '#9ca3af';
  const homnoxStroke = '#10b981';
  const activeStroke = isHomnox ? homnoxStroke : traditionStroke;

  const homnoxIRRPoint = irrSensitivityData.find(d => d.months === m.timeToStabilize)
    ?? { months: m.timeToStabilize, homnox: m.irr };

  return (
    <section>
      <div className="flex items-center gap-3 mb-7">
        <div className="w-px h-6 bg-emerald-500 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900 tracking-tight">Performance Analytics</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">Trajectory comparison · Traditional vs Homnox</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ChartCard title="Expected Loss Trajectory" subtitle={`$M over hold period · Active: ${scenario === 'homnox' ? 'Homnox' : 'Traditional'}`} scenario={scenario}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={elTrajectoryData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="traditional"
                name="Traditional"
                stroke={isHomnox ? '#e5e7eb' : '#6b7280'}
                strokeWidth={isHomnox ? 1 : 2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="homnox"
                name="Homnox"
                stroke={homnoxStroke}
                strokeWidth={isHomnox ? 2.5 : 1.5}
                dot={false}
                activeDot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="NOI Recovery Curve" subtitle={`$M annualized · Active: ${scenario === 'homnox' ? 'Homnox' : 'Traditional'}`} scenario={scenario}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={noiRecoveryData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="traditional"
                name="Traditional"
                stroke={isHomnox ? '#e5e7eb' : '#6b7280'}
                strokeWidth={isHomnox ? 1 : 2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="homnox"
                name="Homnox"
                stroke={homnoxStroke}
                strokeWidth={isHomnox ? 2.5 : 1.5}
                dot={false}
                activeDot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="IRR Sensitivity to Time" subtitle={`% vs. stabilization months · Scenario: ${scenario === 'homnox' ? 'Homnox' : 'Traditional'}`} scenario={scenario}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={irrSensitivityData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#f3f4f6" />
              <XAxis dataKey="months" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="traditional"
                name="Traditional"
                stroke={isHomnox ? '#e5e7eb' : '#6b7280'}
                strokeWidth={isHomnox ? 1 : 2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="homnox"
                name="Homnox"
                stroke={homnoxStroke}
                strokeWidth={isHomnox ? 2.5 : 1.5}
                dot={false}
                activeDot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
              />
              <ReferenceDot
                x={homnoxIRRPoint.months}
                y={homnoxIRRPoint.homnox}
                r={5}
                fill={activeStroke}
                stroke="white"
                strokeWidth={2}
                label={{ value: `${homnoxIRRPoint.homnox}%`, position: 'top', fontSize: 10, fill: activeStroke }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}
