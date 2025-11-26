
'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/trading-utils';
import { useUserDataStore } from '@/store/useUserDataStore';
import { Trade } from '@/lib/types';

interface WeeklyData {
  name: string;
  pnl: number;
  drawdown: number;
  trades: Trade[];
}

interface WeeklyPnlVsDrawdownProps {
  data: WeeklyData[];
  onDataPointClick?: (trades: Trade[]) => void;
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-3 shadow-sm">
          <p className="text-sm font-bold text-foreground mb-2">{label}</p>
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Weekly P&L:</span>
              <span className="font-medium text-success ml-4">{formatCurrency(payload.find((p: any) => p.dataKey === 'pnl')?.value || 0, currency)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Max Drawdown:</span>
              <span className="font-medium text-destructive ml-4">{formatCurrency(payload.find((p: any) => p.dataKey === 'drawdown')?.value || 0, currency)}</span>
            </div>
          </div>
        </div>
      );
    }
  
    return null;
  };

const WeeklyPnlVsDrawdown: React.FC<WeeklyPnlVsDrawdownProps> = ({ data, onDataPointClick }) => {
    const { profile } = useUserDataStore();
    const currency = profile?.currency || 'USD';
    const isDark = typeof window !== 'undefined' ? document.documentElement.classList.contains('dark') : false;

    const handleBarClick = (barData: any) => {
        if (barData && barData.activePayload && onDataPointClick) {
            const weekData = data.find(d => d.name === barData.activeLabel);
            if (weekData && weekData.trades) {
              onDataPointClick(weekData.trades);
            }
        }
    }

    return (
        <ResponsiveContainer width="100%" height={350}>
        <BarChart
            data={data}
            margin={{
                top: 20,
                right: 20,
                left: 20,
                bottom: 5,
            }}
            onClick={handleBarClick}
            barCategoryGap={10}
        >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'} />
            <XAxis dataKey="name" tick={false} axisLine={false} tickLine={false} />
            <YAxis 
                tickFormatter={(value) => currency === 'ZAR' ? `R${Number(value)/1000}k` : `$${Number(value)/1000}k`} 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                axisLine={false} 
                tickLine={false}
                width={80}
            />
            <Tooltip content={<CustomTooltip currency={currency} />} cursor={{fill: 'hsl(var(--accent))'}} />
            <Legend
                verticalAlign="top"
                align="center"
                iconType="square"
                iconSize={10}
                wrapperStyle={{ paddingTop: '0px', paddingBottom: '20px', fontFamily: 'Inter, sans-serif' }}
                formatter={(value) => <span className="text-muted-foreground text-sm">{value}</span>}
            />
            <Bar dataKey="pnl" name="Weekly P&L" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} barSize={20}/>
            <Bar dataKey="drawdown" name="Max Drawdown" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} barSize={20} />
        </BarChart>
        </ResponsiveContainer>
    );
};

export default WeeklyPnlVsDrawdown;
