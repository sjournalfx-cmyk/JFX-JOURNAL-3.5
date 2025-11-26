
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { createNotification } from '@/lib/firebase/notification-service';
import { Goal } from '@/lib/types';
import { CheckCircledIcon, Pencil1Icon, PlusIcon, DiscIcon, TrashIcon, ReloadIcon, TargetIcon, PauseIcon, PlayIcon, CalendarIcon, Link2Icon, MinusIcon } from '@radix-ui/react-icons';
import { Trophy, Edit, Trash2 } from 'lucide-react';
import { calculatePnL, formatCurrency } from '@/lib/trading-utils';
import { Timestamp } from 'firebase/firestore';
import GoalsTargetsSkeleton from '@/components/goals-targets-skeleton';
import { updateGoal, createGoal, deleteGoal } from '@/lib/firebase/trading-service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { format, differenceInDays } from 'date-fns';
import GoalEditDrawer from '@/components/GoalEditDrawer';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useUserDataStore } from '@/store/useUserDataStore';
import { useIsMobile } from '@/hooks/use-mobile';


export default function GoalsTargets() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const { profile, trades, goals, isLoading: dataLoading } = useUserDataStore();
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isMobile = useIsMobile();
  const [swipeState, setSwipeState] = useState<Record<string, { x: number; startX: number }>>({});
  const [actionToConfirm, setActionToConfirm] = useState<{ action: 'delete' | 'edit'; goal: Goal } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);


  const currency = profile?.currency || 'USD';

  const tradingStrategies = useMemo(() => {
    if (!trades) return [];
    return Array.from(new Set(trades.map(t => t.tradingStrategy).filter(Boolean)));
  }, [trades]);

  const activeGoal = useMemo(() => {
    if (!goals) return null;
    return goals.find(goal => goal.status === 'active') || null;
  }, [goals]);

  const { progress, currentValue, startingEquity, pnlSinceStart } = useMemo(() => {
    if (!activeGoal || !trades || !profile) {
      return { progress: 0, currentValue: 0, startingEquity: 0, pnlSinceStart: 0 };
    }

    const startEquity = profile.accountBalance || 0;
    const goalTarget = parseFloat(activeGoal.target.replace(/[^0-9.-]+/g,""));
    
    let goalStartDate: Date;
    const startDateSource = activeGoal.startDate || activeGoal.createdAt;
  
    if (startDateSource) {
      goalStartDate = startDateSource instanceof Timestamp
        ? startDateSource.toDate()
        : new Date(startDateSource);
    } else {
      return { progress: 0, currentValue: startEquity, startingEquity: startEquity, pnlSinceStart: 0 };
    }
  
    const relevantTrades = trades.filter(trade => {
      const tradeDate = trade.dateTime instanceof Timestamp ? trade.dateTime.toDate() : new Date(trade.dateTime);
      return tradeDate >= goalStartDate;
    });
  
    const totalPnLSinceGoalStart = relevantTrades.reduce((acc, trade) => acc + (trade.pnl || 0), 0);
    const currentEquity = startEquity + totalPnLSinceGoalStart;
  
    let goalProgress = 0;
    if (goalTarget > 0) {
      goalProgress = (totalPnLSinceGoalStart / goalTarget) * 100;
    } else if (goalTarget < 0) {
      goalProgress = (totalPnLSinceGoalStart / goalTarget) * 100; 
    } else if (totalPnLSinceGoalStart >= 0) {
        goalProgress = 100;
    }
  
    return {
      progress: Math.max(0, Math.min(100, goalProgress)),
      currentValue: currentEquity,
      startingEquity: startEquity,
      pnlSinceStart: totalPnLSinceGoalStart
    };
  }, [activeGoal, trades, profile]);


  useEffect(() => {
    if (activeGoal && firestore && user?.uid && !isNaN(progress)) {
      const updateAndNotify = async () => {
        if (activeGoal.progress !== progress) {
          updateGoal(firestore, user.uid, activeGoal.id, {
            progress: progress,
            currentValue: currentValue
          });
        }
        
        const notifiedMilestones = activeGoal.notifiedMilestones || [];
        const checkAndNotify = async (milestone: number, title: string, description: string) => {
          if (progress >= milestone && !notifiedMilestones.includes(milestone)) {
            await createNotification(firestore, user.uid, {
              title,
              category: 'goal',
              icon: 'Goal',
              type: 'success',
              message: description,
            });
            updateGoal(firestore, user.uid, activeGoal.id, { notifiedMilestones: [...notifiedMilestones, milestone] });
          }
        };

        await checkAndNotify(80, 'Goal Nearing Completion!', `You've reached 80% of your goal "${activeGoal.name}". Keep up the great work!`);
        await checkAndNotify(100, 'Goal Achieved!', `Congratulations! You've successfully completed your goal: "${activeGoal.name}".`);
      };

      updateAndNotify();
    }
  }, [progress, currentValue, activeGoal, firestore, currency, user?.uid]);

  const handleEditClick = (goal: Goal) => {
    setEditingGoal(goal);
    setIsDrawerOpen(true);
  };
  
  const handleNewGoalClick = () => {
    setEditingGoal(null);
    setIsDrawerOpen(true);
  };

  const handleSaveGoal = async (goalData: { id?: string; name: string; target: number }) => {
    if (!firestore || !user) return;
    setIsProcessing(true);

    try {
        if (goalData.id) {
            await updateGoal(firestore, user.uid, goalData.id, {
                name: goalData.name,
                target: formatCurrency(goalData.target, currency),
            });
            toast({ title: 'Success', description: 'Goal updated!' });
        } else {
            const newGoal: Omit<Goal, 'id'> = {
                userId: user.uid,
                name: goalData.name,
                target: formatCurrency(goalData.target, currency),
                status: 'active' as const,
                progress: 0,
                currentValue: profile?.accountBalance || 0,
                notifiedMilestones: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            await createGoal(firestore, user.uid, newGoal);
            toast({ title: 'Success', description: 'Goal created successfully!' });
        }
        setIsDrawerOpen(false);
    } catch (error) {
        console.error('Error saving goal:', error);
        toast({ title: 'Error', description: 'Failed to save goal.', variant: 'destructive' });
    } finally {
        setIsProcessing(false);
    }
  };
  
  const handleDeleteGoal = async () => {
    if (!firestore || !user?.uid || !actionToConfirm) return;
    setIsProcessing(true);
    try {
      await deleteGoal(firestore, user.uid, actionToConfirm.goal.id);
      toast({ title: 'Success', description: 'Goal deleted successfully!' });
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast({ title: 'Error', description: 'Failed to delete goal. Please try again.', variant: 'destructive' });
    } finally {
        setIsProcessing(false);
        setActionToConfirm(null);
    }
  };

  const handleActivateGoal = async (goal: Goal) => {
    if (!firestore || !goals || !user?.uid) return;
    try {
      const updates = goals.map(g => {
        if (g.id !== goal.id && g.status === 'active') {
          return updateGoal(firestore, user.uid!, g.id, { status: 'paused' });
        }
        return Promise.resolve();
      });

      await Promise.all(updates);

      await updateGoal(firestore, user.uid, goal.id, { status: 'active', startDate: new Date() });
      toast({ title: 'Success', description: 'Goal activated!' });
    } catch (error) {
      console.error('Error activating goal:', error);
      toast({ title: 'Error', description: 'Failed to activate goal. Please try again.', variant: 'destructive' });
    }
  };
  
  const getDaysLeft = (endDate: Goal['endDate']) => {
    if (!endDate) return null;
    const end = endDate instanceof Timestamp ? endDate.toDate() : new Date(endDate);
    const days = differenceInDays(end, new Date());
    if (days < 0) return "Overdue";
    if (days === 0) return "Ends today";
    return `${days} day${days !== 1 ? 's' : ''} left`;
  }
  
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, goalId: string) => {
    if (!isMobile) return;
    const startX = e.touches[0].clientX;
    setSwipeState(prev => ({ ...prev, [goalId]: { x: 0, startX } }));
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>, goalId: string) => {
    if (!isMobile || !swipeState[goalId]) return;
    const currentX = e.touches[0].clientX;
    const deltaX = currentX - swipeState[goalId].startX;
    // Cap swipe distance
    const newX = Math.max(-100, Math.min(100, deltaX));
    setSwipeState(prev => ({ ...prev, [goalId]: { ...prev[goalId], x: newX } }));
  };

  const handleTouchEnd = (goal: Goal) => {
    if (!isMobile) return;
    const swipeData = swipeState[goal.id];
    if (!swipeData) return;

    if (swipeData.x < -80) { // Swipe left for delete
        setActionToConfirm({action: 'delete', goal});
    } else if (swipeData.x > 80) { // Swipe right for edit
        handleEditClick(goal);
    }
    
    // Reset swipe state to snap back
    setSwipeState(prev => {
        const newState = { ...prev };
        delete newState[goal.id];
        return newState;
    });
  };

  const handleConfirmAction = () => {
    if (!actionToConfirm) return;
    if (actionToConfirm.action === 'delete') {
      handleDeleteGoal();
    }
  };

  const isFreePlan = profile?.plan === 'free';
  const canCreateGoal = !isFreePlan;


  if (dataLoading) {
    return <GoalsTargetsSkeleton />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
        <GoalEditDrawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            goal={editingGoal}
            onSave={handleSaveGoal}
            currency={currency}
            isProcessing={isProcessing}
        />

        <AlertDialog open={!!actionToConfirm} onOpenChange={(open) => !open && setActionToConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                {actionToConfirm?.action === 'delete' ? `This will permanently delete the goal "${actionToConfirm.goal.name}".` : `You are about to edit the goal "${actionToConfirm?.goal.name}".`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isProcessing} onClick={() => setActionToConfirm(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleConfirmAction} 
                disabled={isProcessing} 
                className={actionToConfirm?.action === 'delete' ? "bg-destructive hover:bg-destructive/90" : ""}
              >
                {isProcessing ? <ReloadIcon className="mr-2 h-4 w-4 animate-spin" /> : (actionToConfirm?.action === 'delete' ? 'Delete' : 'Edit')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>


        {activeGoal && (
            <Card className="shadow-lg border-primary/20">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl flex items-center gap-3">
                      <Trophy className="h-6 w-6 text-primary"/>
                      <span>Active Goal: {activeGoal.name}</span>
                    </CardTitle>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div tabIndex={0}>
                            <Button variant="outline" onClick={handleNewGoalClick} disabled={!canCreateGoal}>
                              <PlusIcon className="mr-2 h-4 w-4" /> New Goal
                            </Button>
                          </div>
                        </TooltipTrigger>
                        {!canCreateGoal && (
                          <TooltipContent>
                            <p>Creating multiple goals is a Pro feature. Please upgrade.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <CardDescription>
                    This is your primary focus. Progress is updated automatically from your trade logs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex justify-between items-end">
                            <span className="text-sm font-medium text-muted-foreground">Progress</span>
                            <span className="text-2xl font-bold text-primary">{progress.toFixed(2)}%</span>
                        </div>
                        <Progress value={progress} className="h-3" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        <div className="p-4 bg-muted/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Starting Equity</p>
                            <p className="text-xl font-bold text-foreground">{formatCurrency(startingEquity, currency)}</p>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Current Equity</p>
                            <p className="text-xl font-bold text-foreground">{formatCurrency(currentValue, currency)}</p>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg">
                             <p className="text-sm text-muted-foreground">P/L Since Start</p>
                             <p className={cn("text-xl font-bold", pnlSinceStart >= 0 ? "text-success" : "text-destructive")}>{formatCurrency(pnlSinceStart, currency)}</p>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Target P/L</p>
                            <p className="text-xl font-bold text-foreground">{activeGoal.target}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        )}

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-foreground">All Goals</h3>
            {!activeGoal && (
              <Button onClick={handleNewGoalClick}>
                <PlusIcon className="mr-2 h-4 w-4" /> New Goal
              </Button>
            )}
          </div>
          {goals && goals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((goal) => {
                  const daysLeft = getDaysLeft(goal.endDate);
                  const isPaused = goal.status === 'paused';
                  const isCompleted = goal.status === 'completed';
                  const currentSwipe = swipeState[goal.id] || { x: 0 };


                  return (
                    <div key={goal.id} className="relative overflow-hidden rounded-lg">
                       <div className="absolute inset-y-0 left-0 flex items-center justify-start bg-blue-600" style={{ width: `${Math.max(0, currentSwipe.x)}px`, opacity: Math.max(0, currentSwipe.x)/100 }}>
                            <Edit className="h-5 w-5 text-white mx-4" />
                        </div>
                        <div className="absolute inset-y-0 right-0 flex items-center justify-end bg-destructive" style={{ width: `${Math.abs(Math.min(0, currentSwipe.x))}px`, opacity: Math.abs(Math.min(0, currentSwipe.x))/100 }}>
                            <Trash2 className="h-5 w-5 text-white mx-4" />
                        </div>
                        <div
                            style={{ transform: `translateX(${currentSwipe.x}px)` }}
                            className="transition-transform duration-200 ease-out"
                            onTouchStart={(e) => handleTouchStart(e, goal.id)}
                            onTouchMove={(e) => handleTouchMove(e, goal.id)}
                            onTouchEnd={() => handleTouchEnd(goal)}
                        >
                            <Card className={cn("flex flex-col h-full", isPaused && "opacity-60")}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-base">{goal.name}</CardTitle>
                                        {!isMobile &&
                                            <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditClick(goal)}><Pencil1Icon className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setActionToConfirm({action: 'delete', goal})}><TrashIcon className="h-4 w-4" /></Button>
                                            </div>
                                        }
                                    </div>
                                    <CardDescription>Target: <span className="font-medium text-foreground">{goal.target}</span></CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 flex-grow">
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Progress</span>
                                            <span>{goal.status === 'active' ? progress.toFixed(1) : goal.progress?.toFixed(1) || '0.0'}%</span>
                                        </div>
                                        <Progress value={goal.status === 'active' ? progress : goal.progress} className="h-2" />
                                    </div>
                                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                                        {goal.linkedStrategy && goal.linkedStrategy !== 'None' && <span className="flex items-center gap-1"><Link2Icon className="h-3 w-3"/> {goal.linkedStrategy}</span>}
                                        {daysLeft && <span className="flex items-center gap-1"><CalendarIcon className="h-3 w-3"/> {daysLeft}</span>}
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    {isPaused && (
                                        <Button variant="outline" size="sm" className="w-full" onClick={() => handleActivateGoal(goal)}>
                                            <PlayIcon className="h-4 w-4 mr-2" /> Activate
                                        </Button>
                                    )}
                                    {goal.status === 'active' && !isCompleted && (
                                    <Button variant="secondary" size="sm" className="w-full">
                                        <Trophy className="h-4 w-4 mr-2 text-yellow-500" /> Active Goal
                                    </Button>
                                    )}
                                    {isCompleted && (
                                        <div className="flex items-center justify-center w-full text-sm font-medium text-green-600">
                                            <CheckCircledIcon className="h-4 w-4 mr-2" /> Completed
                                        </div>
                                    )}
                                </CardFooter>
                            </Card>
                        </div>
                    </div>
                  )
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-card rounded-lg border-2 border-dashed">
              <TargetIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium text-foreground">No Goals Created Yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">Set a target to start tracking your progress.</p>
              <Button className="mt-6" onClick={handleNewGoalClick} disabled={!canCreateGoal}>
                <PlusIcon className="mr-2 h-4 w-4" /> Create Your First Goal
              </Button>
            </div>
          )}
        </section>
      </div>
  );
}
