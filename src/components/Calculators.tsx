import React, { useState } from 'react';
import { 
  Calculator, DollarSign, Percent, TrendingUp, TrendingDown, 
  Activity, Scale, PieChart, AlertTriangle, ArrowRight, 
  ChevronLeft, RefreshCw, Info, Coins, Layers,
  Target
} from 'lucide-react';

interface CalculatorsProps {}

type CalculatorType = 
  | 'risk' 
  | 'position' 
  | 'pnl' 
  | 'margin' 
  | 'rr' 
  | 'growth' 
  | 'drawdown' 
  | 'expectancy' 
  | 'cost'
  | 'pip';

const CALCULATORS = [
  { id: 'risk', title: 'Risk Calculator', desc: 'Determine exact risk per trade based on account %', icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  { id: 'position', title: 'Position Size', desc: 'Calculate lot size from fixed cash risk', icon: Layers, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'pip', title: 'Pip Value', desc: 'Calculate value per pip for your lot size', icon: Target, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
  { id: 'pnl', title: 'Profit & Loss', desc: 'Project potential wins, losses and breakeven', icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'margin', title: 'Margin Estimator', desc: 'Check leverage and required margin', icon: PieChart, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'rr', title: 'Risk : Reward', desc: 'Analyze trade setups and ratios', icon: Scale, color: 'text-teal-500', bg: 'bg-teal-500/10' },
  { id: 'growth', title: 'Equity Growth', desc: 'Compound interest and account forecasting', icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'drawdown', title: 'Drawdown Recovery', desc: 'Calculate gains needed to recover losses', icon: TrendingDown, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'expectancy', title: 'Expectancy', desc: 'Validate strategy profitability', icon: Activity, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  { id: 'cost', title: 'Trading Costs', desc: 'Estimate spread, swap, and commissions', icon: Coins, color: 'text-slate-500', bg: 'bg-slate-500/10' },
];

// --- HELPERS ---

// Mock exchange rates for estimation
const RATES: Record<string, number> = {
    'EURUSD': 1.0500,
    'GBPUSD': 1.2500,
    'USDJPY': 150.00,
    'XAUUSD': 2000.00,
    'US30': 34000.00,
    'BTCUSD': 45000.00
};

const getPipSize = (pair: string) => {
    if (pair.includes('JPY')) return 0.01;
    if (pair.includes('XAU') || pair.includes('US30') || pair.includes('BTC')) return 0.1; // Points vs Pips simplification
    return 0.0001;
};

// Returns Pip Value for 1 Standard Lot in USD
const calculateStandardPipValue = (pair: string) => {
    const rate = RATES[pair] || 1;
    if (pair.endsWith('USD')) return 10; // Standard for USD quote
    if (pair.endsWith('JPY')) return (1000 / rate); // 1000 JPY converted to USD
    // Fallback for others (simplified)
    return 10; 
};

const InputGroup = ({ label, value, onChange, prefix, suffix, type = "number", step }: any) => (
  <div className="flex-1 min-w-[140px]">
    <label className="text-[10px] font-bold uppercase opacity-50 mb-1.5 block">{label}</label>
    <div className={`flex items-center px-4 py-3 rounded-xl border focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all bg-background border-border`}>
      {prefix && <span className="opacity-50 mr-2 font-medium">{prefix}</span>}
      <input 
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        step={step}
        className={`bg-transparent outline-none w-full font-mono font-medium text-sm text-foreground`}
      />
      {suffix && <span className="opacity-50 ml-2 font-medium text-xs">{suffix}</span>}
    </div>
  </div>
);

const SelectGroup = ({ label, value, onChange, options }: any) => (
    <div className="flex-1 min-w-[140px]">
        <label className="text-[10px] font-bold uppercase opacity-50 mb-1.5 block">{label}</label>
        <div className={`relative px-4 py-3 rounded-xl border focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all bg-background border-border`}>
             <select 
                value={value} 
                onChange={(e) => onChange(e.target.value)}
                className={`w-full bg-transparent outline-none text-sm font-medium appearance-none text-foreground`}
             >
                 {options.map((opt: string) => (
                     <option key={opt} value={opt} className='bg-background text-foreground'>{opt}</option>
                 ))}
             </select>
             <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                 <ChevronLeft size={14} className="-rotate-90" />
             </div>
        </div>
    </div>
);

const ResultCard = ({ label, value, subValue, colorClass = "text-indigo-500" }: any) => (
    <div className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center h-full bg-card border-border shadow-sm`}>
        <span className="text-[10px] font-bold uppercase opacity-50 mb-1">{label}</span>
        <div className={`text-2xl font-black font-mono tracking-tight ${colorClass}`}>
            {value}
        </div>
        {subValue && <div className="text-xs opacity-60 mt-1 font-medium">{subValue}</div>}
    </div>
);

// --- SUB-CALCULATORS ---

const RiskCalc = () => {
    const [balance, setBalance] = useState(10000);
    const [riskPercent, setRiskPercent] = useState(1);
    const [stopLoss, setStopLoss] = useState(10);
    const [pair, setPair] = useState('EURUSD');

    const pipValStandard = calculateStandardPipValue(pair);
    const riskAmount = balance * (riskPercent / 100);
    const lotSize = stopLoss > 0 ? riskAmount / (stopLoss * pipValStandard) : 0;
    const riskWarning = riskPercent > 2 ? 'High Risk' : riskPercent > 5 ? 'Extreme Risk' : null;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <InputGroup label="Account Balance" value={balance} onChange={setBalance} prefix="$" />
                 <InputGroup label="Risk Percentage" value={riskPercent} onChange={setRiskPercent} suffix="%" />
                 <InputGroup label="Stop Loss" value={stopLoss} onChange={setStopLoss} suffix="pips" />
                 <SelectGroup label="Currency Pair" value={pair} onChange={setPair} options={Object.keys(RATES)} />
             </div>
             {riskWarning && (
                 <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-bold flex items-center gap-2">
                     <AlertTriangle size={14} /> {riskWarning}: You are risking ${riskAmount.toFixed(0)}
                 </div>
             )}
             <div className="grid grid-cols-2 gap-4">
                 <ResultCard label="Max Risk Amount" value={`${riskAmount.toFixed(2)}`} colorClass="text-rose-500" />
                 <ResultCard label="Position Size" value={`${lotSize.toFixed(2)} Lots`} subValue={`${(lotSize * 100000).toLocaleString()} Units`} />
             </div>
        </div>
    );
};

const PositionCalc = () => {
    const [riskAmount, setRiskAmount] = useState(100);
    const [stopLoss, setStopLoss] = useState(20);
    const [pair, setPair] = useState('EURUSD');

    const pipValStandard = calculateStandardPipValue(pair);
    const lotSize = stopLoss > 0 ? riskAmount / (stopLoss * pipValStandard) : 0;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <InputGroup label="Risk Amount (Cash)" value={riskAmount} onChange={setRiskAmount} prefix="$" />
                 <InputGroup label="Stop Loss" value={stopLoss} onChange={setStopLoss} suffix="pips" />
                 <SelectGroup label="Currency Pair" value={pair} onChange={setPair} options={Object.keys(RATES)} />
             </div>
             <div className="grid grid-cols-2 gap-4">
                 <ResultCard label="Standard Lots" value={lotSize.toFixed(2)} subValue="1.00 = 100k Units" colorClass="text-blue-500" />
                 <ResultCard label="Mini Lots" value={(lotSize * 10).toFixed(2)} subValue="0.10 = 10k Units" />
             </div>
        </div>
    );
};

const PipValueCalc = () => {
    const [pair, setPair] = useState('EURUSD');
    const [lots, setLots] = useState(1.0);

    const onePipVal = calculateStandardPipValue(pair) * lots;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <SelectGroup label="Currency Pair" value={pair} onChange={setPair} options={Object.keys(RATES)} />
                 <InputGroup label="Lot Size" value={lots} onChange={setLots} />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <ResultCard label="Value per 1 Pip" value={`${onePipVal.toFixed(2)}`} colorClass="text-cyan-500" />
                <ResultCard label="Value per 10 Pips" value={`${(onePipVal * 10).toFixed(2)}`} />
                <ResultCard label="Value per 50 Pips" value={`${(onePipVal * 50).toFixed(2)}`} />
            </div>
        </div>
    );
};

const PnLCalc = () => {
    const [pair, setPair] = useState('EURUSD');
    const [lots, setLots] = useState(1.0);
    const [entry, setEntry] = useState(1.0500);
    const [exit, setExit] = useState(1.0550);
    const [direction, setDirection] = useState('Long');

    const pipSize = getPipSize(pair);
    const pipValStandard = calculateStandardPipValue(pair);
    
    // Logic
    const pipsDiff = (exit - entry) / pipSize;
    const pipsGained = direction === 'Long' ? pipsDiff : -pipsDiff;
    const pnl = pipsGained * pipValStandard * lots;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <SelectGroup label="Pair" value={pair} onChange={setPair} options={Object.keys(RATES)} />
                <SelectGroup label="Direction" value={direction} onChange={setDirection} options={['Long', 'Short']} />
                <InputGroup label="Lot Size" value={lots} onChange={setLots} />
                <div className="hidden md:block"></div> {/* Spacer */}
                
                <InputGroup label="Entry Price" value={entry} onChange={setEntry} step={pipSize} />
                <InputGroup label="Exit Price" value={exit} onChange={setExit} step={pipSize} />
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <ResultCard 
                    label="Pips" 
                    value={`${pipsGained > 0 ? '+' : ''}${pipsGained.toFixed(1)}`} 
                    colorClass={pipsGained >= 0 ? 'text-emerald-500' : 'text-rose-500'} 
                 />
                 <ResultCard 
                    label="Profit / Loss" 
                    value={`${pnl.toFixed(2)}`} 
                    colorClass={pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'} 
                 />
            </div>
        </div>
    );
};

const MarginCalc = () => {
    const [pair, setPair] = useState('EURUSD');
    const [lots, setLots] = useState(1.0);
    const [leverage, setLeverage] = useState(500);
    
    const price = RATES[pair] || 1;
    // Standard contract size is 100,000 units of base currency
    // If pair is EURUSD, base is EUR. 1 Lot = 100,000 EUR.
    // Convert 100,000 EUR to USD = 100,000 * Price
    // Required Margin = (Contract Size * Price) / Leverage
    
    // For pairs where USD is base (USDJPY), 1 lot = 100,000 USD. Price is 1 (conceptually for margin in USD account).
    // Let's approximate: Margin in USD = (100,000 * lots * (Base==USD ? 1 : price)) / leverage
    // Simple heuristic:
    const baseIsUSD = pair.startsWith('USD');
    const margin = (100000 * lots * (baseIsUSD ? 1 : price)) / leverage;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <SelectGroup label="Pair" value={pair} onChange={setPair} options={Object.keys(RATES)} />
                 <InputGroup label="Lot Size" value={lots} onChange={setLots} />
                 <SelectGroup label="Leverage" value={leverage} onChange={setLeverage} options={[100, 200, 400, 500, 1000]} />
             </div>
             
             <div className="p-4 rounded-xl border bg-purple-500/5 border-purple-500/20 text-center">
                 <div className="text-xs font-bold uppercase opacity-50 mb-2">Required Margin (Approx)</div>
                 <div className="text-4xl font-black font-mono text-purple-500">${margin.toFixed(2)}</div>
                 <div className="text-xs opacity-50 mt-2">Assuming USD Account</div>
             </div>
        </div>
    );
};

const ExpectancyCalc = () => {
    const [winRate, setWinRate] = useState(50);
    const [avgWin, setAvgWin] = useState(500);
    const [avgLoss, setAvgLoss] = useState(250);

    const winProb = winRate / 100;
    const lossProb = (100 - winRate) / 100;
    const expectancy = (winProb * avgWin) - (lossProb * avgLoss);
    const rMultiple = avgLoss > 0 ? avgWin / avgLoss : 0;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <InputGroup label="Win Rate %" value={winRate} onChange={setWinRate} suffix="%" />
                 <InputGroup label="Average Win" value={avgWin} onChange={setAvgWin} prefix="$" />
                 <InputGroup label="Average Loss" value={avgLoss} onChange={setAvgLoss} prefix="$" />
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                 <ResultCard 
                    label="Expectancy (Per Trade)" 
                    value={`${expectancy.toFixed(2)}`} 
                    colorClass={expectancy > 0 ? 'text-emerald-500' : 'text-rose-500'}
                 />
                 <ResultCard 
                    label="Reward : Risk Ratio" 
                    value={`1 : ${rMultiple.toFixed(2)}`} 
                    subValue={rMultiple > 1.5 ? "Healthy Ratio" : "Needs Improvement"}
                 />
             </div>
        </div>
    );
};

const CostCalc = () => {
    const [lots, setLots] = useState(1.0);
    const [spread, setSpread] = useState(1.5); // pips
    const [comm, setComm] = useState(7.0); // $ per lot round turn
    const [swap, setSwap] = useState(0); // $ total

    const pipVal = 10; // Approx standard
    const spreadCost = spread * pipVal * lots;
    const commCost = comm * lots;
    const totalCost = spreadCost + commCost + Number(swap);

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <InputGroup label="Lot Size" value={lots} onChange={setLots} />
                 <InputGroup label="Spread (Pips)" value={spread} onChange={setSpread} />
                 <InputGroup label="Comm ($/Lot)" value={comm} onChange={setComm} />
                 <InputGroup label="Swap ($)" value={swap} onChange={setSwap} />
             </div>
             
             <div className="p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden bg-slate-500/5 border-slate-500/20">
                 <div className="relative z-10 flex-1 w-full grid grid-cols-3 gap-4 text-center">
                     <div>
                         <div className="text-[10px] uppercase font-bold opacity-50">Spread</div>
                         <div className="font-mono font-bold">${spreadCost.toFixed(2)}</div>
                     </div>
                     <div>
                         <div className="text-[10px] uppercase font-bold opacity-50">Comm</div>
                         <div className="font-mono font-bold">${commCost.toFixed(2)}</div>
                     </div>
                     <div>
                         <div className="text-[10px] uppercase font-bold opacity-50">Swap</div>
                         <div className="font-mono font-bold">${Number(swap).toFixed(2)}</div>
                     </div>
                 </div>
                 <div className="w-px h-12 bg-current opacity-20 hidden md:block" />
                 <div className="relative z-10 text-center md:text-right min-w-[120px]">
                      <div className="text-xs uppercase font-bold opacity-50 mb-1">Total Cost</div>
                      <div className="text-3xl font-black text-slate-500 font-mono">${totalCost.toFixed(2)}</div>
                 </div>
             </div>
        </div>
    );
};

const GrowthCalc = () => {
    const [startBalance, setStartBalance] = useState(5000);
    const [monthlyReturn, setMonthlyReturn] = useState(5);
    const [months, setMonths] = useState(12);

    const data = [];
    let current = startBalance;
    for(let i=0; i<=months; i++) {
        data.push(current);
        current = current * (1 + (monthlyReturn/100));
    }
    const final = data[data.length-1];
    const profit = final - startBalance;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputGroup label="Starting Balance" value={startBalance} onChange={setStartBalance} prefix="$" />
                <InputGroup label="Monthly Return" value={monthlyReturn} onChange={setMonthlyReturn} suffix="%" />
                <InputGroup label="Duration" value={months} onChange={setMonths} suffix="Months" />
            </div>

            <div className="h-32 flex items-end gap-1 pb-4 border-b border-dashed border-gray-500/20">
                {data.map((val, i) => {
                     const height = (val / final) * 100;
                     return (
                         <div key={i} className="flex-1 bg-amber-500/20 hover:bg-amber-500 rounded-t-sm transition-all relative group" style={{ height: `${height}%` }}>
                             <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10">
                                 Mo {i}: ${Math.round(val).toLocaleString()}
                             </div>
                         </div>
                     )
                })}
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <ResultCard label="Projected Balance" value={`${Math.round(final).toLocaleString()}`} colorClass="text-amber-500" />
                 <ResultCard label="Total Profit" value={`+${Math.round(profit).toLocaleString()}`} subValue={`${((profit/startBalance)*100).toFixed(0)}% Gain`} />
            </div>
        </div>
    )
}

const DrawdownCalc = () => {
    const [drawdown, setDrawdown] = useState(20);
    const recovery = (drawdown / (100 - drawdown)) * 100;

    return (
        <div className="space-y-8 animate-in slide-in-from-right-4 max-w-xl mx-auto text-center">
            <div className="space-y-4">
                <label className="text-xs font-bold uppercase opacity-50">Current Drawdown</label>
                <div className="flex items-center justify-center gap-4">
                    <span className="text-xl font-bold">0%</span>
                    <input 
                        type="range" min="1" max="95" step="1" 
                        value={drawdown} 
                        onChange={(e) => setDrawdown(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                    <span className="text-xl font-bold">95%</span>
                </div>
                <div className={`text-3xl font-black text-foreground`}>{drawdown}%</div>
            </div>

            <div className={`p-8 rounded-3xl border flex flex-col items-center gap-4 bg-card border-border`}>
                <div className="p-4 rounded-full bg-orange-500/10 text-orange-500">
                    <RefreshCw size={32} />
                </div>
                <div>
                    <h3 className="text-lg font-bold">Recovery Required</h3>
                    <p className="text-xs opacity-50">Gain needed to get back to breakeven</p>
                </div>
                <div className="text-5xl font-black text-orange-500 tracking-tighter">
                    {recovery.toFixed(1)}%
                </div>
            </div>
            
            <p className="text-xs opacity-50 italic">
                "Losses work geometrically against you. A 50% loss requires a 100% gain to recover."
            </p>
        </div>
    )
}

const RRCalc = () => {
    const [entry, setEntry] = useState(1.0500);
    const [sl, setSl] = useState(1.0480);
    const [tp, setTp] = useState(1.0550);

    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp - entry);
    const rr = risk > 0 ? reward / risk : 0;

    return (
        <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="grid grid-cols-3 gap-4">
                 <InputGroup label="Entry Price" value={entry} onChange={setEntry} step="0.0001" />
                 <InputGroup label="Stop Loss" value={sl} onChange={setSl} step="0.0001" />
                 <InputGroup label="Take Profit" value={tp} onChange={setTp} step="0.0001" />
             </div>

             <div className="flex items-center gap-4">
                 <div className={`flex-1 p-6 rounded-2xl border text-center bg-card border-border`}>
                     <span className="text-xs font-bold uppercase opacity-50 block mb-2">Risk (Pips)</span>
                     <span className="text-2xl font-mono font-bold text-rose-500">{(risk * 10000).toFixed(1)}</span>
                 </div>
                 <div className="text-2xl font-black text-indigo-500 opacity-20">VS</div>
                 <div className={`flex-1 p-6 rounded-2xl border text-center bg-card border-border`}>
                     <span className="text-xs font-bold uppercase opacity-50 block mb-2">Reward (Pips)</span>
                     <span className="text-2xl font-mono font-bold text-emerald-500">{(reward * 10000).toFixed(1)}</span>
                 </div>
             </div>

             <div className="p-4 rounded-xl border flex items-center justify-between text-center bg-teal-500/5 border-teal-500/20">
                 <div>
                     <div className="text-xs font-bold uppercase opacity-50 mb-1">Risk : Reward Ratio</div>
                     <div className="text-3xl font-black font-mono text-teal-500">1 : {rr.toFixed(2)}</div>
                 </div>
                 <div className="opacity-50">
                     <Scale size={32} />
                 </div>
             </div>
        </div>
    );
};


const CalculatorScreen = ({ type }: { type: CalculatorType; }) => {
  switch (type) {
    case 'risk': return <RiskCalc />;
    case 'position': return <PositionCalc />;
    case 'pip': return <PipValueCalc />;
    case 'pnl': return <PnLCalc />;
    case 'margin': return <MarginCalc />;
    case 'rr': return <RRCalc />;
    case 'growth': return <GrowthCalc />;
    case 'drawdown': return <DrawdownCalc />;
    case 'expectancy': return <ExpectancyCalc />;
    case 'cost': return <CostCalc />;
    default: return null;
  }
};


export const Calculators = ({}: CalculatorsProps) => {
  const [selectedCalc, setSelectedCalc] = useState<CalculatorType | null>('risk');

  const CurrentIcon = selectedCalc 
    ? CALCULATORS.find(c => c.id === selectedCalc)?.icon || Calculator
    : Calculator;

  return (
    <div className={`min-h-screen flex flex-col md:flex-row p-4 sm:p-6 lg:p-8 transition-colors bg-background text-foreground`}>
      {/* Sidebar / Calculator Selector */}
      <div className={`w-full md:w-80 flex-shrink-0 mb-8 md:mb-0 md:mr-8 p-4 md:p-6 rounded-3xl border bg-card border-border shadow-lg`}>
        <h2 className="text-xl md:text-2xl font-bold mb-6 flex items-center gap-3">
          <Calculator size={24} className="text-indigo-500" /> Trading Calculators
        </h2>
        <p className="text-sm opacity-75 mb-6">
          A suite of essential tools for risk management, position sizing, and strategy analysis.
        </p>

        <nav className="space-y-3">
          {CALCULATORS.map((calc) => (
            <button
              key={calc.id}
              onClick={() => setSelectedCalc(calc.id as CalculatorType)}
              className={`flex items-center w-full p-3 rounded-xl transition-all duration-200 
                ${selectedCalc === calc.id 
                  ? `bg-indigo-500 text-white shadow-lg ${calc.bg}` 
                  : `opacity-75 hover:opacity-100 hover:bg-muted`
                }`}
            >
              <calc.icon size={18} className={`mr-3 ${selectedCalc === calc.id ? 'text-white' : calc.color}`} />
              <div className="text-sm font-semibold text-left flex-1">{calc.title}</div>
              {selectedCalc === calc.id && <ArrowRight size={16} className="text-white" />}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content / Calculator Display */}
      <div className={`flex-1 p-4 md:p-8 rounded-3xl border bg-card border-border shadow-lg`}>
        {selectedCalc ? (
          <>
            <div className="flex items-center mb-6 gap-3">
              <CurrentIcon size={28} className={`text-indigo-500`} />
              <div>
                <h3 className="text-2xl font-bold tracking-tight">
                  {CALCULATORS.find(c => c.id === selectedCalc)?.title}
                </h3>
                <p className="text-sm opacity-75">
                  {CALCULATORS.find(c => c.id === selectedCalc)?.desc}
                </p>
              </div>
            </div>
            <CalculatorScreen type={selectedCalc} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
            <Calculator size={64} />
            <p className="mt-4 text-lg font-medium">Select a calculator from the sidebar</p>
          </div>
        )}
      </div>
    </div>
  );
};