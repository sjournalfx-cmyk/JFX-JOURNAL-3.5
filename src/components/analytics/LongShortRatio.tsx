
import { Progress } from '@/components/ui/progress';

interface LongShortRatioProps {
  longRatio: number;
  shortRatio: number;
  longTrades: number;
  shortTrades: number;
}

export function LongShortRatio({ longRatio, shortRatio, longTrades, shortTrades }: LongShortRatioProps) {
  return (
    <div>
        <div className="flex justify-between mb-2">
          <span className="text-lg font-semibold">{longRatio.toFixed(0)}%</span>
          <span className="text-lg font-semibold">{shortRatio.toFixed(0)}%</span>
        </div>
        <Progress value={longRatio} className="h-3" />
        <div className="flex justify-between mt-2">
          <span className="text-sm text-muted-foreground">{longTrades} Longs</span>
          <span className="text-sm text-muted-foreground">{shortTrades} Shorts</span>
        </div>
    </div>
  );
}
