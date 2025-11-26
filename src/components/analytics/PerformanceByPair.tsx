
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/trading-utils';

interface PerformanceByPairProps {
  data: {
    symbol: string;
    profit: number;
    loss: number;
    net: number;
  }[];
  currency: string;
}

const CustomTooltip = ({ active, payload, label, currency }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border bg-background p-3 shadow-sm min-w-[150px]">
          <p className="text-sm font-bold text-foreground mb-2">{label}</p>
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Total Profit:</span>
              <span className="font-medium text-success">{formatCurrency(data.profit, currency)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Total Loss:</span>
              <span className="font-medium text-destructive">{formatCurrency(Math.abs(data.loss), currency)}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-bold mt-1 pt-1 border-t">
              <span className="text-foreground">Net P/L:</span>
              <span className={data.net >= 0 ? 'text-success' : 'text-destructive'}>
                {formatCurrency(data.net, currency)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

export function PerformanceByPair({ data, currency }: PerformanceByPairProps) {
  // We need to make losses positive for stacking correctly in a visual sense.
  const chartData = data.map(item => ({
    ...item,
    loss: -Math.abs(item.loss), // Ensure loss is negative for stacking below zero
  }));

  return (
    <CardContent className="h-full p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="horizontal"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            barCategoryGap={5}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <YAxis 
                type="number"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => currency === 'ZAR' ? `R${Number(value)/1000}k` : `$${Number(value)/1000}k`}
            />
            <XAxis 
                type="category"
                dataKey="symbol"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
            />
            <Tooltip
              content={<CustomTooltip currency={currency} />}
              cursor={{ fill: 'hsl(var(--accent))', opacity: 0.5 }}
            />
            <Bar dataKey="profit" name="Profit" fill="hsl(var(--success))" stackId="a" radius={[0, 0, 4, 4]} barSize={15} />
            <Bar dataKey="loss" name="Loss" fill="hsl(var(--destructive))" stackId="a" radius={[4, 4, 0, 0]} barSize={15} />
          </BarChart>
        </ResponsiveContainer>
    </CardContent>
  );
}
