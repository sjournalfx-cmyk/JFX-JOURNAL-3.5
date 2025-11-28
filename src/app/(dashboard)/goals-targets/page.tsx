'use client';

import React from 'react';
import Goals from '../../../components/Goals';
import { useUserDataStore } from '@/store/useUserDataStore';
import { useIsMobile } from '@/hooks/use-mobile';
import GoalsTargetsSkeleton from '@/components/goals-targets-skeleton';

export default function GoalsTargetsPage() {
  const { trades, isLoading } = useUserDataStore();

  if (isLoading) {
    return <GoalsTargetsSkeleton />;
  }

  return (
    <Goals trades={trades || []} />
  );
}