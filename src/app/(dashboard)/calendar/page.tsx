
'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useFirebase, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { calculatePnL, formatCurrency } from '@/lib/trading-utils';
import { Trade, UserProfile } from '@/lib/types';
import { InfoCircledIcon, ChevronLeftIcon, ChevronRightIcon, ReloadIcon } from '@radix-ui/react-icons';
import { Timestamp, FirestoreDataConverter, DocumentData } from 'firebase/firestore';
import { getUserTradesQuery, getUserProfileDocRef } from '@/lib/firebase/firestore-service';
import DayTradesDrawer from '@/components/DayTradesDrawer';
import MonthSummaryDrawer from '@/components/MonthSummaryDrawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface DayData {
  day: number;
  pnl?: number;
  tradesCount?: number;
  trades: Trade[];
  isToday?: boolean;
}

export default function Calendar() {
  const { firestore, user } = useFirebase();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<{ day: number, trades: Trade[] } | null>(null);
  const [showMonthSummary, setShowMonthSummary] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const isMobile = useIsMobile();

  const tradesQuery = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return getUserTradesQuery(firestore, user.uid);
  }, [firestore, user?.uid]);

  const { data: trades, isLoading: loadingTrades } = useCollection<Trade>(tradesQuery);
  
  const profileDocRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return getUserProfileDocRef(firestore, user.uid);
  }, [firestore, user?.uid]);
  const { data: profile, isLoading: loadingProfile } = useDoc<UserProfile>(profileDocRef);
  
  const currency = profile?.currency || 'USD';
  const isLoading = loadingTrades || loadingProfile;

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Calculate calendar data for current month
  const calendarData = useMemo(() => {
    if (!trades) return [];

    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    const firstDayOfGrid = new Date(firstDayOfMonth);
    firstDayOfGrid.setDate(firstDayOfGrid.getDate() - firstDayOfMonth.getDay());
    
    const calendarDays: (DayData | null)[] = [];

    for (let i = 0; i < 42; i++) {
        const day = new Date(firstDayOfGrid);
        day.setDate(day.getDate() + i);

        if (day.getMonth() !== currentMonth) {
            calendarDays.push(null);
            continue;
        }

        const dayTrades = trades.filter(trade => {
            const tradeDate = trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime);
            return tradeDate.getFullYear() === day.getFullYear() &&
                   tradeDate.getMonth() === day.getMonth() &&
                   tradeDate.getDate() === day.getDate();
        });

        const totalPnL = dayTrades.reduce((sum, trade) => sum + calculatePnL(trade), 0);
        const isToday = day.toDateString() === new Date().toDateString();

        calendarDays.push({
            day: day.getDate(),
            pnl: dayTrades.length > 0 ? totalPnL : undefined,
            tradesCount: dayTrades.length > 0 ? dayTrades.length : undefined,
            trades: dayTrades,
            isToday,
        });
    }

    return calendarDays;
  }, [trades, currentMonth, currentYear]);

  const monthlyTrades = useMemo(() => {
    if (!trades) return [];
    return trades.filter(trade => {
        const tradeDate = trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime);
        return tradeDate.getMonth() === currentMonth && tradeDate.getFullYear() === currentYear;
    });
  }, [trades, currentMonth, currentYear]);

  // Generate mini calendar data for adjacent months
  const getMiniCalendarData = (monthOffset: number) => {
    const targetDate = new Date(currentYear, currentMonth + monthOffset, 1);
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();

    if (!trades) return [];

    const firstDayOfMonth = new Date(targetYear, targetMonth, 1).getDay();
    const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();

    const monthTrades = trades.filter(trade => {
      const tradeDate = trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime);
      return tradeDate.getMonth() === targetMonth && tradeDate.getFullYear() === targetYear;
    });

    const miniDays: (number | 'profit' | 'loss' | 'empty')[] = Array(firstDayOfMonth).fill('empty');

    for (let day = 1; day <= daysInMonth; day++) {
      const dayTrades = monthTrades.filter(trade => {
        const tradeDate = trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime);
        return tradeDate.getDate() === day;
      });

      if (dayTrades.length === 0) {
        miniDays.push(day);
      } else {
        const totalPnL = dayTrades.reduce((sum, trade) => sum + calculatePnL(trade), 0);
        miniDays.push(totalPnL >= 0 ? 'profit' : 'loss');
      }
    }
    return miniDays;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
    setShowMonthSummary(true);
  };
  
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
  }
  
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  }

  const handleTouchEnd = () => {
    if (!isMobile) return;
    const swipeDistance = touchStartX.current - touchEndX.current;
    if (Math.abs(swipeDistance) > 50) { // Minimum swipe distance
      if (swipeDistance > 0) {
        navigateMonth('next'); // Swipe left
      } else {
        navigateMonth('prev'); // Swipe right
      }
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  }

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const renderCalendarDay = (dayData: DayData | null, index: number) => {
    const isSunday = index % 7 === 0;
    const isSaturday = index % 7 === 6;
    
    if (!dayData) {
      return (
        <div key={index} className="border border-border rounded-lg h-32 bg-muted/20"></div>
      );
    }

    const isProfit = dayData.pnl !== undefined && dayData.pnl >= 0;
    const isLoss = dayData.pnl !== undefined && dayData.pnl < 0;

    return (
      <div
        key={index}
        className={cn(`border border-border rounded-lg p-2 flex flex-col h-32 relative`,
          isProfit ? 'bg-success/20' : isLoss ? 'bg-destructive/20' : 'bg-card',
          dayData.tradesCount && dayData.tradesCount > 0 ? 'cursor-pointer hover:border-primary' : '',
          isMobile && isSunday && 'rounded-l-none',
          isMobile && isSaturday && 'rounded-r-none'
        )}
        onClick={() => dayData.tradesCount && dayData.tradesCount > 0 && setSelectedDay({day: dayData.day, trades: dayData.trades})}
      >
        <span className={`text-sm font-medium ${dayData.isToday ? 'text-primary' : 'text-muted-foreground'}`}>{dayData.day}</span>
        {dayData.pnl !== undefined && (
          <div className="text-center flex-1 flex flex-col justify-center">
            <p className={`font-bold text-base ${
              isProfit ? 'text-success' : 'text-destructive'
            }`}>
              {formatCurrency(dayData.pnl, currency, isMobile ? 0 : 2)}
            </p>
            <p className="text-xs text-muted-foreground">{dayData.tradesCount} trades</p>
          </div>
        )}
        {dayData.isToday && (
          <span className="bg-primary text-primary-foreground text-xs font-bold rounded-full w-2 h-2 absolute top-2 right-2"></span>
        )}
      </div>
    );
  };

  const renderMiniCalendarDay = (day: number | 'empty' | 'profit' | 'loss', index: number, monthOffset: number) => {
    if (day === 'empty') {
      return (
        <div key={index} className="w-full h-6"></div>
      );
    }
    
    const targetDate = new Date(currentYear, currentMonth + monthOffset, 1);
    const dayOfMonth = index - new Date(targetDate.getFullYear(), targetDate.getMonth(), 1).getDay() +1;


    let className = "w-full h-6 flex items-center justify-center rounded-sm text-xs ";
    let content: React.ReactNode = typeof day === 'number' ? day : dayOfMonth;

    if (day === 'profit') {
      className += "bg-success/30 text-success-foreground";
      content = <div className="w-full h-full flex items-center justify-center rounded-sm">{dayOfMonth}</div>;
    } else if (day === 'loss') {
      className += "bg-destructive/30 text-destructive-foreground";
      content = <div className="w-full h-full flex items-center justify-center rounded-sm">{dayOfMonth}</div>;
    } else {
      className += "text-muted-foreground";
    }

    return (
      <div key={index} className={className}>
        {content}
      </div>
    );
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
          <ReloadIcon className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const gridTemplateColumns = isMobile ? "0.3fr repeat(5, 1fr) 0.3fr" : "repeat(7, 1fr)";

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-semibold text-foreground">
                {monthNames[currentMonth]} {currentYear}
            </h1>
            {!isMobile && (
              <>
                <Button variant="outline" size="icon" onClick={() => navigateMonth('prev')}>
                    <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => navigateMonth('next')}>
                    <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button variant="ghost" onClick={goToToday}>
                Today
            </Button>
        </div>
        <Button variant="ghost" size="icon">
          <InfoCircledIcon className="h-5 w-5 text-muted-foreground" />
        </Button>
      </div>

      <div 
        className="bg-card px-0 sm:px-6 py-6 rounded-lg shadow-sm mb-8"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="grid grid-cols-7 text-center mb-2" style={{ gridTemplateColumns }}>
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="text-xs font-semibold text-muted-foreground py-2">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2" style={{ gridTemplateColumns }}>
          {calendarData.map((dayData, index) => renderCalendarDay(dayData, index))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => {
            const monthOffset = i + 1;
            const targetDate = new Date(currentYear, currentMonth + monthOffset, 1);
            const monthName = monthNames[targetDate.getMonth()];
            const year = targetDate.getFullYear();

            return (
                <div key={i} className="bg-card p-4 rounded-lg shadow-sm">
                    <h3 className="font-semibold text-foreground mb-3 text-center">
                        {monthName} {year}
                    </h3>
                    <div className="grid grid-cols-7 gap-1 text-xs text-center" style={{ gridTemplateColumns }}>
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                            <div key={`${day}-${index}`} className="text-muted-foreground w-full h-6 flex items-center justify-center">{day}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-xs text-center" style={{ gridTemplateColumns }}>
                        {getMiniCalendarData(monthOffset).map((day, index) => renderMiniCalendarDay(day, index, monthOffset))}
                    </div>
                </div>
            )
        })}
      </div>

      {selectedDay && (
          <DayTradesDrawer 
            isOpen={!!selectedDay}
            onClose={() => setSelectedDay(null)}
            trades={selectedDay.trades}
            day={selectedDay.day}
            month={currentMonth}
            year={currentYear}
            currency={currency}
          />
      )}
      
      <MonthSummaryDrawer
        isOpen={showMonthSummary}
        onClose={() => setShowMonthSummary(false)}
        trades={monthlyTrades}
        month={currentMonth}
        year={currentYear}
        currency={currency}
      />

    </>
  );
}
