
'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { UserProfile } from '@/lib/types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, subDays, subMonths, startOfDay, endOfDay, eachDayOfInterval, eachMonthOfInterval, lastDayOfMonth } from 'date-fns';
import { Loader2, Users } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface NewUsersChartProps {
  users: UserProfile[];
  isLoading: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-3 shadow-sm">
          <p className="text-sm font-bold text-foreground">{label}</p>
          <div className="mt-2 space-y-1 text-sm">
            {payload.map((item: any) => (
              <div key={item.dataKey} className="flex items-center">
                <div
                  className="w-2 h-2 rounded-full mr-2"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-muted-foreground">{item.name}:</span>
                <span className="font-bold text-foreground ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
  
    return null;
  };

const NewUsersChart: React.FC<NewUsersChartProps> = ({ users, isLoading }) => {
  const [duration, setDuration] = useState('30days');

  const chartData = useMemo(() => {
    if (!users || users.length === 0) return [];
    
    const now = new Date();
    let startDate: Date;
    let interval: 'day' | 'month';

    switch (duration) {
      case '7days':
        startDate = subDays(now, 6);
        interval = 'day';
        break;
      case '12months':
        startDate = subMonths(now, 11);
        startDate.setDate(1);
        interval = 'month';
        break;
      case '30days':
      default:
        startDate = subDays(now, 29);
        interval = 'day';
        break;
    }
    
    const usersInPeriod = users.filter(user => {
      if (!user.createdAt) return false;
      const createdAtDate = user.createdAt instanceof Timestamp ? user.createdAt.toDate() : new Date(user.createdAt);
      return createdAtDate >= startOfDay(startDate);
    });

    if (interval === 'day') {
      const intervalDays = eachDayOfInterval({ start: startDate, end: now });
      const dailyCounts = intervalDays.reduce((acc, day) => {
        acc[format(day, 'yyyy-MM-dd')] = 0;
        return acc;
      }, {} as Record<string, number>);

      usersInPeriod.forEach(user => {
        const createdAtDate = user.createdAt instanceof Timestamp ? user.createdAt.toDate() : new Date(user.createdAt);
        const dayKey = format(createdAtDate, 'yyyy-MM-dd');
        if (dailyCounts.hasOwnProperty(dayKey)) {
          dailyCounts[dayKey]++;
        }
      });

      return Object.entries(dailyCounts).map(([date, count]) => ({
        date: format(new Date(date), 'MMM d'),
        'New Users': count
      }));
    } else { // month interval
        const intervalMonths = eachMonthOfInterval({ start: startDate, end: now });
        const monthlyCounts = intervalMonths.reduce((acc, month) => {
            acc[format(month, 'yyyy-MM')] = 0;
            return acc;
        }, {} as Record<string, number>);
        
        usersInPeriod.forEach(user => {
            const createdAtDate = user.createdAt instanceof Timestamp ? user.createdAt.toDate() : new Date(user.createdAt);
            const monthKey = format(createdAtDate, 'yyyy-MM');
            if (monthlyCounts.hasOwnProperty(monthKey)) {
                monthlyCounts[monthKey]++;
            }
        });
        
        return Object.entries(monthlyCounts).map(([date, count]) => ({
            date: format(new Date(date), 'MMM yyyy'),
            'New Users': count
        }));
    }
  }, [users, duration]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>New User Registrations</CardTitle>
          <CardDescription>Tracks the number of new users signing up over time.</CardDescription>
        </div>
        <Select value={duration} onValueChange={setDuration}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select duration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">Last 7 Days</SelectItem>
            <SelectItem value="30days">Last 30 Days</SelectItem>
            <SelectItem value="12months">Last 12 Months</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-80">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="New Users" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-80 text-muted-foreground">
            <Users className="h-12 w-12 mb-4" />
            <p>No new user data for this period.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NewUsersChart;
