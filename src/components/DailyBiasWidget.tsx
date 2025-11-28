
'use client';

import { useState } from 'react';
import { DailyBias } from '@/lib/types';
import { ArrowDownRight, ArrowUpRight, Zap, Settings, Calendar, History } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

export const DailyBiasWidget = ({ dailyBias, onUpdateBias }: { dailyBias: DailyBias[], onUpdateBias: (b: DailyBias) => void }) => {
    const [viewMode, setViewMode] = useState<'rolling' | 'current'>('rolling');

    const getDays = () => {
        if (viewMode === 'current') {
            // Logic for the current Monday-Sunday week view
            const today = new Date();
            const dayOfWeek = today.getDay(); // Sunday: 0, Monday: 1, ..., Saturday: 6
            const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Calculate offset to get to Monday
            const monday = new Date(today);
            monday.setDate(today.getDate() + mondayOffset);

            return Array.from({ length: 7 }, (_, i) => {
                const d = new Date(monday);
                d.setDate(monday.getDate() + i);
                return d;
            });
        } else {
            // Original logic for a rolling 7-day view, sorted Mon-Sun
            const sevenDays = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return d;
            });

            return sevenDays.sort((a, b) => {
                const dayA = a.getDay();
                const dayB = b.getDay();
                const mappedA = dayA === 0 ? 7 : dayA;
                const mappedB = dayB === 0 ? 7 : dayB;
                return mappedA - mappedB;
            });
        }
    };

    const days = getDays();

    const getBiasForDate = (date: string) => dailyBias.find(b => b.date === date)?.bias || 'Neutral';

    const handleCycleBias = (date: string) => {
        const current = getBiasForDate(date);
        let next: 'Bullish' | 'Bearish' | 'Neutral' = 'Bullish';
        if (current === 'Bullish') next = 'Bearish';
        else if (current === 'Bearish') next = 'Neutral';
        else next = 'Bullish';
        
        onUpdateBias({ date, bias: next });
    };

    return (
        <div className="col-span-1 lg:col-span-2 p-6 rounded-2xl border bg-card text-card-foreground">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold flex items-center gap-2"><Zap size={18} className="text-yellow-500" /> Daily Bias Heatmap</h3>
                <div className="flex items-center gap-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setViewMode(viewMode === 'rolling' ? 'current' : 'rolling')}>
                                    {viewMode === 'rolling' ? <Calendar className="h-4 w-4" /> : <History className="h-4 w-4" />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Switch to {viewMode === 'rolling' ? 'Current Week View' : '7-Day Rolling View'}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <span className="text-xs text-muted-foreground font-medium">Click to cycle</span>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-2">
                {days.map(d => {
                    const date = d.toISOString().split('T')[0];
                    const bias = getBiasForDate(date);
                    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const isToday = d.setHours(0,0,0,0) === today.getTime();
                    const isFuture = d > today;

                    return (
                        <button 
                            key={date}
                            onClick={() => handleCycleBias(date)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${ 
                                bias === 'Bullish' ? 'bg-teal-500/20 text-teal-500 border border-teal-500/30' :
                                bias === 'Bearish' ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' :
                                'bg-muted/50 text-muted-foreground border border-border hover:bg-muted'
                            } ${isToday ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-background' : ''} ${isFuture ? 'opacity-60' : ''}`}>
                            <span className="text-xs font-bold mb-1">{dayName}</span>
                            {bias === 'Bullish' && <ArrowUpRight size={20} />}
                            {bias === 'Bearish' && <ArrowDownRight size={20} />}
                            {bias === 'Neutral' && <div className="w-5 h-5 rounded-full border-2 border-current border-dashed" />}
                        </button>
                    )
                })}
            </div>
        </div>
    );
};
