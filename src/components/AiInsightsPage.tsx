
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BrainCircuit } from 'lucide-react';

export default function AiInsightsPage() {
  return (
    <div className="animate-fade-in space-y-8 flex flex-col items-center justify-center text-center h-full min-h-[50vh]">
        <div className="bg-primary/10 p-4 rounded-full">
            <BrainCircuit className="h-10 w-10 text-primary" />
        </div>
        <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                AI Insights Coming Soon
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
                This feature is currently a prototype. We are hard at work developing a powerful AI analysis tool that will provide deep, text-based insights into your trading patterns. Stay tuned!
            </p>
        </div>
    </div>
  );
}
