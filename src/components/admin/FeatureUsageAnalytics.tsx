
'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { FeatureUsage, UserProfile } from '@/lib/types';
import { Loader2, BarChart, RefreshCw, Users, PieChart } from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Button } from '../ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { deleteAllFeatureUsage } from '@/lib/firebase/admin-service';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

interface FeatureUsageAnalyticsProps {
  usageData: FeatureUsage[];
  users: UserProfile[];
  isLoading: boolean;
  onRefresh: () => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-sm min-w-[120px]">
        <p className="text-sm font-bold text-foreground capitalize mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((item: any) => (
            <div key={item.dataKey} className="flex justify-between items-center">
              <div className="flex items-center">
                <div
                  className="w-2.5 h-2.5 rounded-full mr-2"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-xs text-muted-foreground">{item.name}</span>
              </div>
              <span className="font-bold text-xs text-foreground">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

const FeatureUsageAnalytics: React.FC<FeatureUsageAnalyticsProps> = ({ usageData, users, isLoading, onRefresh }) => {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const analyticsData = useMemo(() => {
    if (!usageData || !users) return [];

    const userMap = new Map(users.map(u => [u.uid, u.plan || 'free']));

    const counts = usageData.reduce((acc, { feature, userId }) => {
      if (!acc[feature]) {
        acc[feature] = {
          name: feature,
          total: 0,
          uniqueUsers: new Set<string>(),
          byPlan: { free: new Set<string>(), pro: new Set<string>(), premium: new Set<string>() }
        };
      }
      acc[feature].total++;
      acc[feature].uniqueUsers.add(userId);

      const plan = userMap.get(userId) || 'free';
      if (acc[feature].byPlan[plan]) {
        acc[feature].byPlan[plan].add(userId);
      }

      return acc;
    }, {} as Record<string, { name: string; total: number; uniqueUsers: Set<string>; byPlan: Record<'free' | 'pro' | 'premium', Set<string>> }>);

    return Object.values(counts)
      .map(({ name, total, uniqueUsers, byPlan }) => ({
        name,
        total,
        unique: uniqueUsers.size,
        free: byPlan.free.size,
        pro: byPlan.pro.size,
        premium: byPlan.premium.size,
      }))
      .sort((a, b) => b.total - a.total);
  }, [usageData, users]);

  const handleReset = async () => {
      if (!firestore) return;
      setIsDeleting(true);
      try {
        await deleteAllFeatureUsage(firestore);
        toast({ title: "Success", description: "Feature usage data has been reset." });
        onRefresh();
      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Failed to reset data." });
      } finally {
        setIsDeleting(false);
      }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Feature Usage Analytics</CardTitle>
          <CardDescription>Ranking of feature engagement across the platform.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Feature Usage Analytics</CardTitle>
          <CardDescription>Ranking of feature engagement across the platform.</CardDescription>
        </div>
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset Data
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete all feature usage analytics data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleReset} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardHeader>
      <CardContent className="pt-6">
        {analyticsData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-muted-foreground">
            <BarChart className="h-12 w-12 mb-4" />
            <p>No feature usage data available yet.</p>
            <p className="text-sm">Data will appear here as users navigate the app.</p>
          </div>
        ) : (
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Total Usage</TabsTrigger>
              <TabsTrigger value="by-plan">Usage by Plan</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-6">
              <ResponsiveContainer width="100%" height={500}>
                <RechartsBarChart
                  data={analyticsData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'hsl(var(--accent))', opacity: 0.5 }}
                  />
                  <Legend />
                  <Bar dataKey="total" name="Total Clicks" fill="hsl(var(--primary))" barSize={20} radius={[0, 4, 4, 0]} />
                  <Bar dataKey="unique" name="Unique Users" fill="hsl(var(--secondary-foreground))" barSize={20} radius={[0, 4, 4, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </TabsContent>
            <TabsContent value="by-plan" className="mt-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Feature</TableHead>
                            <TableHead className="text-right">Free Users</TableHead>
                            <TableHead className="text-right">Pro Users</TableHead>
                            <TableHead className="text-right">Premium Users</TableHead>
                            <TableHead className="text-right">Total Unique</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {analyticsData.map((feature) => (
                            <TableRow key={feature.name}>
                                <TableCell className="font-medium capitalize">{feature.name}</TableCell>
                                <TableCell className="text-right">{feature.free}</TableCell>
                                <TableCell className="text-right">{feature.pro}</TableCell>
                                <TableCell className="text-right">{feature.premium}</TableCell>
                                <TableCell className="text-right font-bold">{feature.unique}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};

export default FeatureUsageAnalytics;
