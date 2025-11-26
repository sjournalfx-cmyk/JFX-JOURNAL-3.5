
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { Tooltip as ShadTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';
import { Trade } from '@/lib/types';

interface WinLossBySetupChartProps {
  data: Array<{
    name: string;
    wins: number;
    losses: number;
    trades: Trade[];
  }>;
  onDataPointClick?: (trades: Trade[]) => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-sm min-w-[150px]">
        <p className="text-sm font-bold text-foreground mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((item: any, index: number) => (
            <div key={index} className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground" style={{ color: item.color }}>{item.name}:</span>
              <span className="font-medium text-foreground ml-4">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const WinLossBySetupChart: React.FC<WinLossBySetupChartProps> = ({ data, onDataPointClick }) => {

  const handleBarClick = (barData: any) => {
    if (barData && barData.activeLabel && onDataPointClick) {
      const setupData = data.find(d => d.name === barData.activeLabel);
      if (setupData && setupData.trades) {
        onDataPointClick(setupData.trades);
      }
    }
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }} onClick={handleBarClick}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={false} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))', opacity: 0.5 }} />
        
        <Bar dataKey="wins" name="Wins" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} barSize={20} />
        <Bar dataKey="losses" name="Losses" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} barSize={20} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default WinLossBySetupChart;
