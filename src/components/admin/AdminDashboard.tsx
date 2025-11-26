
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users, Clock, RefreshCw, Megaphone, MessageSquare, BarChart2, CheckCircle, Activity, UserCheck, Crown } from 'lucide-react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { getAllUsersQuery } from '@/lib/firebase/trading-service';
import UserTable from './UserTable';
import { Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CreateAnnouncementForm from './CreateAnnouncementForm';
import FeedbackManagement from './FeedbackManagement';
import FeatureUsageAnalytics from './FeatureUsageAnalytics';
import { getAnnouncementsQuery, getFeedbackQuery, getAllTrades, getFeatureUsageQuery } from '@/lib/firebase/admin-service';
import { Trade, UserProfile, Announcement, Feedback, FeatureUsage } from '@/lib/types';
import { differenceInHours } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import NewUsersChart from './NewUsersChart';


const StatCard = ({ title, value, icon, description }: { title: string; value: string; icon: React.ReactNode, description: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

export default function AdminDashboard() {
  const { firestore } = useFirebase();
  const [allTrades, setAllTrades] = useState<Trade[]>([]);
  const [tradesLoading, setTradesLoading] = useState(true);

  const allUsersQuery = useMemoFirebase(() => firestore ? getAllUsersQuery(firestore) : null, [firestore]);
  const announcementsQuery = useMemoFirebase(() => firestore ? getAnnouncementsQuery(firestore) : null, [firestore]);
  const feedbackQuery = useMemoFirebase(() => firestore ? getFeedbackQuery(firestore) : null, [firestore]);
  const featureUsageQuery = useMemoFirebase(() => firestore ? getFeatureUsageQuery(firestore) : null, [firestore]);


  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useCollection<UserProfile>(allUsersQuery);
  const { data: announcements, isLoading: announcementsLoading, refetch: refetchAnnouncements } = useCollection<Announcement>(announcementsQuery);
  const { data: feedback, isLoading: feedbackLoading, refetch: refetchFeedback } = useCollection<Feedback>(feedbackQuery);
  const { data: featureUsage, isLoading: featureUsageLoading, refetch: refetchFeatureUsage } = useCollection<FeatureUsage>(featureUsageQuery);
  
  const fetchAllTrades = useCallback(async () => {
    if (!firestore) return;
    setTradesLoading(true);
    const trades = await getAllTrades(firestore);
    setAllTrades(trades);
    setTradesLoading(false);
  }, [firestore]);

  useEffect(() => {
    if (firestore) {
      fetchAllTrades();
    }
  }, [firestore, fetchAllTrades]);


  const isLoading = usersLoading || announcementsLoading || feedbackLoading || tradesLoading || featureUsageLoading;

  const { freeUsers, proUsers, premiumUsers, totalUsersCount } = useMemo(() => {
    if (!users) return { freeUsers: 0, proUsers: 0, premiumUsers: 0, totalUsersCount: 0 };
    return {
      freeUsers: users.filter(u => u.plan === 'free' || !u.plan).length,
      proUsers: users.filter(u => u.plan === 'pro').length,
      premiumUsers: users.filter(u => u.plan === 'premium').length,
      totalUsersCount: users.length
    };
  }, [users]);

  const platformWinRate = useMemo(() => {
    if (!allTrades || allTrades.length === 0) return '0%';
    const winningTrades = allTrades.filter(t => (t.pnl || 0) > 0).length;
    return `${((winningTrades / allTrades.length) * 100).toFixed(1)}%`;
  }, [allTrades]);
  
  const recentLogins = useMemo(() => {
      if (!users) return 0;
      const now = new Date();
      return users.filter(user => {
          if (!user.lastLogin) return false;
          const lastLoginDate = user.lastLogin instanceof Timestamp ? user.lastLogin.toDate() : new Date(user.lastLogin);
          return differenceInHours(now, lastLoginDate) <= 24;
      }).length;
  }, [users]);


  const stats = {
    totalUsers: totalUsersCount.toLocaleString(),
    publishedAnnouncements: announcements?.filter(a => a.status === 'published').length.toLocaleString() || '0',
    pendingFeedback: feedback?.filter(f => f.status === 'pending').length.toLocaleString() || '0',
    totalTrades: allTrades.length.toLocaleString(),
    recentLogins: recentLogins.toLocaleString(),
  };

  const handleRefresh = useCallback(() => {
    refetchUsers();
    refetchAnnouncements();
    refetchFeedback();
    fetchAllTrades();
    refetchFeatureUsage();
  }, [refetchUsers, refetchAnnouncements, refetchFeedback, fetchAllTrades, refetchFeatureUsage]);

  return (
    <div>
        <div className="flex justify-end mb-4">
            <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh Data
            </Button>
        </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          description="+20.1% from last month"
        />
        <StatCard
          title="Free Users"
          value={freeUsers.toLocaleString()}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          description={`${totalUsersCount > 0 ? ((freeUsers / totalUsersCount) * 100).toFixed(1) : 0}% of total users`}
        />
        <StatCard
          title="Pro Users"
          value={proUsers.toLocaleString()}
          icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
          description={`${totalUsersCount > 0 ? ((proUsers / totalUsersCount) * 100).toFixed(1) : 0}% of total users`}
        />
        <StatCard
          title="Premium Users"
          value={premiumUsers.toLocaleString()}
          icon={<Crown className="h-4 w-4 text-muted-foreground" />}
          description={`${totalUsersCount > 0 ? ((premiumUsers / totalUsersCount) * 100).toFixed(1) : 0}% of total users`}
        />
        <StatCard
          title="Total Trades Logged"
          value={stats.totalTrades}
          icon={<BarChart2 className="h-4 w-4 text-muted-foreground" />}
          description="All user trades"
        />
        <StatCard
          title="Platform Win-Rate"
          value={platformWinRate}
          icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
          description="Average across all trades"
        />
        <StatCard
          title="Published Announcements"
          value={stats.publishedAnnouncements}
          icon={<Megaphone className="h-4 w-4 text-muted-foreground" />}
          description="Active announcements"
        />
        <StatCard
          title="Pending Feedback"
          value={stats.pendingFeedback}
          icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
          description="Awaiting review"
        />
        <StatCard
          title="Recent Logins (24h)"
          value={stats.recentLogins}
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
          description="Active users in last 24h"
        />
      </div>

       <div className="mt-8">
        <NewUsersChart users={users || []} isLoading={usersLoading} />
      </div>

      <Tabs defaultValue="users" className="mt-8">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="feedback">Support & Feedback</TabsTrigger>
            <TabsTrigger value="analytics">Usage Analytics</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                  <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
              ) : (
                  <UserTable users={users || []} onActionComplete={refetchUsers} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="announcements" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Create Announcement</CardTitle>
            </CardHeader>
            <CardContent>
              <CreateAnnouncementForm onAnnouncementCreated={refetchAnnouncements} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="feedback" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Feedback Management</CardTitle>
            </CardHeader>
            <CardContent>
              <FeedbackManagement feedback={feedback || []} isLoading={feedbackLoading} onStatusChange={refetchFeedback} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="analytics" className="mt-4">
            <FeatureUsageAnalytics 
              usageData={featureUsage || []} 
              users={users || []} 
              isLoading={featureUsageLoading || usersLoading} 
              onRefresh={() => {
                refetchFeatureUsage();
                refetchUsers();
              }}
            />
        </TabsContent>
      </Tabs>
    </div>
  );
}
