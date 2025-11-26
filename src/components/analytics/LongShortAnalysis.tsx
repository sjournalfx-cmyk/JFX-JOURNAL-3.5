
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatPercentage } from '@/lib/trading-utils';
import { Progress } from '@/components/ui/progress';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AnalysisProps {
  title: string;
  analysis: {
    winRate: number;
    pnl: number;
    wins: number;
    losses: number;
    avgTrade: number;
    avgWin: number;
    avgLoss: number;
  };
  currency: string;
}

const LongShortAnalysisCard: React.FC<AnalysisProps> = ({ title, analysis, currency }) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger><Info className="h-4 w-4 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent><p>A breakdown of your performance for {title.toLowerCase()}.</p></TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between">
            <span>Win Rate</span>
            <span>{formatPercentage(analysis.winRate)}</span>
          </div>
          <Progress value={analysis.winRate} className="h-2 mt-1" />
          <div className="flex justify-between text-sm text-muted-foreground mt-1">
            <span>{analysis.wins} Wins - {analysis.losses} Losses</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
            <div className='space-y-1'>
                <span className="text-sm text-muted-foreground">PNL</span>
                <p className={`text-lg font-semibold ${analysis.pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {formatCurrency(analysis.pnl, currency)}
                </p>
                <p className="text-xs text-muted-foreground">{formatCurrency(analysis.avgTrade, currency)} Avg PNL/Trade</p>
            </div>
            <div className='space-y-2'>
                 <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Win</span>
                    <span className="font-semibold text-success">{formatCurrency(analysis.avgWin, currency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Loss</span>
                    <span className="font-semibold text-destructive">{formatCurrency(analysis.avgLoss, currency)}</span>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LongShortAnalysisCard;
