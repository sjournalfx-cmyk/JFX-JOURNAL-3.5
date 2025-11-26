
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { AlertTriangle } from 'lucide-react';

interface RiskOfRuinCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RiskOfRuinCalculator: React.FC<RiskOfRuinCalculatorProps> = ({
  isOpen,
  onClose,
}) => {
  const [winRate, setWinRate] = useState(50);
  const [reward, setReward] = useState(2);
  const [riskPerTrade, setRiskPerTrade] = useState(2);
  const [probabilityOfRuin, setProbabilityOfRuin] = useState(0);

  useEffect(() => {
    const calculateRiskOfRuin = () => {
      const wr = winRate / 100;
      const rr = reward;
      const risk = riskPerTrade / 100;

      if (wr <= 0 || rr <= 0 || risk <= 0) {
        setProbabilityOfRuin(100);
        return;
      }
      
      const edge = wr * rr - (1 - wr) * 1;

      if (edge <= 0) {
        setProbabilityOfRuin(100);
        return;
      }

      // Using a simplified formula for demonstration, as the classic one can be complex.
      // This is a common simplification: Ruin Probability ≈ e^(-2 * Edge * (Capital / RiskAmount))
      // For our purpose, we can use a proxy for Capital/RiskAmount to show the relationship.
      // Let's use a fixed "Capital Units" concept for now.
      const capitalUnits = 1 / risk; // Simplified relationship
      const ruinProb = Math.exp(-2 * edge * capitalUnits);
      
      setProbabilityOfRuin(ruinProb * 100);
    };

    calculateRiskOfRuin();
  }, [winRate, reward, riskPerTrade]);

  const handleWinRateChange = (value: number[]) => {
    setWinRate(value[0]);
  };

  const handleRewardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setReward(Number(value));
  };
  
  const handleRiskChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setRiskPerTrade(Number(value));
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-[#1C1C1E] text-white border-gray-700">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <AlertTriangle className="text-red-500 mr-2" />
            Risk of Ruin
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 items-center gap-4">
            <Label htmlFor="win-rate" className="text-left">
              WIN RATE (%)
            </Label>
            <div className="flex items-center gap-2">
              <Slider
                id="win-rate"
                min={0}
                max={100}
                step={1}
                value={[winRate]}
                onValueChange={handleWinRateChange}
                className="[&>span:first-child]:h-1 [&>span:first-child]:w-1 [&>span:first-child]:bg-white"
              />
               <Input
                id="win-rate-input"
                type="text"
                value={winRate}
                onChange={(e) => setWinRate(Number(e.target.value))}
                className="w-20 bg-gray-800 border-gray-600 text-white"
                />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <Label htmlFor="reward" className="text-left">
                REWARD (R)
                </Label>
                <Input
                id="reward"
                type="text"
                value={`1:${reward}`}
                onChange={handleRewardChange}
                className="bg-gray-800 border-gray-600 text-white"
                />
            </div>
            <div>
                <Label htmlFor="risk-per-trade" className="text-left">
                RISK PER TRADE (%)
                </Label>
                <Input
                id="risk-per-trade"
                value={riskPerTrade}
                onChange={handleRiskChange}
                className="bg-gray-800 border-gray-600 text-white"
                />
            </div>
          </div>
          <div className="text-center p-4 rounded-lg bg-gray-800">
            <p className="text-sm text-gray-400">PROBABILITY OF RUIN</p>
            <p className="text-3xl font-bold text-green-400">
              {probabilityOfRuin < 1 ? '< 1%' : `${probabilityOfRuin.toFixed(0)}%`}
            </p>
            <p className="text-xs text-gray-500 mt-2">
                Positive expectancy. Ensure consistent position sizing.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose} className="bg-gray-700 hover:bg-gray-600">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
