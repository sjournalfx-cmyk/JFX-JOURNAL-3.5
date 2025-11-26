
'use client';

import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Trade } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { generateColorFromString, formatCurrency } from '@/lib/trading-utils';
import { useUserDataStore } from '@/store/useUserDataStore';

interface WinLossBySetupLineChartProps {
  filteredTrades: Trade[];
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-3 shadow-sm">
          <p className="text-sm font-bold text-foreground mb-2">{label}</p>
          <div className="space-y-1">
            {payload.map((item: any) => (
              <div key={item.dataKey} className="flex justify-between items-center text-xs">
                 <div className="flex items-center">
                    <div
                    className="w-2.5 h-2.5 rounded-full mr-2"
                    style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-muted-foreground">{item.name}:</span>
                </div>
                <span className="font-medium text-foreground ml-4">{formatCurrency(item.value, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
  
    return null;
  };

const WinLossBySetupLineChart: React.FC<WinLossBySetupLineChartProps> = ({ filteredTrades }) => {
    const { profile } = useUserDataStore();
    const currency = profile?.currency || 'USD';

    const { data, strategies } = useMemo(() => {
        if (!filteredTrades || filteredTrades.length === 0) {
            return { data: [], strategies: [] };
        }

        const sortedTrades = [...filteredTrades].sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
        
        const strategies = Array.from(new Set(sortedTrades.map(t => t.tradingStrategy || 'Unspecified')));
        const pnlByDay: Record<string, Record<string, number>> = {};

        sortedTrades.forEach(trade => {
            const day = format(new Date(trade.dateTime), 'yyyy-MM-dd');
            const strategy = trade.tradingStrategy || 'Unspecified';
            if (!pnlByDay[day]) {
                pnlByDay[day] = {};
                strategies.forEach(s => pnlByDay[day][s] = 0);
            }
            pnlByDay[day][strategy] += trade.pnl || 0;
        });

        const cumulativePnl: Record<string, number> = {};
        strategies.forEach(s => cumulativePnl[s] = 0);

        const chartData = Object.keys(pnlByDay).sort().map(day => {
            const entry: { date: string, [key: string]: any } = { date: format(parseISO(day), 'MMM d') };
            strategies.forEach(strategy => {
                cumulativePnl[strategy] += (pnlByDay[day][strategy] || 0);
                entry[strategy] = cumulativePnl[strategy];
            });
            return entry;
        });

        return { data: chartData, strategies };

    }, [filteredTrades]);

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <p>No data available for this chart.</p>
            </div>
        );
    }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => formatCurrency(value, currency, 0)} />
        <Tooltip content={<CustomTooltip currency={currency} />} />
        <Legend />
        {strategies.map((strategy) => (
          <Line
            key={strategy}
            type="monotone"
            dataKey={strategy}
            stroke={generateColorFromString(strategy)}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default WinLossBySetupLineChart;
