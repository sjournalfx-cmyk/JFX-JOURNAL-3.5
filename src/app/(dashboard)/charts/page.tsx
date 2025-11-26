
'use client';

import React, { useState, useEffect } from 'react';
import TradingViewWidget from '@/components/TradingViewWidget';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useFirebase, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { getUserNotesQuery, getUserProfileDocRef } from '@/lib/firebase/firestore-service';
import { Note, UserProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { ArrowRightIcon, LockClosedIcon } from '@radix-ui/react-icons';
import { ThemeType } from '@/components/ThemeSelector';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

function UpgradeCard() {
    return (
        <Card className="w-full max-w-lg mx-auto mt-10">
            <CardHeader className="text-center">
                <LockClosedIcon className="mx-auto h-12 w-12 text-primary" />
                <CardTitle className="mt-4">Upgrade to Pro</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-center text-muted-foreground">
                    The Advanced Charting feature is only available on our Pro and Premium plans. Upgrade now to access powerful tools and insights.
                </p>
                <Button className="w-full mt-6" asChild>
                    <Link href="/pricing">View Pricing Plans</Link>
                </Button>
            </CardContent>
        </Card>
    );
}

export default function ChartsPage() {
    const { firestore, user } = useFirebase();
    const router = useRouter();
    const [showRules, setShowRules] = useState(false);
    
    const profileDocRef = useMemoFirebase(() => {
        if (!user?.uid || !firestore) return null;
        return getUserProfileDocRef(firestore, user.uid);
    }, [firestore, user?.uid]);
    const { data: profile, isLoading: profileLoading } = useDoc<UserProfile>(profileDocRef);

    const notesQuery = useMemoFirebase(() => {
        if (!user?.uid || !firestore) return null;
        return getUserNotesQuery(firestore, user.uid);
    }, [firestore, user?.uid]);

    const { data: allNotes } = useCollection<Note>(notesQuery);

    const [rules, setRules] = useState<Note[]>([]);
    const [checklists, setChecklists] = useState<Note[]>([]);
    const [theme, setTheme] = useState<ThemeType>('light');

    useEffect(() => {
        if (showRules && allNotes) {
            setRules(allNotes.filter(note => note.type === 'rule'));
        }
    }, [showRules, allNotes]);
    
    useEffect(() => {
        // Function to get the theme from the root element
        const getCurrentTheme = () => {
            if (document.documentElement.classList.contains('dark')) return 'dark';
            if (document.documentElement.classList.contains('theme-solar-flare')) return 'solar-flare';
            if (document.documentElement.classList.contains('theme-ocean-deep')) return 'ocean-deep';
            if (document.documentElement.classList.contains('theme-high-contrast')) return 'high-contrast';
            return 'light';
        };

        setTheme(getCurrentTheme());

        // Observe changes to the class of the root element
        const observer = new MutationObserver(() => {
            setTheme(getCurrentTheme());
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    const handleRunChecklist = () => {
        if (allNotes) {
            setChecklists(allNotes.filter(note => note.type === 'checklist'));
        }
    };

    if (profileLoading) {
        return (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        );
    }
    
    if (profile?.plan === 'free') {
        return <UpgradeCard />;
    }

  return (
    <div className="flex flex-col h-full gap-6">
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button onClick={handleRunChecklist}>Run Pre-Trade Checklist</Button>
                    </SheetTrigger>
                    <SheetContent className="w-full md:w-1/2 lg:w-1/3 xl:w-1/4 overflow-y-auto">
                        <SheetHeader>
                            <SheetTitle>Pre-Trade Checklist</SheetTitle>
                        </SheetHeader>
                        <ScrollArea className="h-[calc(100%-4rem)]">
                            <div className="py-4 pr-4">
                                {checklists.length > 0 ? (
                                    <ul className="space-y-4">
                                        {checklists.map((item) => (
                                            <li key={item.id} className="py-2 border-b last:border-b-0">
                                                <h4 className="font-semibold text-foreground">{item.title}</h4>
                                                <div className="text-sm text-foreground" dangerouslySetInnerHTML={{ __html: item.content }} />
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-muted-foreground mb-4">You haven&apos;t created any checklists yet.</p>
                                        <Button 
                                            variant="outline"
                                            onClick={() => router.push('/notes-rules')}
                                        >
                                            Create a Checklist <ArrowRightIcon className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </SheetContent>
                </Sheet>
                <div className="flex items-center space-x-2">
                    <Switch id="show-rules" checked={showRules} onCheckedChange={setShowRules} />
                    <Label htmlFor="show-rules">Show My Rules</Label>
                </div>
            </CardContent>
        </Card>

        <div className="flex-grow rounded-lg border overflow-hidden min-h-0 relative">
            <TradingViewWidget theme={theme} />
            <Sheet open={showRules} onOpenChange={setShowRules}>
                <SheetContent className="w-full md:w-1/2 lg:w-1/3 xl:w-1/4">
                    <SheetHeader>
                        <SheetTitle>My Trading Rules</SheetTitle>
                    </SheetHeader>
                    <ScrollArea className="h-[calc(100%-4rem)]">
                        <div className="py-4 pr-4">
                            {rules.length > 0 ? (
                                <ul className="space-y-4">
                                    {rules.map((rule) => (
                                        <li key={rule.id} className="p-4 bg-muted/50 rounded-lg">
                                            <h4 className="font-semibold text-primary">{rule.title}</h4>
                                            <div className="text-sm mt-2 text-foreground" dangerouslySetInnerHTML={{ __html: rule.content }} />
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                    <div className="text-center py-16">
                                        <p className="text-muted-foreground mb-4">You haven&apos;t defined any rules yet.</p>
                                        <Button 
                                            variant="outline"
                                            onClick={() => router.push('/notes-rules')}
                                        >
                                            Create a Rule <ArrowRightIcon className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                            )}
                        </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
        </div>
    </div>
  );
}
