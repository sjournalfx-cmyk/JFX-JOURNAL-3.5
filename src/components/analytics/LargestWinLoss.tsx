
import { Progress } from '@/components/ui/progress';
import { formatCurrency } from '@/lib/trading-utils';

interface LargestWinLossProps {
  largestWin: number;
  largestLoss: number;
  currency: string;
}

export function LargestWinLoss({ largestWin, largestLoss, currency }: LargestWinLossProps) {
  const total = largestWin + Math.abs(largestLoss);
  const winPercentage = total > 0 ? (largestWin / total) * 100 : 0;

  return (
    <div className="space-y-4">
        <div className="flex justify-between">
          <span className="text-green-500 font-medium">Largest Win</span>
          <span className="text-green-500 font-medium">{formatCurrency(largestWin, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-red-500 font-medium">Largest Loss</span>
          <span className="text-red-500 font-medium">{formatCurrency(largestLoss, currency)}</span>
        </div>
        <Progress value={winPercentage} className="h-3 [&>div]:bg-green-500" />
    </div>
  );
}
