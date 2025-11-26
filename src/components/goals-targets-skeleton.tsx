import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const GoalsTargetsSkeleton = () => {
  return (
    <div className="space-y-8">
      {/* Active Goal Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2 mt-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-1/5" />
            </div>
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
              <Skeleton className="h-8 w-1/2 mx-auto" />
            </div>
            <div>
              <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
              <Skeleton className="h-8 w-1/2 mx-auto" />
            </div>
            <div>
              <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
              <Skeleton className="h-8 w-1/2 mx-auto" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* All Goals Table Skeleton */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <div className="overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className="p-4">
                    <Skeleton className="h-4 w-3/4" />
                  </th>
                  <th className="p-4">
                    <Skeleton className="h-4 w-1/2" />
                  </th>
                  <th className="p-4">
                    <Skeleton className="h-4 w-1/4" />
                  </th>
                  <th className="p-4">
                    <Skeleton className="h-4 w-1/3" />
                  </th>
                  <th className="p-4 text-right">
                    <Skeleton className="h-4 w-1/4 ml-auto" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...Array(3)].map((_, index) => (
                  <tr key={index} className="border-t border-border">
                    <td className="p-4">
                      <Skeleton className="h-5 w-5/6" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-5 w-2/3" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-6 w-20" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-5 w-1/2" />
                    </td>
                    <td className="p-4 flex justify-end items-center space-x-2">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default GoalsTargetsSkeleton;
