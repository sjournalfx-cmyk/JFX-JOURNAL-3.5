
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  DashboardIcon,
  PlusCircledIcon,
  CounterClockwiseClockIcon,
  BarChartIcon,
  MixerHorizontalIcon,
  ChatBubbleIcon,
  ClipboardIcon,
  Pencil1Icon,
  StarIcon,
  ExitIcon,
  ChevronLeftIcon,
  GearIcon,
} from '@radix-ui/react-icons';
import { Shield as ShieldIcon, CreditCard, Sparkles, User, Bug, Table, LinkIcon, Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase/provider';
import { Badge } from '../ui/badge';
import { getUserProfileDocRef } from '@/lib/firebase/trading-service';
import { UserProfile } from '@/lib/types';
import { logout } from '@/lib/firebase/auth-service';
import { useToast } from '@/hooks/use-toast';

interface ExpandableSidebarProps {
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  pathname: string;
}

export default function ExpandableSidebar({ isExpanded, setIsExpanded, pathname }: ExpandableSidebarProps) {
    const { user, firestore, auth } = useFirebase();
    const { toast } = useToast();
    
    const profileDocRef = useMemoFirebase(() => user && firestore ? getUserProfileDocRef(firestore, user.uid) : null, [firestore, user]);
    const { data: profile } = useDoc<UserProfile>(profileDocRef);

    const isAdmin = useMemo(() => user?.uid === process.env.NEXT_PUBLIC_ADMIN_UID, [user]);

    const menuItems = useMemo(() => [
        { id: 'overview', href: '/', icon: DashboardIcon, label: 'Overview' },
        { id: 'log-trade', href: '/log-trade', icon: PlusCircledIcon, label: 'Log Trade' },
        { id: 'trade-history', href: '/trade-history', icon: CounterClockwiseClockIcon, label: 'Trade History' },
        { id: 'analytics', href: '/analytics', icon: BarChartIcon, label: 'Analytics' },
        { id: 'charts', href: '/charts', icon: MixerHorizontalIcon, label: 'Charts', plan: 'pro' },
        { id: 'ai-insights', href: '/ai-insights', icon: ChatBubbleIcon, label: 'AI Insights', plan: 'premium' },
        { id: 'notes-rules', href: '/notes-rules', icon: ClipboardIcon, label: 'Notes & Rules' },
        { id: 'tables', href: '/tables-diagrams', icon: Table, label: 'Tables' },
        { id: 'annotate', href: '/annotate', icon: Pencil1Icon, label: 'Annotate' },
        { id: 'discipline', href: '/discipline', icon: ShieldIcon, label: 'Discipline', plan: 'pro' },
        { id: 'goals-targets', href: '/goals-targets', icon: StarIcon, label: 'Goals & Targets', plan: 'pro' },
        { id: 'calculators', href: '/calculators', icon: Calculator, label: 'Calculators' },
        { id: 'ctrader', href: '/ctrader', icon: LinkIcon, label: 'Connect to cTrader' },
    ], []);

    const accessibleMenuItems = useMemo(() => {
        const userPlan = profile?.plan || 'free';
        if (userPlan === 'premium') return menuItems;
        if (userPlan === 'pro') return menuItems.filter(item => item.plan !== 'premium');
        return menuItems.filter(item => !item.plan);
    }, [menuItems, profile]);
    
    const handleLogout = async () => {
        if (!auth) return;
        await logout(auth);
        toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
    };


    const NavItem = ({ item }: { item: typeof menuItems[0] }) => {
      const isActive = item.href === '/' ? pathname === '/' : (item.href ? pathname.startsWith(item.href) : false);
    
      const linkContent = (
        <div
          className={cn(
            'flex items-center text-sm font-medium py-2.5 rounded-lg transition-all duration-200 group relative',
            isExpanded ? 'px-3' : 'justify-center w-12 h-12',
            isActive
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-accent-foreground',
            !isActive && !isExpanded && 'hover:bg-muted'
          )}
        >
          <item.icon className={cn('h-5 w-5', isExpanded ? 'mr-3' : '')} />
          {isExpanded && <span className="flex-1 text-left">{item.label}</span>}
        </div>
      );
    
      return (
        <li>
          <TooltipProvider delayDuration={100}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={item.href!} passHref>
                  {linkContent}
                </Link>
              </TooltipTrigger>
              {!isExpanded && (
                <TooltipContent side="right">
                  <p>{item.label}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </li>
      );
    };
  
    const getPlanBadgeVariant = (plan?: string): 'default' | 'secondary' | 'outline' | 'destructive' => {
      switch (plan) {
        case 'pro': return 'default';
        case 'premium': return 'destructive';
        default: return 'outline';
      }
    }

  return (
      <div
        className={cn(
          'fixed top-0 left-0 h-full bg-card text-card-foreground shadow-lg transition-all duration-300 ease-in-out z-40 flex flex-col border-r',
          isExpanded ? 'w-64' : 'w-20'
        )}
      >
        <div className={cn("flex items-center h-20 border-b", isExpanded ? 'px-6' : 'px-4 justify-center')}>
             {isExpanded ? (
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-xl font-bold text-primary">JFX</span>
                </Link>
            ) : (
                 <Link href="/">
                    <span className="text-xl font-bold text-primary">JFX</span>
                 </Link>
            )}
        </div>
        
        <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="absolute top-7 -right-4 bg-primary text-primary-foreground rounded-full h-8 w-8 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 z-50"
        >
            <ChevronLeftIcon className={cn("h-5 w-5 transition-transform duration-300 ease-in-out", !isExpanded && "rotate-180")} />
        </button>


        <ScrollArea className="flex-1 mt-4">
          <nav className="px-4">
            <ul className="space-y-1.5">
              {accessibleMenuItems.map((item) => <NavItem key={item.id} item={item} />)}
            </ul>
          </nav>
        </ScrollArea>

        <div className="border-t p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className={cn(
                  "w-full flex items-center rounded-lg transition-colors duration-200",
                  isExpanded ? "p-2 hover:bg-accent" : "justify-center"
              )}>
                <Image
                  alt="User avatar"
                  className="rounded-full border-2 border-primary/50 object-cover"
                  src={profile?.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.uid}`}
                  width={isExpanded ? 40 : 36}
                  height={isExpanded ? 40 : 36}
                />
                {isExpanded && (
                  <div className="ml-3 text-left overflow-hidden">
                    <p className="text-sm font-semibold truncate">{profile?.displayName || 'User'}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" className="w-56 mb-2">
              <DropdownMenuLabel>
                <div className="flex items-center justify-between">
                  <span>Current Plan</span>
                  <Badge variant={getPlanBadgeVariant(profile?.plan)} className="capitalize">
                      {profile?.plan || 'Free'}
                  </Badge>
                </div>
              </DropdownMenuLabel>
              {profile?.plan !== 'premium' && (
                <DropdownMenuItem className="bg-primary/10 text-primary focus:bg-primary/20 focus:text-primary" asChild>
                  <Link href="/pricing">
                    <Sparkles className="mr-2 h-4 w-4" />
                    <span>Upgrade Plan</span>
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User className="mr-2 h-4 w-4" />
                  <span>Account</span>
                </Link>
              </DropdownMenuItem>
               <DropdownMenuItem asChild>
                <Link href="/pricing">
                  <CreditCard className="mr-2 h-4 w-4" />
                  <span>Billing</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <GearIcon className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <>
                    <DropdownMenuSeparator />
                     <DropdownMenuItem asChild>
                        <Link href="/admin">
                            <ShieldIcon className="mr-2 h-4 w-4" />
                            <span>Admin Portal</span>
                        </Link>
                    </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/report-bug">
                  <Bug className="mr-2 h-4 w-4" />
                  <span>Report a Bug</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                <ExitIcon className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
  );
}
