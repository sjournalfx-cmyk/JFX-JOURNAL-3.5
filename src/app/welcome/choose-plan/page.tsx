
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckIcon, CrossCircledIcon } from '@radix-ui/react-icons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { updateUserProfile } from '@/lib/firebase/trading-service';
import { Loader2 } from 'lucide-react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    description: 'For getting started and building the core habit of journaling. Better than any spreadsheet.',
    monthlyPrice: 'Free',
    yearlyPrice: 'Free',
    priceDetail: '',
    features: [
      'Comprehensive Trade Logging',
      'Complete Trade History',
      'Professional Trading Calculators',
      'Visual Trade Records (20 uploads/month)',
      'Basic Analytics Dashboard',
      'Limited to 50 Trades/Month',
      'Limited to 1 Note',
      '1 Daily AI Credit',
      'No Advanced Charting',
      'No AI-Powered Trade Importing',
    ],
    isPopular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For the serious trader focused on analyzing performance to find and fix leaks in their strategy.',
    monthlyPrice: 'R99',
    yearlyPrice: 'R990',
    priceDetail: '/mo',
    features: [
      'Comprehensive Trade Logging',
      'Complete Trade History',
      'Professional Trading Calculators',
      'Unlimited Trades & Screenshots',
      'AI-Powered Trade Importing',
      'Full "Stunning" Analytics Dashboard',
      'Discipline & "Tilt Score" Analysis',
      'Dynamic Goal Setting & Tracking',
      'Integrated Economic Calendar',
      '15 Daily AI Credits',
    ],
    isPopular: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'For the elite user who treats trading as a business and needs a competitive edge.',
    monthlyPrice: 'R249',
    yearlyPrice: 'R2490',
    priceDetail: '/mo',
    features: [
      'Everything in Pro, plus:',
      'AI-Powered Insights ("Secret Weapon")',
      'Conversational AI Chat',
      'Risk vs. Reward Scatter Plot',
      'Advanced Simulations (VaR & Monte Carlo)',
      'Access to beta features',
      'Priority Support',
      'Unlimited Daily AI Credits',
    ],
    isPopular: false,
  },
];

export default function ChoosePlanPage() {
    const [isYearly, setIsYearly] = useState(false);
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState<string | null>(null);


    const handleSelectPlan = async (plan: typeof plans[0]) => {
        if (!user || !firestore) {
            toast({ title: 'Error', description: 'You must be logged in to select a plan.', variant: 'destructive'});
            return;
        }

        setIsLoading(plan.id);

        if (plan.id === 'free') {
            try {
                await updateUserProfile(firestore, user.uid, { plan: 'free' });
                toast({ title: 'Plan Selected!', description: `You are now on the Free plan.`});
                router.push('/');
            } catch (error) {
                console.error("Failed to update plan:", error);
                toast({ title: 'Error', description: 'Could not update your plan. Please try again.', variant: 'destructive'});
                setIsLoading(null);
            }
        } else {
            // Redirect to checkout for paid plans
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            router.push(`/welcome/checkout?plan=${plan.name}&price=${price}&yearly=${isYearly}`);
            // We don't set loading to null here because we are navigating away
        }
    }

    return (
      <div className="animate-fade-in space-y-8 w-full max-w-6xl">
        <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">Choose Your Plan</h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Welcome to JournalFX! Select a plan to get started.
            </p>
            <div className="flex items-center justify-center space-x-2 mt-6">
                <Label htmlFor="billing-cycle">Monthly</Label>
                <Switch 
                    id="billing-cycle" 
                    checked={isYearly} 
                    onCheckedChange={setIsYearly} 
                />
                <Label htmlFor="billing-cycle">Yearly</Label>
                <span className="text-xs font-semibold text-primary ml-2">(Save 20%)</span>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <Card 
                key={plan.name} 
                className={cn(
                  "flex flex-col",
                  plan.isPopular && "border-2 border-primary shadow-lg"
                )}
              >
                <CardHeader className="relative">
                  {plan.isPopular && (
                    <div className="absolute -top-4 right-6 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                      Most Popular
                    </div>
                  )}
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-4">
                    <span className="text-4xl font-extrabold">{price}</span>
                    {plan.priceDetail && (
                        <span className="text-muted-foreground">{isYearly ? '/yr' : '/mo'}</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feature) => {
                      const isNegative = feature.startsWith('No ') || feature.startsWith('Limited to');
                      return (
                          <li key={feature} className="flex items-start">
                          {isNegative ? (
                              <CrossCircledIcon className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                          ) : (
                              <CheckIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                          )}
                          <span>{feature}</span>
                          </li>
                      );
                    })}
                  </ul>
                </CardContent>
                <CardFooter>
                   <Button 
                    className="w-full mt-6" 
                    variant={plan.isPopular ? 'default' : 'outline'}
                    onClick={() => handleSelectPlan(plan as any)}
                    disabled={!!isLoading}
                  >
                    {isLoading === plan.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {plan.id === 'free' ? 'Get Started' : 'Choose Plan'}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
    );
};
