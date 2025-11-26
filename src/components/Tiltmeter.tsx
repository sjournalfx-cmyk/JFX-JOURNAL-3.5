
'use client';

import { cn } from '@/lib/utils';
import React from 'react';

interface TiltmeterProps {
  pnl: number;
  maxPnl: number;
}

const Tiltmeter: React.FC<TiltmeterProps> = ({ pnl, maxPnl }) => {
  const isWin = pnl > 0;
  const isLoss = pnl < 0;
  const percentage = maxPnl > 0 ? (Math.abs(pnl) / maxPnl) * 100 : 0;
  const barWidth = Math.min(100, Math.max(0, percentage));

  return (
    <div className="flex items-center h-4 w-full max-w-[100px]">
      {/* Loss side */}
      <div className="flex-1 h-full flex justify-end items-center">
        {isLoss && (
          <div
            className="h-2 bg-destructive rounded-l-full"
            style={{ width: `${barWidth}%` }}
          />
        )}
      </div>
      
      {/* Center Bar */}
      <div className="w-1.5 h-4 bg-muted-foreground/50 rounded-full" />

      {/* Profit side */}
      <div className="flex-1 h-full flex justify-start items-center">
        {isWin && (
          <div
            className="h-2 bg-success rounded-r-full"
            style={{ width: `${barWidth}%` }}
          />
        )}
      </div>
    </div>
  );
};

export default Tiltmeter;
