
'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { diagramTemplates } from '@/lib/mermaid-templates';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const onboardingSteps = [
  {
    title: 'Diagrams: Visualise your trading rules',
    content: 'Create flowcharts to capture entry rules, risk rules, and trade-review checklists.'
  },
  {
    title: 'How it helps',
    content: 'Click any node to open the trades that match that rule. Hover to see win rate and avg P/L. Save templates to reuse.'
  },
  {
    title: 'Quick start',
    content: "Try the ‘Entry Decision’ template → edit your indicator values → click ‘Save’. Press ‘Run review’ to link to your last 50 trades."
  }
];

export default function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < onboardingSteps.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{onboardingSteps[step].title}</DialogTitle>
          <DialogDescription>
            {onboardingSteps[step].content}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center my-4">
          <div className="flex space-x-2">
            {onboardingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${step === index ? 'bg-primary' : 'bg-muted'}`}
              />
            ))}
          </div>
        </div>
        <DialogFooter>
          {step > 0 && (
            <Button variant="ghost" onClick={handlePrev}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          )}
          <div className="flex-grow" />
          <Button onClick={handleNext}>
            {step === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
