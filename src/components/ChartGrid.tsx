import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Grid,
  Square,
  Layout,
  Rows,
  Search,
  RefreshCw,
  Maximize2,
  Minimize2,
  Sidebar as SidebarIcon,
  X,
  Clock,
  MousePointer2,
  Link2,
  Link2Off,
  List,
  Star,
  ClipboardList
} from 'lucide-react';
import TradingViewWidget from './TradingViewWidget';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ChecklistModal, ChecklistItem, DEFAULT_CHECKLIST } from './ChecklistModal';

interface ChartGridProps {
  isDarkMode: boolean;
  isFocusMode?: boolean;
  onToggleFocus?: () => void;
}

const WATCHLISTS = {
  'Forex': [
    'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'CADJPY', 'AUDJPY', 'CHFJPY',
    'EURAUD', 'GBPAUD', 'EURCAD', 'GBPCAD', 'AUDNZD', 'NZDJPY'
  ],
  'Crypto': [
    'BTCUSD', 'ETHUSD', 'SOLUSD', 'XRPUSD', 'BNBUSD', 'ADAUSD', 'DOGEUSD',
    'AVAXUSD', 'DOTUSD', 'MATICUSD', 'LINKUSD', 'LTCUSD', 'SHIBUSD', 'UNIUSD'
  ],
  'Indices': [
    'SPX500', 'NAS100', 'US30', 'US2000', 'GER40', 'UK100', 'FRA40',
    'EU50', 'JP225', 'HK50', 'AU200', 'CN50'
  ],
  'Commodities': [
    'XAUUSD', 'XAGUSD', 'XPTUSD', 'XPDUSD',
    'WTI', 'BRENT', 'NGAS', 'COPPER', 'CORN', 'WHEAT'
  ]
};

const ASSET_PRESETS = {
  'Forex': ['FX:EURUSD', 'FX:GBPUSD', 'FX:USDJPY', 'FX:AUDUSD'],
  'Crypto': ['BITSTAMP:BTCUSD', 'BITSTAMP:ETHUSD', 'COINBASE:SOLUSD', 'BITSTAMP:XRPUSD'],
  'Indices': ['SP:SPX', 'TVC:NDX', 'TVC:DJI', 'TVC:DE40'],
};

const ChartGrid: React.FC<ChartGridProps> = ({ isDarkMode, isFocusMode = false, onToggleFocus }) => {
  // Layout & Config Persistence
  const [layout, setLayout] = useLocalStorage<'single' | 'split-v' | 'split-h' | 'quad' | 'focus-main'>('jfx_chart_layout', 'split-v');
  const [charts, setCharts] = useLocalStorage('jfx_chart_config', [
    { id: 1, symbol: "FX:EURUSD", interval: "15" },
    { id: 2, symbol: "FX:EURUSD", interval: "60" },
    { id: 3, symbol: "OANDA:XAUUSD", interval: "240" },
    { id: 4, symbol: "BITSTAMP:BTCUSD", interval: "D" },
  ]);

  // Feature State
  const [activeChartId, setActiveChartId] = useState(1);
  const [isSynced, setIsSynced] = useLocalStorage('jfx_chart_sync', true);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [symbolInput, setSymbolInput] = useState('FX:EURUSD');
  const [watchlistCategory, setWatchlistCategory] = useState<keyof typeof WATCHLISTS>('Forex');
  const [showChecklist, setShowChecklist] = useState(false);

  // Persistent Checklist & Starred Symbols
  const [checklistItems, setChecklistItems] = useLocalStorage<ChecklistItem[]>('jfx_preflight_checklist', DEFAULT_CHECKLIST);
  const [starredSymbols, setStarredSymbols] = useLocalStorage<string[]>('jfx_starred_symbols', []);

  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
    return () => clearTimeout(timer);
  }, [layout, isWatchlistOpen, isFocusMode]);

  const handleChartClick = (id: number) => {
    setActiveChartId(id);
    const chart = charts.find(c => c.id === id);
    if (chart) setSymbolInput(chart.symbol);
  };

  const handleSymbolChange = (newSymbol: string) => {
    const formatted = newSymbol.toUpperCase();
    setSymbolInput(formatted);
    if (isSynced) {
      setCharts(prev => prev.map(chart => ({ ...chart, symbol: formatted })));
    } else {
      setCharts(prev => prev.map(chart =>
        chart.id === activeChartId ? { ...chart, symbol: formatted } : chart
      ));
    }
  };

  const toggleStar = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setStarredSymbols(prev =>
      prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };
  
  const applyTimeframePreset = (type: 'Scalp' | 'Swing' | 'Intraday') => {
    let intervals = ['15', '60', '240', 'D'];
    if (type === 'Scalp') intervals = ['1', '5', '15', '60'];
    if (type === 'Swing') intervals = ['60', '240', 'D', 'W'];
    if (type === 'Intraday') intervals = ['5', '15', '60', '240'];
    setCharts(prev => prev.map((chart, idx) => ({ ...chart, interval: intervals[idx] || intervals[0] })));
  };

  const applyAssetGroup = (type: 'Forex' | 'Crypto' | 'Indices') => {
    const symbols = ASSET_PRESETS[type];
    setCharts(prev => prev.map((chart, idx) => ({ ...chart, symbol: symbols[idx] || symbols[0] })));
    setSymbolInput(symbols[0]);
  };
  
  const isVisible = (id: number) => {
    if (layout === 'single') return id === 1;
    if (layout === 'split-v' || layout === 'split-h') return id <= 2;
    return true;
  };

  const getGridClass = () => {
    switch(layout) {
      case 'single': return 'grid-cols-1 grid-rows-1';
      case 'split-v': return 'grid-cols-2 grid-rows-1';
      case 'split-h': return 'grid-cols-1 grid-rows-2';
      case 'quad': return 'grid-cols-2 grid-rows-2';
      case 'focus-main': return 'grid-cols-[3fr_1fr] grid-rows-3';
      default: return 'grid-cols-2';
    }
  };

  const getItemStyle = (id: number) => {
    if (layout !== 'focus-main') return {};
    if (id === 1) return { gridRow: '1 / span 3', gridColumn: '1 / span 1' };
    return { gridColumn: '2 / span 1' };
  };

  const sortedWatchlist = useMemo(() => {
    const list = WATCHLISTS[watchlistCategory];
    return [...list].sort((a, b) => {
        const isAStarred = starredSymbols.includes(a);
        const isBStarred = starredSymbols.includes(b);
        if (isAStarred && !isBStarred) return -1;
        if (!isAStarred && isBStarred) return 1;
        return 0;
    });
  }, [watchlistCategory, starredSymbols]);

  return (
    <div className={`w-full h-full flex flex-col relative ${isDarkMode ? 'bg-[#09090b] text-zinc-200' : 'bg-slate-100 text-slate-900'}`}>
      <div className="flex flex-1 min-h-0 relative">
        <div className="flex-1 flex flex-col min-w-0">
          {/* Toolbar */}
          <div className={`h-14 shrink-0 flex items-center px-4 justify-between border-b ${isDarkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-3">
                <div className={`flex items-center px-3 py-1.5 rounded-lg border transition-all focus-within:ring-2 focus-within:ring-indigo-500/20 ${isDarkMode ? 'bg-[#09090b] border-[#27272a]' : 'bg-slate-50 border-slate-200'}`}>
                    <Search size={14} className="opacity-50 mr-2" />
                    <input
                        value={symbolInput}
                        onChange={(e) => setSymbolInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => e.key === 'Enter' && handleSymbolChange(symbolInput)}
                        placeholder="Symbol"
                        className="bg-transparent outline-none text-sm font-bold w-24 sm:w-32 placeholder:font-normal"
                    />
                </div>
                <button onClick={() => handleSymbolChange(symbolInput)} className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
                    <RefreshCw size={12} /> Load
                </button>
                <div className={`w-px h-6 mx-1 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`} />
                <button
                    onClick={() => setIsSynced(!isSynced)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${isSynced ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' : isDarkMode ? 'text-zinc-500 border-transparent hover:bg-zinc-800' : 'text-slate-500 border-transparent hover:bg-slate-100'}`}
                    title={isSynced ? "Sync Enabled" : "Sync Disabled"}
                >
                    {isSynced ? <Link2 size={14} /> : <Link2Off size={14} />}
                    <span className="hidden xl:inline">{isSynced ? 'Synced' : 'Independent'}</span>
                </button>
                <div className="hidden lg:flex items-center gap-1 ml-2">
                  {(['Forex', 'Crypto', 'Indices'] as const).map(type => (
                    <button key={type} onClick={() => applyAssetGroup(type)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all hover:bg-indigo-500 hover:text-white ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>{type}</button>
                  ))}
                </div>
            </div>

            <div className="flex items-center gap-2">
                <div className="hidden xl:flex items-center gap-1 mr-4">
                    <Clock size={14} className="opacity-30 mr-1" />
                    <button onClick={() => applyTimeframePreset('Scalp')} className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-500' : 'hover:bg-slate-100 text-slate-500'}`}>Scalp</button>
                    <button onClick={() => applyTimeframePreset('Intraday')} className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-500' : 'hover:bg-slate-100 text-slate-500'}`}>Day</button>
                    <button onClick={() => applyTimeframePreset('Swing')} className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-500' : 'hover:bg-slate-100 text-slate-500'}`}>Swing</button>
                </div>
                <div className={`flex items-center p-1 rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-[#27272a]' : 'bg-slate-50 border-slate-200'}`}>
                    <button onClick={() => setLayout('single')} className={`p-1.5 rounded ${layout === 'single' ? 'bg-indigo-500 text-white shadow' : 'text-zinc-500'}`}><Square size={16}/></button>
                    <button onClick={() => setLayout('split-v')} className={`p-1.5 rounded ${layout === 'split-v' ? 'bg-indigo-500 text-white shadow' : 'text-zinc-500'}`}><Layout size={16} className="rotate-90"/></button>
                    <button onClick={() => setLayout('split-h')} className={`p-1.5 rounded ${layout === 'split-h' ? 'bg-indigo-500 text-white shadow' : 'text-zinc-500'}`}><Rows size={16}/></button>
                    <button onClick={() => setLayout('quad')} className={`p-1.5 rounded ${layout === 'quad' ? 'bg-indigo-500 text-white shadow' : 'text-zinc-500'}`}><Grid size={16}/></button>
                    <button onClick={() => setLayout('focus-main')} className={`p-1.5 rounded ${layout === 'focus-main' ? 'bg-indigo-500 text-white shadow' : 'text-zinc-500'}`} title="Focus Main"><SidebarIcon size={16} className="rotate-180"/></button>
                </div>
                <div className={`w-px h-6 mx-1 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-200'}`} />
                <button onClick={() => setShowChecklist(true)} className={`p-2 rounded-lg transition-colors ${showChecklist ? 'bg-indigo-500 text-white' : isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`} title="Pre-Flight Checklist"><ClipboardList size={20} /></button>
                <button onClick={() => setIsWatchlistOpen(!isWatchlistOpen)} className={`p-2 rounded-lg transition-colors ${isWatchlistOpen ? 'bg-indigo-500 text-white' : isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`} title="Toggle Watchlist"><List size={20} /></button>
                <button onClick={onToggleFocus} className={`p-2 rounded-lg transition-colors ${isFocusMode ? 'bg-amber-500 text-white' : isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`} title="Toggle Focus Mode">{isFocusMode ? <Minimize2 size={20} /> : <Maximize2 size={20} />}</button>
            </div>
          </div>
          {/* Grid */}
          <div className={`flex-1 min-h-0 grid gap-1 p-1 ${getGridClass()}`}>
            {charts.map((chart) => {
              const visible = isVisible(chart.id);
              const isActive = activeChartId === chart.id;
              return (
                <div
                  key={chart.id}
                  onClick={() => handleChartClick(chart.id)}
                  className={`w-full h-full relative rounded-lg border overflow-hidden flex flex-col group transition-all duration-200
                    ${isDarkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-slate-200'}
                    ${isActive && !isSynced ? 'ring-2 ring-indigo-500 z-10' : ''}
                    ${!visible ? 'hidden' : 'flex'}`}
                  style={getItemStyle(chart.id)}
                >
                  <div className="absolute top-0 left-0 z-10 flex">
                    <div className="px-3 py-1.5 bg-black/60 text-[10px] font-bold text-white backdrop-blur-md rounded-br-lg pointer-events-none flex items-center gap-2">
                        <span className={isActive && !isSynced ? 'text-indigo-400' : 'opacity-60'}>#{chart.id}</span>
                        <span>{chart.symbol}</span>
                        <span className="opacity-50">|</span>
                        <span>{chart.interval === 'D' ? 'Daily' : `${chart.interval}m`}</span>
                    </div>
                    {!isSynced && isActive && (
                        <div className="px-2 py-1.5 bg-indigo-600 text-[10px] font-bold text-white flex items-center gap-1"><MousePointer2 size={10} /> Active</div>
                    )}
                  </div>
                  <TradingViewWidget
                    theme={isDarkMode ? 'dark' : 'light'}
                    symbol={chart.symbol}
                    interval={chart.interval}
                  />
                </div>
              );
            })}
          </div>
        </div>
        {/* Sidebar */}
        <div className={`border-l transition-all duration-300 overflow-hidden flex flex-col ${isWatchlistOpen ? 'w-64' : 'w-0'} ${isDarkMode ? 'bg-[#121215] border-[#27272a]' : 'bg-white border-slate-200'}`}>
            <div className="p-4 border-b shrink-0 flex items-center justify-between">
                <span className="font-bold text-sm">Watchlist</span>
                <button onClick={() => setIsWatchlistOpen(false)}><X size={16} className="opacity-50 hover:opacity-100"/></button>
            </div>
            <div className="flex p-2 gap-1 overflow-x-auto no-scrollbar border-b shrink-0">
                {(Object.keys(WATCHLISTS) as Array<keyof typeof WATCHLISTS>).map(cat => (
                    <button key={cat} onClick={() => setWatchlistCategory(cat)} className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors whitespace-nowrap ${watchlistCategory === cat ? 'bg-indigo-500 text-white' : isDarkMode ? 'hover:bg-zinc-800 text-zinc-500' : 'hover:bg-slate-100 text-slate-500'}`}>{cat}</button>
                ))}
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {sortedWatchlist.map(symbol => {
                    const isStarred = starredSymbols.includes(symbol);
                    return (
                        <div key={symbol} onClick={() => handleSymbolChange(symbol)} className={`w-full flex items-center justify-between p-3 rounded-lg text-left mb-1 transition-all group cursor-pointer ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-slate-50'}`}>
                            <div>
                                <div className={`font-bold text-sm group-hover:text-indigo-500 transition-colors ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>{symbol}</div>
                                <div className="text-[10px] opacity-40 uppercase">{watchlistCategory}</div>
                            </div>
                            <button onClick={(e) => toggleStar(symbol, e)} className={`p-1.5 rounded-md transition-all ${isStarred ? 'text-amber-500' : 'text-zinc-500 opacity-0 group-hover:opacity-100 hover:bg-zinc-700/50'}`}><Star size={14} fill={isStarred ? "currentColor" : "none"} /></button>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>

      {showChecklist && (
        <ChecklistModal
          isDarkMode={isDarkMode}
          onClose={() => setShowChecklist(false)}
          items={checklistItems}
          onUpdateItems={setChecklistItems}
          mode="view"
        />
      )}
    </div>
  );
};

export default ChartGrid;
