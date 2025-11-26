
'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import { useFirebase } from '@/firebase';
import { logout } from '@/lib/firebase/auth-service';
import { useRouter } from 'next/navigation';

interface ClientPortalShellProps {
  children: React.ReactNode;
}

export default function ClientPortalShell({ children }: ClientPortalShellProps) {
  const { auth } = useFirebase();
  const router = useRouter();

  const handleLogout = async () => {
    if (auth) {
      await logout(auth);
      router.push('/auth');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Admin Portal</h1>
            <p className="text-muted-foreground text-sm sm:text-base">Manage users, view analytics, and control your application.</p>
          </div>
        </div>
        <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
          <LogOut className="mr-2 h-4 w-4" />
          Log Out
        </Button>
      </div>
      <main>{children}</main>
    </div>
  );
}
