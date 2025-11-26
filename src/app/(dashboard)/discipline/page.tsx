
'use client';

import React from 'react';
import DisciplineDashboard from '@/components/DisciplineDashboard';
import { ReloadIcon } from '@radix-ui/react-icons';
import { useUserDataStore } from '@/store/useUserDataStore';

export default function Discipline() {
  const { trades, profile, isLoading } = useUserDataStore();
  
  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
          <ReloadIcon className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
      <div className="space-y-8">
        <DisciplineDashboard trades={trades} profile={profile} isLoading={isLoading} />
      </div>
  );
}
