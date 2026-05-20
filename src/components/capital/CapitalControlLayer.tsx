import { Cpu } from 'lucide-react';

const items = [
  'Dynamic capital allocation across assets',
  'Risk thresholds automatically enforced',
  'Capital redeployed based on verified milestones',
  'Continuous IRR optimization during hold period',
];

export default function CapitalControlLayer() {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-5"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.03)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Cpu className="w-3.5 h-3.5 text-gray-400" strokeWidth={2} />
        <p className="text-[11px] font-semibold text-gray-700">Capital Control Layer</p>
        <span className="ml-auto text-[10px] text-gray-400 uppercase tracking-[0.12em]">
          Automated oversight
        </span>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-1.5 w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-[12px] text-gray-700 leading-[1.5]">{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
