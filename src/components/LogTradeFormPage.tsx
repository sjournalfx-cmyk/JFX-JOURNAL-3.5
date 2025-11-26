
'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { TradeForm } from '@/components/trade-form';
import { useToast } from '@/hooks/use-toast';
import { type Trade, UserProfile } from '@/lib/types';
import { ReloadIcon, UploadIcon } from '@radix-ui/react-icons';
import AIImporter from '@/components/AIImporter';
import { TradeSummary } from '@/components/trade-summary';
import { Button } from '@/components/ui/button';
import { useFirebase, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { createTrade, updateTrade, getUserTradeDocRef } from '@/lib/firebase/trading-service';
import { getUserProfileDocRef } from '@/lib/firebase/trading-service';
import Link from 'next/link';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

function LogTradeFormPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [formValues, setFormValues] = useState<Partial<Trade>>({});
  const [isLoading, setIsLoading] = useState(true);

  const tradeId = searchParams.get('edit');

  const tradeDocRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore || !tradeId) return null;
    return getUserTradeDocRef(firestore, user.uid, tradeId);
  }, [firestore, user?.uid, tradeId]);

  const { data: tradeToEdit, isLoading: loadingTrade } = useDoc<Trade>(tradeDocRef);
  
  const profileDocRef = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return getUserProfileDocRef(firestore, user.uid);
  }, [firestore, user?.uid]);
  const { data: profile, isLoading: loadingProfile } = useDoc<UserProfile>(profileDocRef);


  useEffect(() => {
    // If we are not editing a trade (tradeId is null), we are only waiting for the profile to load.
    // If we are editing, we wait for both the trade and profile to load.
    if (!tradeId) {
      setIsLoading(loadingProfile);
    } else {
      setIsLoading(loadingTrade || loadingProfile);
    }
  }, [tradeId, loadingTrade, loadingProfile]);


  const handleSaveTrade = async (tradeData: Omit<Trade, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!firestore || !user) return;
    setIsLoading(true);
    try {
      if (tradeId) {
        await updateTrade(firestore, user.uid, tradeId, tradeData);
        toast({ title: 'Success', description: 'Trade updated successfully!' });
      } else {
        await createTrade(firestore, user.uid, tradeData);
        toast({ title: 'Success', description: 'Trade logged successfully!' });
      }
      router.push('/trade-history');
    } catch (error: any) {
      console.error("Error saving trade:", error);
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: error.message || "Could not save the trade. Please try again.",
      });
      setIsLoading(false);
    }
  };

  const handleImporterOpen = () => {
    if (profile?.plan === 'free') {
        toast({
            variant: "destructive",
            title: "Upgrade Required",
            description: "AI Importer is a Pro feature. Please upgrade your plan.",
            action: <Button asChild><Link href="/pricing">Upgrade</Link></Button>
        });
    } else {
        setIsImporterOpen(true);
    }
  };
  
  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <ReloadIcon className="h-8 w-8 animate-spin text-primary" />
        </div>
    )
  }

  return (
    <>
        <div className="flex justify-end mb-6">
            <Button
              onClick={handleImporterOpen}
              className={cn(
                "relative overflow-hidden group",
                "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg",
                "transition-all duration-300 ease-in-out",
                "hover:scale-105 hover:shadow-xl"
              )}
            >
              <span className={cn(
                "absolute inset-0 bg-white opacity-0",
                "group-hover:opacity-10 transition-opacity duration-300"
              )}></span>
              <span className="relative flex items-center">
                <UploadCloud className="mr-2 h-4 w-4" />
                AI Importer
              </span>
            </Button>
        </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <TradeForm
            trade={tradeToEdit || undefined}
            onSave={handleSaveTrade}
            onCancel={() => router.push('/trade-history')}
            onValuesChange={setFormValues}
            userProfile={profile}
          />
        </div>
        <div className="lg:col-span-1">
          <div className="sticky top-28">
            <TradeSummary values={formValues} currency={profile?.currency} />
          </div>
        </div>
      </div>
      <AIImporter 
        isOpen={isImporterOpen} 
        onClose={() => setIsImporterOpen(false)}
        onImportComplete={() => router.push('/trade-history')}
       />
    </>
  );
}

export default function LogTradeFormPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-64"><ReloadIcon className="h-8 w-8 animate-spin text-primary" /></div>}>
            <LogTradeFormPageContent />
        </Suspense>
    )
}
