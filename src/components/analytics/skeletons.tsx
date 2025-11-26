import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function LargestWinLossSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Largest Win / Loss</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[150px]" />
            <Skeleton className="h-4 w-[100px]" />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[150px]" />
            <Skeleton className="h-4 w-[100px]" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function LongShortRatioSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Long / Short Ratio</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between mb-2">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-6 w-1/4" />
        </div>
        <Skeleton className="h-3 w-full" />
        <div className="flex justify-between mt-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      </CardContent>
    </Card>
  );
}

export function PerformanceByPairSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Performance by Currency Pair</CardTitle>
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[300px] w-full" />
      </CardContent>
    </Card>
  );
}
