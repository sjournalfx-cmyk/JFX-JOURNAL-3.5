
'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface TradingMistakesChartProps {
  data: Array<{
    name: string;
    occurrences: number;
  }>;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-3 shadow-sm min-w-[150px]">
          <p className="text-sm font-bold text-foreground mb-2">{label}</p>
          <div className="flex justify-between items-center text-xs">
            <span className="text-muted-foreground">Occurrences:</span>
            <span className="font-medium text-foreground ml-4">{payload[0].value}</span>
          </div>
        </div>
      );
    }
    return null;
  };

const TradingMistakesChart: React.FC<TradingMistakesChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        barCategoryGap={10}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
        <YAxis
          type="category"
          dataKey="name"
          width={100}
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))', opacity: 0.5 }} />
        <Bar dataKey="occurrences" fill="hsl(var(--primary))" barSize={25} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default TradingMistakesChart;
