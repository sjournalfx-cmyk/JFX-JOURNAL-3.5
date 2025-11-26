import React from 'react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const GaugeChart = ({ value, name, color }: { value: number, name: string, color: string }) => {
  const data = [
    { name: name, value: value },
    { name: 'Remaining', value: 100 - value }
  ];

  return (
    <div style={{ width: '100%', height: 150 }}>
      <ResponsiveContainer>
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={60}
            outerRadius={80}
            fill="#8884d8"
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            <Cell key={`cell-0`} fill={color} />
            <Cell key={`cell-1`} fill="hsl(var(--muted))" />
          </Pie>
          <Tooltip formatter={(value: number, name: string) => [`${value.toFixed(2)}%`, name]}/>
          <text x="50%" y="85%" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold fill-foreground">
            {`${value.toFixed(2)}%`}
          </text>
          <text x="50%" y="110%" textAnchor="middle" dominantBaseline="middle" className="text-sm fill-muted-foreground">
            {name}
          </text>
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GaugeChart;
