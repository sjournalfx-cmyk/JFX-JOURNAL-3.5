
import { create } from 'zustand';
import { Trade, PerformanceMetrics } from '@/lib/types';
import {
    calculatePerformanceMetrics, getDefaultPerformanceMetrics
} from '@/lib/trading-utils';

interface UserStatsState {
  trades: Trade[];
  metrics: PerformanceMetrics | null;
  setTrades: (trades: Trade[]) => void;
  calculateMetrics: (initialBalance?: number) => void;
}

export const useUserStatsStore = create<UserStatsState>((set, get) => ({
  trades: [],
  metrics: null,
  setTrades: (trades) => set({ trades }),
  calculateMetrics: (initialBalance) => {
    const trades = get().trades;
    if (!trades || trades.length === 0) {
        set({ metrics: getDefaultPerformanceMetrics() });
        return;
    }

    const metrics = calculatePerformanceMetrics(trades, initialBalance);
    
    set({ metrics });
  },
}));
