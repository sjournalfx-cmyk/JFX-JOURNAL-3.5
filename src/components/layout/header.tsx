
'use client';

import React, { useState } from 'react';
import { Button } from '../ui/button';
import { BellIcon, InfoCircledIcon } from '@radix-ui/react-icons';
import { User, CreditCard, Bug, LogOut, Shield, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/lib/trading-utils';
import Link from 'next/link';
import ThemeSelector, { ThemeType } from '../ThemeSelector';
import { cn } from '@/lib/utils';
import { User as FirebaseUser } from 'firebase/auth';
import NotificationSheet from '../NotificationSheet';
import { AppNotification, UserProfile } from '@/lib/types';
import { pageTitles } from '@/lib/page-titles';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '../ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel } from '../ui/dropdown-menu';
import Image from 'next/image';
import { GearIcon, ExitIcon } from '@radix-ui/react-icons';

interface HeaderProps {
     user: FirebaseUser | null;
     profile?: UserProfile | null;
     pathname: string;
     theme: ThemeType;
     onThemeChange: (theme: ThemeType) => void;
     balance: number;
     currency: string;
     unreadNotifications?: number;
     onShowTutorial?: () => void;
     notifications: AppNotification[];
     handleLogout: () => void;
}

export default function Header({ user, profile, pathname, theme, onThemeChange, balance, currency, unreadNotifications = 0, onShowTutorial, notifications, handleLogout }: HeaderProps) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const pageTitleInfo = pageTitles[pathname.substring(1).split('/')[0]] || pageTitles[''];
  const isMobile = useIsMobile();
  const isAdmin = user?.uid === process.env.NEXT_PUBLIC_ADMIN_UID;
  const isAnnotatePage = pathname.startsWith('/annotate');

  const getPlanBadgeVariant = (plan?: string): 'default' | 'secondary' | 'outline' | 'destructive' => {
      switch (plan) {
        case 'pro': return 'default';
        case 'premium': return 'destructive';
        default: return 'outline';
      }
  }
  
  return (
    <header className={cn("sticky top-0 z-20 flex flex-col p-4 bg-background/80 backdrop-blur-sm", { 'border-b': !isAnnotatePage })}>
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-3">
              {!isAnnotatePage && (
                <>
                  {isMobile && <Link href="/" className="text-xl font-bold text-primary">JFX</Link>}
                  <h1 className="text-xl font-semibold">{pageTitleInfo.pageTitle}</h1>
                </>
              )}
            </div>
            {!isAnnotatePage && (
              <div className="flex items-center space-x-2">
                  {!isMobile ? (
                      <Badge variant="outline" className="text-sm font-semibold px-3 py-1.5 rounded-md">
                          {formatCurrency(balance, currency)}
                      </Badge>
                  ) : (
                      <Badge variant="outline" className="text-xs font-semibold px-2 py-1 rounded-md">
                          {formatCurrency(balance, currency)}
                      </Badge>
                  )}
                  <ThemeSelector currentTheme={theme} onThemeChange={onThemeChange} profile={profile} />
                  
                  <Button variant="ghost" size="icon" className="relative h-10 w-10" onClick={() => setIsNotificationsOpen(true)}>
                    <BellIcon className={cn("transition-all", isMobile ? "h-6 w-6" : "h-5 w-5")} />
                    {unreadNotifications > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive"></span>
                        </span>
                    )}
                  </Button>
                  {isMobile && (
                    <Link href="/profile" passHref>
                      <Button variant="ghost" size="icon" className="h-10 w-10">
                        <Image
                          alt="User avatar"
                          className="rounded-full border-2 border-primary/50 object-cover"
                          src={profile?.photoURL || `https://api.dice-bear.com/7.x/bottts/svg?seed=${user?.uid}`}
                          width={36}
                          height={36}
                        />
                      </Button>
                    </Link>
                  )}
                   <NotificationSheet
                    isOpen={isNotificationsOpen}
                    onClose={() => setIsNotificationsOpen(false)}
                    notifications={notifications}
                  />
              </div>
            )}
        </div>
        {!isAnnotatePage && (
          <div className="mt-1">
              <p className="text-sm text-muted-foreground">{pageTitleInfo.pageSubtitle}</p>
          </div>
        )}
    </header>
  );
}
