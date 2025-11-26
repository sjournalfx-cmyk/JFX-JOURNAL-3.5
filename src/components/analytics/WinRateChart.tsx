
'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface WinRateChartProps {
  winRate: number;
  wins: number;
  losses: number;
  breakevens: number;
  totalTrades: number;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const percentage = ((data.value / data.payload.totalTrades) * 100).toFixed(1);
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <p className="text-sm font-bold text-foreground">{`${data.name}: ${data.value} trades`}</p>
        <p className="text-xs text-muted-foreground">{`(${percentage}% of total)`}</p>
      </div>
    );
  }
  return null;
};

const WinRateChart: React.FC<WinRateChartProps> = ({ winRate, wins, losses, breakevens, totalTrades }) => {
  const data = [
    { name: 'Wins', value: wins, totalTrades: totalTrades },
    { name: 'Losses', value: losses, totalTrades: totalTrades },
    { name: 'Breakeven', value: breakevens, totalTrades: totalTrades },
  ].filter(item => item.value > 0); // Filter out zero-value items

  const COLORS = ['hsl(var(--success))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))'];

  if (totalTrades === 0) {
    return <div className="flex items-center justify-center h-full">No trades yet.</div>;
  }

  if (data.length === 0) {
    return <div className="flex items-center justify-center h-full">No wins, losses, or breakevens to display.</div>;
  }

  return (
    <div className="h-full w-full flex flex-col items-center justify-center relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="80%"
            fill="#8884d8"
            paddingAngle={data.length > 1 ? 5 : 0}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            wrapperStyle={{
              fontSize: '12px',
              paddingTop: '10px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              lineHeight: '1.5',
            }}
            formatter={(value, entry) => <span className="text-muted-foreground ml-1 mr-2">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <span className="text-3xl font-bold text-foreground">{winRate.toFixed(1)}%</span>
      </div>
    </div>
  );
};

export default WinRateChart;
