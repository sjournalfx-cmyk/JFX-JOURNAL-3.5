
'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface AvgPnlCardProps {
    avgPnlPercentage?: number;
    avgWinPercentage?: number;
    avgLossPercentage?: number;
}

const AvgPnlCard: React.FC<AvgPnlCardProps> = ({
    avgPnlPercentage = 0,
    avgWinPercentage = 0,
    avgLossPercentage = 0,
}) => {
    const totalPercentage = avgWinPercentage + avgLossPercentage;
    const winRatio = totalPercentage > 0 ? (avgWinPercentage / totalPercentage) * 100 : 0;

  return (
    <Card className="p-4 h-full flex flex-col">
        <CardContent className="p-0 flex-1 flex flex-col justify-center">
            <p className="text-sm text-muted-foreground">Avg P&L</p>
            <p className="text-2xl font-bold">{avgPnlPercentage.toFixed(2)}%</p>
            <div className="mt-2 space-y-2">
                <Progress value={winRatio} className="h-2 [&>div]:bg-success" />
                <div className="flex justify-between text-xs">
                    <span className="font-bold text-success">{avgWinPercentage.toFixed(2)}%</span>
                    <span className="font-bold text-destructive">{avgLossPercentage.toFixed(2)}%</span>
                </div>
            </div>
        </CardContent>
    </Card>
  );
};

export default AvgPnlCard;
