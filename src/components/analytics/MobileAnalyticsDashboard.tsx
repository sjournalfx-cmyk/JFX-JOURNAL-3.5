
'use client';

import React from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { Trade, UserProfile, PerformanceMetrics } from '@/lib/types';
import EquityChart from '@/components/analytics/EquityChart';
import DrawdownChart from '@/components/analytics/DrawdownChart';
import { LargestWinLoss } from '@/components/analytics/LargestWinLoss';
import { LongShortRatio } from '@/components/analytics/LongShortRatio';
import NetReturnCard from '@/components/analytics/NetReturnCard';
import WinrateCard from '@/components/analytics/WinrateCard';
import AvgPnlCard from '@/components/analytics/AvgPnlCard';
import JfxScoreCard from '@/components/analytics/JfxScoreCard';
import SymbolPerformanceCard from '@/components/analytics/SymbolPerformance';
import ExitAnalysisChart from '@/components/analytics/ExitAnalysisChart';
import WinLossBySetupChart from '@/components/analytics/WinLossBySetupChart';
import NoDataMessage from '@/components/ui/no-data-message';
import TradingMistakesChart from './TradingMistakesChart';
import LongShortAnalysisCard from './LongShortAnalysis';
import SharpeRatioChart from './SharpeRatioChart';
import PnlChart from './PnlChart';
import StatCard from './StatCard';


interface MobileAnalyticsDashboardProps {
  trades: Trade[];
  currency: string;
  filteredTrades: Trade[];
  metrics: PerformanceMetrics | null;
  profile: UserProfile | null;
  winLossBySetupData: Array<{ name: string; wins: number; losses: number; trades: Trade[] }>;
  weeklyPnlData: Array<{ name: string; pnl: number; drawdown: number; trades: Trade[] }>;
  performanceByPairData: Array<{ symbol: string; profit: number; loss: number; net: number; }>;
}

const MobileAnalyticsDashboard: React.FC<MobileAnalyticsDashboardProps> = ({
  trades,
  currency,
  filteredTrades,
  metrics,
  profile,
  winLossBySetupData,
  weeklyPnlData,
  performanceByPairData,
}) => {
  const widgetSections = [
    {
      title: 'Performance Overview',
      component: (
        <div className="grid grid-cols-2 gap-4">
          <NetReturnCard value={metrics?.netReturn} trades={trades || []} />
          <WinrateCard winrate={metrics?.winRate} wins={metrics?.winningTrades || 0} breakevens={metrics?.breakevenTrades || 0} losses={metrics?.losingTrades || 0} />
          <AvgPnlCard avgPnlPercentage={metrics?.avgPnlPercentage} avgWinPercentage={metrics?.avgWinPercentage} avgLossPercentage={metrics?.avgLossPercentage} />
          <JfxScoreCard value={metrics?.jfxScore} />
        </div>
      ),
    },
    {
      title: 'Symbol Performance',
      component: (
        <div className="grid grid-cols-2 gap-4">
            <SymbolPerformanceCard title="Best Symbol Sum" symbol={metrics?.bestSymbolSum?.[0] || 'N/A'} value={metrics?.bestSymbolSum?.[1].pnl || 0} currency={currency} tooltipText="The symbol with the highest total profit."/>
            <SymbolPerformanceCard title="Worst Symbol Sum" symbol={metrics?.worstSymbolSum?.[0] || 'N/A'} value={metrics?.worstSymbolSum?.[1].pnl || 0} currency={currency} tooltipText="The symbol with the biggest total loss."/>
            <SymbolPerformanceCard title="Best Symbol Avg" symbol={metrics?.bestSymbolAvg?.[0] || 'N/A'} value={metrics?.bestSymbolAvg?.[1].avg || 0} currency={currency} tooltipText="The symbol with the highest average profit per trade."/>
            <SymbolPerformanceCard title="Worst Symbol Avg" symbol={metrics?.worstSymbolAvg?.[0] || 'N/A'} value={metrics?.worstSymbolAvg?.[1].avg || 0} currency={currency} tooltipText="The symbol with the biggest average loss per trade."/>
        </div>
      ),
    },
    {
      title: 'Equity Curve',
      component: (
        <div className="h-96 w-full">
          {filteredTrades.length > 0 ? (
            <EquityChart trades={filteredTrades} profile={profile} currency={currency} />
          ) : <NoDataMessage />}
        </div>
      ),
    },
    {
      title: 'Drawdown Chart',
      component: (
        <div className="h-96 w-full">
          {filteredTrades.length > 0 ? (
            <DrawdownChart trades={filteredTrades} />
          ) : <NoDataMessage />}
        </div>
      ),
    },
    {
        title: 'Win/Loss by Setup',
        component: (
            <div className="h-96 w-full">
                {winLossBySetupData.length > 0 ? (
                    <WinLossBySetupChart data={winLossBySetupData} />
                ) : <NoDataMessage />}
            </div>
        )
    },
    {
        title: 'Exit Analysis',
        component: (
            <div className="h-96 w-full">
                {metrics?.exitAnalysis && metrics.exitAnalysis.total > 0 ? (
                    <ExitAnalysisChart data={metrics.exitAnalysis} />
                ) : <NoDataMessage />}
            </div>
        )
    },
     {
      title: 'Trading Mistakes Frequency',
      component: (
        <div className="h-96 w-full">
           {metrics?.mistakeFrequency && metrics.mistakeFrequency.length > 0 ? (
            <TradingMistakesChart data={metrics.mistakeFrequency} />
           ): <NoDataMessage />}
        </div>
      ),
    },
    {
        title: 'Largest Win vs Loss',
        component: <LargestWinLoss largestWin={metrics?.largestWin || 0} largestLoss={metrics?.largestLoss || 0} currency={currency} />,
    },
    {
        title: 'Long/Short Ratio',
        component: <LongShortRatio longRatio={metrics?.longShortRatio?.longRatio || 0} shortRatio={metrics?.longShortRatio?.shortRatio || 0} longTrades={metrics?.longShortRatio?.longTrades || 0} shortTrades={metrics?.longShortRatio?.shortTrades || 0} />,
    },
  ];

  return (
    <div className="w-full space-y-4">
      {widgetSections.map((section, index) => (
         <Collapsible key={index} defaultOpen={true} className="border rounded-lg bg-card">
            <CollapsibleTrigger asChild>
                <div className='group flex items-center justify-between w-full p-4 cursor-pointer'>
                    <h3 className="text-base font-semibold">{section.title}</h3>
                    <Button variant="ghost" size="sm" className="w-9 p-0">
                        <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                        <span className="sr-only">Toggle</span>
                    </Button>
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="p-6 pt-0">
                {section.component}
            </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
};

export default MobileAnalyticsDashboard;
