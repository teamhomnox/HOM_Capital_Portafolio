import { Table2, TrendingUp, TrendingDown } from 'lucide-react';
import { AllocationRow, formatMoney } from '../../lib/capitalAllocation';

type Props = { rows: AllocationRow[] };

function riskPillClass(score: number): string {
  if (score <= 30) return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  if (score <= 45) return 'bg-amber-50 text-amber-700 border-amber-100';
  return 'bg-rose-50 text-rose-700 border-rose-100';
}

export default function AllocationTable({ rows }: Props) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Table2 className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
          <p className="text-[11px] font-semibold text-gray-700">Capital Deployment</p>
        </div>
        <span className="text-[10px] text-gray-400 uppercase tracking-[0.12em]">
          {rows.length} assets · optimized
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="text-left bg-gray-50/60">
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">Asset</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">Location</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em]">Type</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Capital</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">%</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Exp. IRR</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Exp. Loss</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Stab.</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Risk</th>
              <th className="px-4 py-2.5 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.1em] text-right">Homnox Impact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map((r) => (
              <tr key={r.asset.id} className="hover:bg-gray-50/40 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900">{r.asset.name}</td>
                <td className="px-4 py-3 text-gray-600">{r.asset.location}</td>
                <td className="px-4 py-3 text-gray-600">{r.asset.type}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-gray-900">
                  {formatMoney(r.capital)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-gray-600">
                  {r.weightPct.toFixed(1)}%
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <TrendingUp className="w-3 h-3" strokeWidth={2.5} />
                    {r.expectedIrr.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className="inline-flex items-center gap-1 text-gray-700">
                    <TrendingDown className="w-3 h-3 text-rose-500" strokeWidth={2.5} />
                    {r.expectedLoss.toFixed(2)}%
                  </span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-gray-600">
                  {r.stabilizationMonths} mo
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${riskPillClass(
                      r.riskScore
                    )}`}
                  >
                    {r.riskScore}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex flex-col items-end">
                    <span className="text-[10px] font-semibold text-emerald-700 tabular-nums">
                      +{r.irrUpliftBps}bps IRR
                    </span>
                    <span className="text-[10px] text-gray-400 tabular-nums">
                      −{r.riskReductionPct.toFixed(0)}% risk
                    </span>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-[12px] text-gray-400">
                  No assets match current filters. Relax risk tolerance, geography, or asset type.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
