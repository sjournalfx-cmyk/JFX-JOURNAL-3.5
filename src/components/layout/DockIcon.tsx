

'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { SheetTrigger } from '../ui/sheet';

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
}

interface DockIconProps {
  item: NavItem;
  pathname: string;
}

export default function DockIcon({ item, pathname }: DockIconProps) {
  const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

  if (item.href === '/log-trade') {
    return (
      <div className="relative flex justify-center">
        <Link href="/log-trade" passHref className="absolute -top-10">
          <Button size="icon" className="w-20 h-20 rounded-full shadow-lg bg-primary hover:bg-primary/90">
            <Plus className="h-10 w-10" />
          </Button>
        </Link>
      </div>
    );
  }

  if (item.href === 'more') {
    return (
      <SheetTrigger asChild>
        <div className={cn(
          'flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-colors w-full h-full cursor-pointer',
          'text-muted-foreground hover:text-foreground hover:bg-muted',
        )}>
          <item.icon className="h-6 w-6" />
          <span className="text-xs font-medium">{item.label}</span>
        </div>
      </SheetTrigger>
    );
  }

  return (
    <Link href={item.href} passHref>
      <div className={cn(
        'flex flex-col items-center justify-center gap-1 p-2 rounded-lg transition-colors w-full h-full',
        isActive ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted',
      )}>
        <item.icon className="h-6 w-6" />
        <span className="text-xs font-medium">{item.label}</span>
      </div>
    </Link>
  );
}
