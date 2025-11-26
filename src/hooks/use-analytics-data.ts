
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Trade, UserProfile } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { getUserTradesQuery, getUserProfileDocRef, timeframes } from '@/lib/firebase/firestore-service';
import { useFirebase } from '@/firebase';
import { useUserStatsStore } from '@/store/user-stats';
import { useUserDataStore } from '@/store/useUserDataStore';

export const useAnalyticsData = () => {
  const { profile, trades: allTrades, isLoading: dataLoading, error } = useUserDataStore();
  const [strategyFilter, setStrategyFilter] = useState<string>('all');
  const [pairFilter, setPairFilter] = useState<string>('all');
  const [timeframeFilter, setTimeframeFilter] = useState<string>('ALL');
  const { setTrades, calculateMetrics } = useUserStatsStore();

  const currency = profile?.currency || 'USD';

  const filteredTrades = useMemo(() => {
    if (!allTrades) return [];
    const now = new Date();
    return allTrades.filter((trade: Trade) => {
        const matchesStrategy = strategyFilter === 'all' || trade.tradingStrategy === strategyFilter;
        const matchesPair = pairFilter === 'all' || trade.currencyPair === pairFilter;
        const tradeTime = trade.dateTime instanceof Timestamp ? trade.dateTime.toMillis() : new Date(trade.dateTime).getTime();
        const matchesTimeframe = timeframeFilter === 'ALL' || (now.getTime() - tradeTime) <= (timeframes[timeframeFilter] || 0);
        return matchesStrategy && matchesPair && matchesTimeframe;
    });
  }, [allTrades, strategyFilter, pairFilter, timeframeFilter]);

  useEffect(() => {
    if (profile) {
      setTrades(filteredTrades);
      calculateMetrics(profile.accountBalance);
    }
  }, [filteredTrades, setTrades, calculateMetrics, profile]);
  
  const uniqueStrategies = useMemo(() => allTrades ? Array.from(new Set(allTrades.map((t: Trade) => t.tradingStrategy).filter(Boolean))) : [], [allTrades]);
  const uniquePairs = useMemo(() => allTrades ? Array.from(new Set(allTrades.map((t: Trade) => t.currencyPair))) : [], [allTrades]);

  return {
    trades: allTrades,
    currency,
    filteredTrades,
    uniqueStrategies,
    uniquePairs,
    isLoading: dataLoading,
    error,
    filters: {
      strategyFilter,
      pairFilter,
      timeframeFilter,
    },
    setters: {
      setStrategyFilter,
      setPairFilter,
      setTimeframeFilter,
    },
  };
};
