
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/trading-utils';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SymbolPerformanceProps {
  title: string;
  symbol: string;
  value: number;
  currency: string;
  tooltipText: string;
}

const SymbolPerformanceCard: React.FC<SymbolPerformanceProps> = ({ title, symbol, value, currency, tooltipText }) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{tooltipText}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{symbol || 'N/A'}</div>
        <p className={`text-xs ${value >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {formatCurrency(value, currency)}
        </p>
      </CardContent>
    </Card>
  );
};

export default SymbolPerformanceCard;
