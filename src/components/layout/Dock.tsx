
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Home, History, BarChart3, Plus, MoreHorizontal, Table } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  DashboardIcon,
  PlusCircledIcon,
  CounterClockwiseClockIcon,
  MixerHorizontalIcon,
  ChatBubbleIcon,
  ClipboardIcon,
  Pencil1Icon,
  StarIcon,
  CalendarIcon,
} from '@radix-ui/react-icons';
import { Shield as ShieldIcon, Link as LinkIcon } from 'lucide-react';
import DockIcon from './DockIcon';

const mainNavItems = [
  { href: '/', icon: Home, label: 'Overview' },
  { href: '/trade-history', icon: History, label: 'History' },
  { href: '/log-trade', icon: Plus, label: 'Log Trade' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: 'more', icon: MoreHorizontal, label: 'More' },
];

const secondaryNavItems = [
    { href: '/discipline', icon: ShieldIcon, label: 'Discipline' },
    { href: '/goals-targets', icon: StarIcon, label: 'Goals' },
    { href: '/calendar', icon: CalendarIcon, label: 'Calendar' },
    { href: '/notes-rules', icon: ClipboardIcon, label: 'Notes' },
    { href: '/tables-diagrams', icon: Table, label: 'Tables' },
    { href: '/ctrader', icon: LinkIcon, label: 'cTrader' },
];

export default function Dock() {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  return (
    <>
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <div className="fixed bottom-0 left-0 right-0 z-50 h-20 bg-background/95 backdrop-blur-sm border-t md:hidden">
            <nav className="grid h-full grid-cols-5 items-center">
                {mainNavItems.map(item => (
                    <DockIcon key={item.href} item={item} pathname={pathname} />
                ))}
            </nav>
        </div>
        <SheetContent side="bottom">
            <SheetHeader>
                <SheetTitle>More</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-3 gap-4 p-4">
                {secondaryNavItems.map(item => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-muted hover:bg-muted/80"
                        onClick={() => setIsSheetOpen(false)}
                    >
                        <item.icon className="h-6 w-6 text-muted-foreground" />
                        <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                ))}
            </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
