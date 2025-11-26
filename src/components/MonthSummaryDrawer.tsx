
'use client';

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trade } from '@/lib/types';
import { format } from 'date-fns';
import { calculatePnL, formatCurrency, calculateWinRate } from '@/lib/trading-utils';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, Target, Percent } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useMemo } from 'react';

interface MonthSummaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
  month: number;
  year: number;
  currency: string;
}

export default function MonthSummaryDrawer({
  isOpen,
  onClose,
  trades,
  month,
  year,
  currency,
}: MonthSummaryDrawerProps) {
  const monthName = format(new Date(year, month), 'MMMM');

  const { totalPnl, winRate, totalTrades } = useMemo(() => {
    if (trades.length === 0) {
      return { totalPnl: 0, winRate: 0, totalTrades: 0 };
    }
    const pnl = trades.reduce((acc, trade) => acc + calculatePnL(trade), 0);
    const rate = calculateWinRate(trades);
    return {
      totalPnl: pnl,
      winRate: rate,
      totalTrades: trades.length,
    };
  }, [trades]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000); // Auto-close after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>
              {monthName} {year} Summary
            </DrawerTitle>
            <DrawerDescription>A quick look at your monthly performance.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4 pb-0 space-y-4">
            <div className="flex justify-around text-center">
              <div>
                <p className="text-sm text-muted-foreground">Total P/L</p>
                <p className={cn('text-2xl font-bold', totalPnl >= 0 ? 'text-success' : 'text-destructive')}>
                  {formatCurrency(totalPnl, currency)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Win Rate</p>
                <p className="text-2xl font-bold">{winRate.toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Trades</p>
                <p className="text-2xl font-bold">{totalTrades}</p>
              </div>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

    