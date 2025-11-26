
'use client';

import React, { useMemo } from 'react';
import { CheckIcon, CrossCircledIcon } from '@radix-ui/react-icons';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { getUserProfileDocRef, updateUserPlan } from '@/lib/firebase/trading-service';
import { UserProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
    tier: 0,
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
    tier: 1,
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
    tier: 2,
  },
];

const PricingPage: React.FC = () => {
    const [isYearly, setIsYearly] = React.useState(false);
    const { user, firestore } = useFirebase();
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = React.useState<string | null>(null);

    const profileDocRef = useMemoFirebase(() => {
        if (!user?.uid || !firestore) return null;
        return getUserProfileDocRef(firestore, user.uid);
    }, [firestore, user?.uid]);

    const { data: profile, isLoading: profileLoading } = useDoc<UserProfile>(profileDocRef);

    const currentPlan = useMemo(() => profile?.plan || 'free', [profile]);
    const currentPlanTier = useMemo(() => {
        return plans.find(p => p.id === currentPlan)?.tier ?? 0;
    }, [currentPlan]);

    const handleSelectPlan = async (plan: typeof plans[0]) => {
        if (!user || !firestore) {
            toast({ title: 'Error', description: 'You must be logged in to select a plan.', variant: 'destructive'});
            return;
        }

        setIsLoading(plan.id);

        if (plan.id === 'free' || plan.tier < currentPlanTier) { // Allow downgrade to free or lower tier
            try {
                await updateUserPlan(firestore, user.uid, plan.id as 'free' | 'pro' | 'premium');
                toast({ title: 'Plan Changed!', description: `You are now on the ${plan.name} plan.`});
            } catch (error) {
                console.error("Failed to update plan:", error);
                toast({ title: 'Error', description: 'Could not update your plan. Please try again.', variant: 'destructive'});
            } finally {
                setIsLoading(null);
            }
        } else {
            // Redirect to checkout for paid plans
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            router.push(`/pricing/checkout?plan=${plan.name}&price=${price}&yearly=${isYearly}`);
        }
    };
    
    if (profileLoading) {
      return (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )
    }

    return (
      <div className="animate-fade-in space-y-8">
        <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">Our Pricing Plans</h1>
            <p className="mt-4 text-lg text-muted-foreground">
                Choose the plan that best fits your trading journey.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
          {plans.map((plan, index) => {
            const isCurrentPlan = plan.id === currentPlan;
            const isUpgrade = plan.tier > currentPlanTier;
            const isDowngrade = plan.tier < currentPlanTier;
            let buttonText = 'Choose Plan';
            if (isCurrentPlan) buttonText = 'Current Plan';
            else if (isUpgrade) buttonText = 'Upgrade';
            else if (isDowngrade) buttonText = 'Downgrade';
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            
            return (
              <Card 
                key={plan.name} 
                className={cn(
                  "flex flex-col h-full",
                  isCurrentPlan ? "border-2 border-primary shadow-lg" : "hover:shadow-md transition-shadow",
                  plan.isPopular && !isCurrentPlan && "border-amber-400"
                )}
              >
                <CardHeader className="relative">
                  {isCurrentPlan && (
                    <div className="absolute -top-4 right-6 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                      Current Plan
                    </div>
                  )}
                  {plan.isPopular && !isCurrentPlan && (
                    <div className="absolute -top-4 right-6 bg-amber-400 text-black text-xs font-bold px-3 py-1 rounded-full">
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
                    variant={isCurrentPlan ? 'secondary' : (isUpgrade ? 'default' : 'outline')}
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isLoading === plan.id || isCurrentPlan}
                  >
                    {isLoading === plan.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isUpgrade && <Sparkles className="mr-2 h-4 w-4" />)}
                    {buttonText}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
    );
};

export default PricingPage;
