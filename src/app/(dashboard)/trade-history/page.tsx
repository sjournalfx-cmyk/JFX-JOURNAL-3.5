'use client';

import React, { useState, useMemo } from 'react';
import { Search, List, Eye, X, Upload, Image as ImageIcon, TrendingUp, TrendingDown, Calendar as CalendarIcon, ChevronLeft, ChevronRight, BarChart3, Activity, Brain, Star, ShieldCheck, Grid3X3, ArrowUpRight, ArrowDownRight, Edit3, Mic } from 'lucide-react';
import { Trade } from '@/lib/types';

import { useUserDataStore } from '@/store/useUserDataStore';

interface JournalProps {
  isDarkMode: boolean;
}

const MiniCalendar = ({ year, month, trades, isDarkMode, onClick }: any) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const blanks = Array.from({ length: firstDay }, (_, i) => i);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const monthTrades = trades.filter((t: Trade) => {
        const d = new Date(t.date);
        return d.getFullYear() === year && d.getMonth() === month;
    });

    const getDayStyle = (day: number) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayTrades = monthTrades.filter((t: Trade) => t.date === dateStr);
        
        if (dayTrades.length === 0) {
            return {
                bg: 'text-muted-foreground hover:bg-muted hover:text-foreground',
                text: ''
            };
        }
        
        const pnl = dayTrades.reduce((acc: number, t: Trade) => acc + t.pnl, 0);
        if (pnl > 0) return { bg: 'bg-success shadow-sm shadow-success/20', text: 'text-white font-bold' };
        if (pnl < 0) return { bg: 'bg-destructive shadow-sm shadow-destructive/20', text: 'text-white font-bold' };
        return { bg: 'bg-muted-foreground', text: 'text-white font-bold' };
    };

    return (
        <div 
            onClick={onClick}
            className="p-5 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl bg-card border-border"
        >
            <div className="flex justify-between items-center mb-4">
                <h4 className="text-sm font-bold text-foreground">
                    {new Date(year, month).toLocaleString('default', { month: 'long' })}
                </h4>
                {monthTrades.length > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                        {monthTrades.length} Trades
                    </span>
                )}
            </div>
            
            <div className="grid grid-cols-7 gap-1.5">
                 {['S','M','T','W','T','F','S'].map(d => (
                     <div key={d} className="text-[9px] font-bold opacity-30 text-center">{d}</div>
                 ))}
                 {blanks.map(b => <div key={`b-${b}`} />)}
                 {days.map(d => {
                     const style = getDayStyle(d);
                     return (
                         <div key={d} className={`aspect-square rounded-md flex items-center justify-center text-[10px] transition-colors ${style.bg} ${style.text}`}>
                             {d}
                         </div>
                     )
                 })}
            </div>
        </div>
    );
};

const CalendarView = ({ isDarkMode, trades }: { isDarkMode: boolean, trades: Trade[] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [mode, setMode] = useState<'month' | 'year'>('month');

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Calendar Grid Logic
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
    
    const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const prev = () => {
        if (mode === 'month') setCurrentDate(new Date(year, month - 1, 1));
        else setCurrentDate(new Date(year - 1, month, 1));
    };
    const next = () => {
        if (mode === 'month') setCurrentDate(new Date(year, month + 1, 1));
        else setCurrentDate(new Date(year + 1, month, 1));
    };
    
    // Helper to match trade dates (YYYY-MM-DD)
    const getTradesForDay = (day: number) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return trades.filter(t => t.date === dateStr);
    };

    // Monthly Stats Calculation
    const monthlyStats = useMemo(() => {
        const currentMonthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
        const monthTrades = trades.filter(t => t.date.startsWith(currentMonthStr));
        
        const totalPnL = monthTrades.reduce((acc, t) => acc + t.pnl, 0);
        const wins = monthTrades.filter(t => t.result === 'Win').length;
        const total = monthTrades.length;
        const winRate = total > 0 ? (wins / total) * 100 : 0;

        return { totalPnL, winRate, totalCount: total };
    }, [trades, year, month]);

    const isToday = (day: number) => {
        const today = new Date();
        return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    };

    return (
        <div className="h-full flex flex-col">
            {/* Calendar Header & Stats HUD */}
            <div className="flex flex-col md:flex-row md:items-center justify-between p-6 gap-4 border-b shrink-0 border-border bg-card">
                
                {/* Navigation */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center p-1 rounded-xl border bg-background border-border">
                        <button onClick={prev} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                            <ChevronLeft size={18} />
                        </button>
                        <span className="w-40 text-center font-bold text-sm text-foreground">
                            {mode === 'month' 
                                ? currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                : year
                            }
                        </span>
                        <button onClick={next} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
                            <ChevronRight size={18} />
                        </button>
                    </div>
                    
                    <div className="flex rounded-lg border overflow-hidden p-1 gap-1 border-border bg-background">
                         <button 
                            onClick={() => setMode('month')} 
                            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${mode === 'month' ? 'bg-card text-foreground shadow' : 'text-muted-foreground'}`}
                         >
                            Month
                         </button>
                         <button 
                            onClick={() => setMode('year')} 
                            className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${mode === 'year' ? 'bg-card text-foreground shadow' : 'text-muted-foreground'}`}
                         >
                            Year
                         </button>
                    </div>
                </div>

                {/* Monthly Summary (Only visible in Month mode) */}
                {mode === 'month' && (
                    <div className="flex items-center gap-6 md:gap-8 animate-in fade-in slide-in-from-right-4">
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] uppercase font-bold opacity-50 tracking-wider">Net P&L</span>
                            <span className={`font-mono font-bold text-lg ${monthlyStats.totalPnL > 0 ? 'text-success' : monthlyStats.totalPnL < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                                {monthlyStats.totalPnL > 0 ? '+' : ''}{monthlyStats.totalPnL.toLocaleString()}
                            </span>
                        </div>
                        <div className="w-px h-8 bg-border" />
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] uppercase font-bold opacity-50 tracking-wider">Win Rate</span>
                            <div className="flex items-center gap-1.5">
                                <Activity size={14} className="text-primary" />
                                <span className="font-bold text-foreground">{monthlyStats.winRate.toFixed(0)}%</span>
                            </div>
                        </div>
                        <div className="w-px h-8 bg-border" />
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] uppercase font-bold opacity-50 tracking-wider">Trades</span>
                            <div className="flex items-center gap-1.5">
                                <BarChart3 size={14} className="text-primary" />
                                <span className="font-bold text-foreground">{monthlyStats.totalCount}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-background">
                
                {mode === 'month' ? (
                    <>
                        {/* Weekday Headers */}
                        <div className="grid grid-cols-7 gap-4 text-center mb-4">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <div key={d} className="text-xs font-bold uppercase opacity-30">{d}</div>
                            ))}
                        </div>

                        {/* Days */}
                        <div className="grid grid-cols-7 gap-4 auto-rows-fr">
                            {blanks.map(b => <div key={`blank-${b}`} className="min-h-[140px]" />)}
                            
                            {days.map(day => {
                                const dayTrades = getTradesForDay(day);
                                const hasTrades = dayTrades.length > 0;
                                const dayPnL = dayTrades.reduce((acc, t) => acc + t.pnl, 0);
                                const isPositive = dayPnL > 0;
                                const isCurrentDay = isToday(day);
                                
                                return (
                                    <div 
                                        key={day} 
                                        className={`
                                            relative rounded-xl border p-3 flex flex-col justify-between min-h-[140px] transition-all duration-200 overflow-hidden group
                                            bg-card border-border hover:border-primary/50 shadow-sm hover:shadow-md hover:-translate-y-0.5
                                            ${isCurrentDay ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                                            ${hasTrades ? (isPositive 
                                                ? 'bg-success/10 border-success/20' 
                                                : 'bg-destructive/10 border-destructive/20'
                                            ) : ''}
                                        `}
                                    >
                                        <div className="flex justify-between items-start relative z-10">
                                            <span className={`text-sm font-bold ${isCurrentDay ? 'text-primary' : 'text-muted-foreground'}`}>
                                                {day}
                                            </span>
                                            {hasTrades && (
                                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-background/50">
                                                    {dayTrades.length}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-col items-center justify-center gap-1 my-2 relative z-10">
                                            {hasTrades ? (
                                                <div className={`text-xl font-mono font-bold tracking-tight ${isPositive ? 'text-success' : dayPnL < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                                                    {isPositive ? '+' : ''}{dayPnL}
                                                </div>
                                            ) : null}
                                        </div>

                                        {/* Trade Dots Indicator */}
                                        <div className="flex flex-wrap gap-1.5 justify-center relative z-10 h-2">
                                            {dayTrades.map((t, idx) => (
                                                <div 
                                                    key={idx} 
                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                        t.result === 'Win' ? 'bg-success shadow-[0_0_6px_hsla(var(--success),0.6)]' : 
                                                        t.result === 'Loss' ? 'bg-destructive shadow-[0_0_6px_hsla(var(--destructive),0.6)]' : 
                                                        'bg-muted-foreground'
                                                    }`} 
                                                />
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in zoom-in-95">
                         {Array.from({length: 12}).map((_, i) => (
                             <MiniCalendar 
                                key={i} 
                                year={year} 
                                month={i} 
                                trades={trades} 
                                isDarkMode={isDarkMode}
                                onClick={() => {
                                    setCurrentDate(new Date(year, i, 1));
                                    setMode('month');
                                }} 
                             />
                         ))}
                    </div>
                )}

            </div>
        </div>
    );
};

const Journal: React.FC<JournalProps> = ({ isDarkMode }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
    
    // TODO: This component should fetch trades in the future.
    // For now, we use an empty array to prevent crashes.
    const trades: Trade[] = [];
    const updateTrade = (trade: Trade) => {
        // TODO: Implement trade update logic.
        console.log('Updating trade (not implemented):', trade);
    };

    const filteredTrades = (trades || []).filter(t => 
        t.pair.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.tags && t.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
    );

    const handleUpload = (type: 'before' | 'after', e: React.ChangeEvent<HTMLInputElement>) => {
        if (!selectedTrade || !e.target.files || !e.target.files[0]) return;
        const file = e.target.files[0];
        const imageUrl = URL.createObjectURL(file);
        
        const updatedTrade = {
            ...selectedTrade,
            [type === 'before' ? 'beforeScreenshot' : 'afterScreenshot']: imageUrl
        };
        
        updateTrade(updatedTrade);
        setSelectedTrade(updatedTrade);
    };

    return (
        <div className="w-full h-full overflow-hidden flex flex-col p-8 bg-background text-foreground">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Trade Journal</h1>
                    <p className="text-sm text-muted-foreground">Detailed history of your market execution.</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex rounded-lg border overflow-hidden p-1 gap-1 border-border bg-card">
                        <button 
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded flex items-center gap-2 text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <List size={16} /> List
                        </button>
                        <button 
                            onClick={() => setViewMode('calendar')}
                            className={`p-2 rounded flex items-center gap-2 text-xs font-bold transition-all ${viewMode === 'calendar' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <CalendarIcon size={16} /> Calendar
                        </button>
                    </div>

                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input 
                            placeholder="Search pair or tag..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 rounded-lg border text-sm outline-none w-64 bg-card border-border focus:border-primary"
                        />
                    </div>
                </div>
            </header>

            <div className="flex-1 rounded-2xl border overflow-hidden flex flex-col bg-card border-border shadow-sm">
                
                {viewMode === 'calendar' ? (
                    <CalendarView isDarkMode={isDarkMode} trades={trades} />
                ) : (
                    <>
                        {/* Table Header */}
                        <div className="grid grid-cols-7 px-6 py-4 border-b text-xs font-bold uppercase tracking-wider border-border text-muted-foreground">
                            <div className="col-span-1">Date/Time</div>
                            <div className="col-span-1">Pair</div>
                            <div className="col-span-1">Direction</div>
                            <div className="col-span-1">Session</div>
                            <div className="col-span-1">Setup / Tags</div>
                            <div className="col-span-1 text-right">PnL / Result</div>
                            <div className="col-span-1 text-center">Actions</div>
                        </div>

                        {/* Table Body */}
                        <div className="overflow-y-auto custom-scrollbar flex-1">
                            {filteredTrades.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full opacity-30">
                                    <h3 className="text-xl font-bold">No Trades Found</h3>
                                </div>
                            ) : (
                                filteredTrades.map(trade => (
                                    <div 
                                        key={trade.id} 
                                        onClick={() => setSelectedTrade(trade)}
                                        className="grid grid-cols-7 px-6 py-4 border-b items-center cursor-pointer transition-colors border-border hover:bg-muted"
                                    >
                                        <div className="col-span-1">
                                            <p className="font-bold text-sm">{trade.date}</p>
                                            <p className="text-xs opacity-50">{trade.time}</p>
                                        </div>
                                        <div className="col-span-1 font-bold">{trade.pair}</div>
                                        <div className="col-span-1">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${
                                                trade.direction === 'Long' 
                                                ? 'bg-success/10 text-success' 
                                                : 'bg-destructive/10 text-destructive'
                                            }`}>
                                                {trade.direction === 'Long' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                                {trade.direction}
                                            </span>
                                        </div>
                                        <div className="col-span-1 text-sm opacity-80">{trade.session}</div>
                                        <div className="col-span-1 flex flex-wrap gap-1">
                                            {trade.tags.slice(0, 2).map((tag, i) => (
                                                <span key={i} className="text-[10px] px-1.5 py-0.5 rounded border border-border bg-muted">
                                                    {tag}
                                                </span>
                                            ))}
                                            {trade.tags.length > 2 && <span className="text-[10px] opacity-50">+{trade.tags.length - 2}</span>}
                                        </div>
                                        <div className="col-span-1 text-right">
                                            <p className={`font-mono font-bold ${trade.pnl > 0 ? 'text-success' : trade.pnl < 0 ? 'text-destructive' : ''}`}>
                                                {trade.pnl > 0 ? '+' : ''}{trade.pnl}
                                            </p>
                                            <p className={`text-[10px] font-bold uppercase ${trade.result === 'Win' ? 'text-success' : trade.result === 'Loss' ? 'text-destructive' : 'text-muted-foreground'}`}>
                                                {trade.result} {trade.rr > 0 ? `(${trade.rr}R)` : ''}
                                            </p>
                                        </div>
                                        <div className="col-span-1 flex justify-center gap-2">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setSelectedTrade(trade); }}
                                                className="p-2 rounded hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground"
                                            >
                                                <Eye size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Trade Detail Inspector Modal */}
            {selectedTrade && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden relative bg-background border border-border">
                        
                        {/* Header */}
                        <div className="px-8 py-6 border-b shrink-0 flex items-center justify-between border-border">
                            <div className="flex items-center gap-4">
                                <div>
                                    <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                                        {selectedTrade.pair}
                                        <span className={`text-sm px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                                            selectedTrade.direction === 'Long' ? 'bg-success text-white' : 'bg-destructive text-white'
                                        }`}>
                                            {selectedTrade.direction}
                                        </span>
                                    </h2>
                                    <p className="text-sm mt-1 font-medium text-muted-foreground">
                                        {selectedTrade.date} • {selectedTrade.time} • {selectedTrade.session}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-6">
                                 <div className="text-right">
                                    <div className={`text-3xl font-mono font-bold ${selectedTrade.pnl > 0 ? 'text-success' : selectedTrade.pnl < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                                        {selectedTrade.pnl > 0 ? '+' : ''}{selectedTrade.pnl}
                                    </div>
                                    <div className="text-xs font-bold uppercase tracking-wider opacity-50">Net PnL</div>
                                 </div>
                                 <div className="w-px h-10 bg-border" />
                                 <button 
                                    className="p-2 rounded-full transition-colors hover:bg-muted text-muted-foreground hover:text-foreground"
                                    title="Edit Trade"
                                 >
                                    <Edit3 size={20} />
                                 </button>
                                 <button onClick={() => setSelectedTrade(null)} className="p-2 rounded-full transition-colors hover:bg-muted text-muted-foreground">
                                    <X size={24} />
                                 </button>
                            </div>
                        </div>

                        {/* Content Body */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                             <div className="grid grid-cols-3 gap-8">
                                 
                                 {/* Column 1: Trade Logic & Stats */}
                                 <div className="col-span-3 lg:col-span-1 space-y-6">
                                     
                                     {/* Key Levels Card */}
                                     <div className="p-5 rounded-2xl border bg-muted/50 border-border">
                                         <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4">Execution Details</h4>
                                         <div className="space-y-3">
                                             <div className="flex justify-between">
                                                 <span className="text-sm opacity-70">Entry Price</span>
                                                 <span className="font-mono font-bold">{selectedTrade.entryPrice}</span>
                                             </div>
                                             <div className="flex justify-between">
                                                 <span className="text-sm opacity-70">Stop Loss</span>
                                                 <span className="font-mono font-bold text-destructive">{selectedTrade.stopLoss}</span>
                                             </div>
                                             <div className="flex justify-between">
                                                 <span className="text-sm opacity-70">Take Profit</span>
                                                 <span className="font-mono font-bold text-success">{selectedTrade.takeProfit}</span>
                                             </div>
                                             <div className="h-px bg-current opacity-10 my-2" />
                                             <div className="flex justify-between">
                                                 <span className="text-sm opacity-70">Volume</span>
                                                 <span className="font-mono font-bold">{selectedTrade.lots} Lots</span>
                                             </div>
                                             <div className="flex justify-between">
                                                 <span className="text-sm opacity-70">Risk:Reward</span>
                                                 <span className="font-mono font-bold">1:{selectedTrade.rr}</span>
                                             </div>
                                         </div>
                                     </div>

                                     {/* Psychology Card */}
                                     <div className="p-5 rounded-2xl border bg-muted/50 border-border">
                                         <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
                                             <Brain size={14} /> Psychology
                                         </h4>
                                         <div className="space-y-4">
                                             <div>
                                                 <span className="text-xs opacity-50 block mb-1">Mindset</span>
                                                 <div className="inline-flex px-3 py-1 rounded-lg text-xs font-bold border bg-card border-border">
                                                     {selectedTrade.mindset || 'Neutral'}
                                                 </div>
                                             </div>
                                             <div>
                                                 <span className="text-xs opacity-50 block mb-1">Plan Adherence</span>
                                                 <div className={`flex items-center gap-2 text-sm font-medium ${selectedTrade.planAdherence === 'Followed Exactly' ? 'text-success' : 'text-orange-500'}`}>
                                                     <ShieldCheck size={16} /> {selectedTrade.planAdherence || 'Unknown'}
                                                 </div>
                                             </div>
                                             <div>
                                                 <span className="text-xs opacity-50 block mb-1">Execution Rating</span>
                                                 <div className="flex text-amber-500">
                                                     {Array.from({length: 5}).map((_, i) => (
                                                         <Star key={i} size={14} fill={i < selectedTrade.rating ? "currentColor" : "none"} className={i < selectedTrade.rating ? "" : "text-muted-foreground"} />
                                                     ))}
                                                 </div>
                                             </div>
                                         </div>
                                     </div>

                                 </div>

                                 {/* Column 2: Journal Notes */}
                                 <div className="col-span-3 lg:col-span-1 space-y-6">
                                     <div>
                                         <div className="flex items-center justify-between mb-2">
                                             <h4 className="text-xs font-bold uppercase tracking-widest opacity-50">Entry Hypothesis</h4>
                                             <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all bg-muted text-muted-foreground hover:bg-card">
                                                 <Mic size={12} /> Record Audio
                                             </button>
                                         </div>
                                         <div className="p-4 rounded-xl border min-h-[120px] text-sm leading-relaxed bg-background/30 border-border text-foreground/80">
                                             {selectedTrade.notes || "No entry comments recorded."}
                                         </div>
                                     </div>
                                     
                                     <div>
                                         <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Exit Analysis</h4>
                                         <div className="p-4 rounded-xl border min-h-[120px] text-sm leading-relaxed bg-background/30 border-border text-foreground/80">
                                             {selectedTrade.exitComment || "No exit comments recorded."}
                                         </div>
                                     </div>

                                     <div>
                                         <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Setup Tags</h4>
                                         <div className="flex flex-wrap gap-2">
                                             {selectedTrade.tags.map(tag => (
                                                 <span key={tag} className="px-3 py-1.5 rounded-lg text-xs font-bold border bg-muted border-border text-muted-foreground">
                                                     #{tag}
                                                 </span>
                                             ))}
                                         </div>
                                     </div>
                                 </div>

                                 {/* Column 3: Chart Evidence (Before/After) */}
                                 <div className="col-span-3 lg:col-span-1 space-y-4">
                                     <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                                         <ImageIcon size={14} /> Chart Evidence
                                     </h4>
                                     
                                     {/* Before Screenshot */}
                                     <div className="space-y-2">
                                         <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold opacity-70">Before / Setup</span>
                                            {!selectedTrade.beforeScreenshot && <span className="text-[10px] opacity-40 italic">Not uploaded</span>}
                                         </div>
                                         <div className={`relative aspect-video rounded-xl border-2 border-dashed overflow-hidden group transition-colors ${
                                             selectedTrade.beforeScreenshot 
                                             ? 'border-border bg-muted' 
                                             : 'border-border hover:border-primary/50 hover:bg-muted'
                                         }`}>
                                             {selectedTrade.beforeScreenshot ? (
                                                 <img src={selectedTrade.beforeScreenshot} alt="Before Trade" className="w-full h-full object-cover" />
                                             ) : (
                                                 <div className="absolute inset-0 flex flex-col items-center justify-center opacity-40 pointer-events-none">
                                                     <Upload size={24} className="mb-2"/>
                                                     <span className="text-xs font-medium">Upload Setup Chart</span>
                                                 </div>
                                             )}
                                             
                                             {/* Overlay Trigger */}
                                             <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <span className="px-4 py-2 bg-white text-black rounded-lg text-xs font-bold flex items-center gap-2">
                                                     <Upload size={14} /> {selectedTrade.beforeScreenshot ? 'Replace' : 'Upload'}
                                                 </span>
                                                 <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('before', e)} />
                                             </label>
                                         </div>
                                     </div>

                                     {/* After Screenshot */}
                                     <div className="space-y-2">
                                         <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold opacity-70">After / Result</span>
                                            {!selectedTrade.afterScreenshot && <span className="text-[10px] opacity-40 italic">Not uploaded</span>}
                                         </div>
                                         <div className={`relative aspect-video rounded-xl border-2 border-dashed overflow-hidden group transition-colors ${
                                             selectedTrade.afterScreenshot 
                                             ? 'border-border bg-muted' 
                                             : 'border-border hover:border-primary/50 hover:bg-muted'
                                         }`}>
                                             {selectedTrade.afterScreenshot ? (
                                                 <img src={selectedTrade.afterScreenshot} alt="After Trade" className="w-full h-full object-cover" />
                                             ) : (
                                                 <div className="absolute inset-0 flex flex-col items-center justify-center opacity-40 pointer-events-none">
                                                     <Upload size={24} className="mb-2"/>
                                                     <span className="text-xs font-medium">Upload Result Chart</span>
                                                 </div>
                                             )}

                                             {/* Overlay Trigger */}
                                             <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <span className="px-4 py-2 bg-white text-black rounded-lg text-xs font-bold flex items-center gap-2">
                                                     <Upload size={14} /> {selectedTrade.afterScreenshot ? 'Replace' : 'Upload'}
                                                 </span>
                                                 <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('after', e)} />
                                             </label>
                                         </div>
                                     </div>

                                 </div>
                             </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default Journal;