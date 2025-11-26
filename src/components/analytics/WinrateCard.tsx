
'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface WinrateCardProps {
  winrate?: number;
  wins?: number;
  losses?: number;
  breakevens?: number;
}

const WinrateCard: React.FC<WinrateCardProps> = ({ 
    winrate = 0,
    wins = 0,
    losses = 0,
    breakevens = 0
}) => {
  return (
    <Card className="p-4 h-full flex flex-col">
        <CardContent className="p-0 flex-1 flex flex-col justify-center">
            <div>
                <p className="text-sm text-muted-foreground">Winrate</p>
                <p className="text-2xl font-bold">{winrate.toFixed(2)}%</p>
            </div>
             <div className="flex justify-center gap-2 text-xs mt-1">
                <span className="font-bold text-success">{wins}</span>
                <span className="font-bold text-muted-foreground">{breakevens}</span>
                <span className="font-bold text-destructive">{losses}</span>
            </div>
        </CardContent>
    </Card>
  );
};

export default WinrateCard;
