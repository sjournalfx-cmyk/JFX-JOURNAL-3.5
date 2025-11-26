
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scale, Star, Target, Briefcase } from "lucide-react";
import { formatCurrency } from "@/lib/trading-utils";
import { useMemo } from "react";
import { Trade } from "@/lib/types";
import { Skeleton } from "./ui/skeleton";
import { cn } from "@/lib/utils";

interface TradeSummaryProps {
  values: Partial<Trade>;
  currency?: string;
}

export const InfoRow = ({ label, value, valueClass, isLoading }: { label: string, value: React.ReactNode, valueClass?: string, isLoading?: boolean }) => (
    <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">{label}</span>
        {isLoading ? <Skeleton className="h-5 w-20" /> : <span className={cn("font-semibold text-foreground", valueClass)}>{value}</span>}
    </div>
)

export const InfoCard = ({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          {children}
        </div>
      </CardContent>
    </Card>
);

export const getOutcomeBadgeVariant = (outcome: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (outcome) {
        case 'win': return 'default';
        case 'loss': return 'destructive';
        case 'breakeven': return 'secondary';
        default: return 'outline';
    }
};

export function TradeSummary({ values, currency = 'USD' }: TradeSummaryProps) {
  const calculatedPnL = useMemo(() => {
    if (values.pnl) {
      const pnlValue = Number(values.pnl);
      return isNaN(pnlValue) ? null : pnlValue;
    }
    if (values.entryPrice && values.exitPrice && values.positionSize) {
      const entry = Number(values.entryPrice);
      const exit = Number(values.exitPrice);
      const size = Number(values.positionSize);
      if (isNaN(entry) || isNaN(exit) || isNaN(size)) return null;

      const priceDiff = exit - entry;
      const signedDiff = (values.direction || 'long') === 'long' ? priceDiff : -priceDiff;
      // This is a simplified P/L calculation. Real-world calculation depends on pair, lot size, etc.
      // For display purposes, we can simulate a standard calculation.
      return signedDiff * size * 10000; // Example multiplier
    }
    return null;
  }, [values.pnl, values.entryPrice, values.exitPrice, values.positionSize, values.direction]);

  const riskReward = useMemo(() => {
    if (!values.entryPrice || !values.stopLoss || !values.takeProfit) return null;
    const entry = Number(values.entryPrice);
    const stop = Number(values.stopLoss);
    const take = Number(values.takeProfit);
    if(isNaN(entry) || isNaN(stop) || isNaN(take)) return null;

    const risk = Math.abs(entry - stop);
    const reward = Math.abs(take - entry);
    if (risk === 0) return "∞";
    return (reward / risk).toFixed(2);
  }, [values.entryPrice, values.stopLoss, values.takeProfit]);

  const pnlDisplay = calculatedPnL !== null ? formatCurrency(calculatedPnL, currency) : "Not calculated";
  const pnlColor = calculatedPnL === null ? "" : calculatedPnL > 0 ? "text-success" : calculatedPnL < 0 ? "text-destructive" : "text-muted-foreground";

  return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Scale className="h-5 w-5" /> Trade Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <InfoRow 
                label="Pair / Direction" 
                value={
                    <div className="flex items-center gap-2">
                        <Badge variant="outline">{values.currencyPair || '---'}</Badge>
                         <Badge variant={values.direction === 'long' ? 'default' : 'secondary'}>
                            {values.direction ? values.direction.toUpperCase() : '---'}
                        </Badge>
                    </div>
                }
            />
            <InfoRow label="Potential P/L" value={pnlDisplay} valueClass={pnlColor} />
            <InfoRow label="Risk/Reward Ratio" value={riskReward ? `${riskReward}:1` : 'N/A'} valueClass={riskReward ? "text-primary" : ""} />

            <div className="pt-4 border-t border-border">
                <div className="grid grid-cols-2 gap-4">
                   <InfoRow label="Entry" value={values.entryPrice || '---'} />
                   <InfoRow label="Exit" value={values.exitPrice || '---'} />
                   <InfoRow label="Stop Loss" value={values.stopLoss || '---'} valueClass="text-destructive/80" />
                   <InfoRow label="Take Profit" value={values.takeProfit || '---'} valueClass="text-success/80" />
                </div>
            </div>

            <div className="pt-4 border-t border-border">
                 <InfoRow 
                    label="Rating" 
                    value={
                        <div className="flex items-center">
                            {[1,2,3,4,5].map(star => (
                                <Star key={star} className={cn("h-5 w-5", (values.starRating || 0) >= star ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/50")} />
                            ))}
                        </div>
                    }
                />
            </div>
            
        </CardContent>
      </Card>
  );
}
