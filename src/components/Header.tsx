import { motion } from 'framer-motion';
import { Gavel } from 'lucide-react';
import { PrimaryTab, SubTab, subTabMap, useDashboard } from '../context/DashboardContext';

function ICModeToggle() {
  const { icMode, setIcMode } = useDashboard();
  return (
    <button
      onClick={() => setIcMode(!icMode)}
      aria-pressed={icMode}
      className={`group inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full border transition-colors ${
        icMode
          ? 'bg-gray-950 border-gray-950 text-white'
          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
      }`}
    >
      <Gavel className="w-3 h-3" strokeWidth={2} />
      <span className="text-[10px] font-bold tracking-[0.15em] uppercase">IC Mode</span>
      <span
        className={`w-6 h-3 rounded-full relative transition-colors ${
          icMode ? 'bg-emerald-400' : 'bg-gray-200'
        }`}
      >
        <span
          className={`absolute top-0.5 w-2 h-2 rounded-full bg-white transition-all ${
            icMode ? 'left-3.5' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

const primaryNavItems: { key: PrimaryTab; label: string }[] = [
  { key: 'Overview', label: 'Overview' },
  { key: 'Portfolio', label: 'Portfolio' },
  { key: 'Capital', label: 'Capital' },
  { key: 'Risk', label: 'Risk' },
  { key: 'Intelligence', label: 'Intelligence' },
];

export default function Header() {
  const { activePrimary, activeSub, setPrimary, setSub, setIcMode } = useDashboard();
  const subItems = subTabMap[activePrimary];

  const handleSubClick = (key: SubTab) => {
    if (key === 'ICMode') {
      setIcMode(true);
      return;
    }
    setSub(key);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0 flex-1">
          <div className="flex items-center shrink-0">
            <img
              src="https://auacshfstiixbameivqu.supabase.co/storage/v1/object/public/web.page.imges/HOM_Web_Logo_vertical.png"
              alt="Homnox"
              className="h-8 w-auto object-contain"
            />
          </div>

          <nav className="hidden md:flex items-center gap-1 pl-5 border-l border-gray-100 min-w-0 flex-1">
            {primaryNavItems.map((item) => {
              const isActive = activePrimary === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setPrimary(item.key)}
                  className={`relative px-3 py-1.5 text-[12px] rounded-lg transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'text-gray-950 font-semibold'
                      : 'text-gray-400 hover:text-gray-700 font-medium'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="primary-nav-indicator"
                      className="absolute -bottom-[13px] left-3 right-3 h-0.5 bg-emerald-500 rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-2 text-[11px]">
            <span className="font-semibold text-gray-700">1250 West Loop Tower</span>
            <span className="text-gray-200">/</span>
            <span className="text-gray-400">Office · Sunbelt</span>
          </div>
          <div className="hidden lg:block w-px h-4 bg-gray-100" />
          <ICModeToggle />
          <div className="hidden md:block w-px h-4 bg-gray-100" />
          <div className="flex items-center gap-1.5 bg-gray-950 rounded-full px-3.5 py-1.5">
            <div className="relative">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-40" />
            </div>
            <span className="text-[10px] font-bold text-white tracking-widest uppercase whitespace-nowrap">
              Investor Demo
            </span>
          </div>
        </div>
      </div>

      {subItems.length > 0 && (
        <div className="border-t border-gray-50 bg-white/70 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 h-10 flex items-center">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar min-w-0">
              {subItems.map((s) => {
                const isActive = activeSub === s.key;
                return (
                  <button
                    key={s.key}
                    onClick={() => handleSubClick(s.key)}
                    className={`text-[11px] tracking-tight whitespace-nowrap py-2 transition-colors border-b-2 -mb-px ${
                      isActive
                        ? 'text-gray-900 border-emerald-500 font-semibold'
                        : 'text-gray-400 hover:text-gray-700 border-transparent font-medium'
                    }`}
                    style={{ maxWidth: 180 }}
                  >
                    <span className="truncate block">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </motion.header>
  );
}
