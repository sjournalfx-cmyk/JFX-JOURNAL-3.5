
'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trade } from '@/lib/types';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NetReturnCardProps {
  value?: number;
  trades: Trade[];
}

const NetReturnCard: React.FC<NetReturnCardProps> = ({ value = 0 }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Net Return</CardTitle>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                    <p>The total percentage gain or loss on your initial account balance.</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center">
        <p className="text-2xl font-bold">{value.toFixed(2)}%</p>
        <p className="text-xs text-muted-foreground">Total account growth</p>
      </CardContent>
    </Card>
  );
};

export default NetReturnCard;
