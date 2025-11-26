
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const StatCard = ({ title, value, icon, valueColor }: { title: string; value: string; icon: React.ReactNode, valueColor?: string }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className={cn("text-2xl font-bold", valueColor)}>{value}</div>
    </CardContent>
  </Card>
);

export default StatCard;
