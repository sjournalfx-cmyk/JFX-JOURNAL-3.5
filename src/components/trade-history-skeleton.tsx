
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const TradeHistorySkeleton = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <div className="hidden md:grid grid-cols-12 items-center gap-x-4 px-4 py-2 font-medium text-muted-foreground text-sm">
          <div className="col-span-1"></div>
          <div className="col-span-3">
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="col-span-2">
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="col-span-2 text-right">
            <Skeleton className="h-4 w-1/2 ml-auto" />
          </div>
          <div className="col-span-2 text-right">
            <Skeleton className="h-4 w-1/2 ml-auto" />
          </div>
          <div className="col-span-2 text-right">
            <Skeleton className="h-4 w-1/2 ml-auto" />
          </div>
        </div>
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="bg-card rounded-lg shadow-sm grid grid-cols-12 items-center gap-x-4 p-4"
          >
            <div className="col-span-1">
              <Skeleton className="h-5 w-5" />
            </div>
            <div className="col-span-3">
              <div className="space-y-1">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <div className="col-span-2">
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="col-span-2 text-right">
              <Skeleton className="h-5 w-3/4 ml-auto" />
            </div>
            <div className="col-span-2 text-right">
              <Skeleton className="h-5 w-3/4 ml-auto" />
            </div>
            <div className="col-span-2 text-right">
              <Skeleton className="h-6 w-3/4 ml-auto" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TradeHistorySkeleton;
