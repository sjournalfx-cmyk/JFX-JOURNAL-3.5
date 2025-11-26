
'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface JfxScoreCardProps {
  value?: number;
}

const JfxScoreCard: React.FC<JfxScoreCardProps> = ({ value = 0 }) => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">JFX Score</CardTitle>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-4 w-4 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>
              <p>A proprietary score measuring overall trading performance.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center">
        <div>
            <p className="text-2xl font-bold">{value.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">out of 100</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default JfxScoreCard;
