
'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, CheckCircle, XCircle, Star } from 'lucide-react';
import Image from 'next/image';

interface TutorialStep {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'quiz' | 'action';
  quizQuestion?: string;
  quizOptions?: string[];
  correctAnswer?: number;
  actionLabel?: string;
  imageUrl?: string;
}

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutorial: {
    id: string;
    title: string;
    description: string;
    steps: TutorialStep[];
    category: string;
    estimatedTime: number; // in minutes
  };
  onComplete: (tutorialId: string, score?: number) => void;
}

export default function TutorialModal({ isOpen, onClose, tutorial, onComplete }: TutorialModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setAnswers({});
      setShowResult(false);
      setQuizScore(0);
    }
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < tutorial.steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Calculate quiz score
      const quizSteps = tutorial.steps.filter(step => step.type === 'quiz');
      const correctAnswers = quizSteps.filter((step, index) => {
        const quizIndex = tutorial.steps.indexOf(step);
        return answers[quizIndex] === step.correctAnswer;
      }).length;
      const score = quizSteps.length > 0 ? (correctAnswers / quizSteps.length) * 100 : 100;
      setQuizScore(score);
      setShowResult(true);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAnswer = (stepIndex: number, answerIndex: number) => {
    setAnswers(prev => ({ ...prev, [stepIndex]: answerIndex }));
  };

  const handleComplete = () => {
    onComplete(tutorial.id, quizScore);
    onClose();
  };

  const progress = ((currentStep + 1) / tutorial.steps.length) * 100;
  const currentStepData = tutorial.steps[currentStep];

  if (showResult) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Tutorial Complete!</DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              {quizScore >= 80 ? (
                <CheckCircle className="h-16 w-16 text-green-500" />
              ) : (
                <XCircle className="h-16 w-16 text-yellow-500" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{tutorial.title}</h3>
              <p className="text-muted-foreground">{tutorial.description}</p>
            </div>
            {tutorial.steps.some(step => step.type === 'quiz') && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Quiz Score</p>
                <div className="flex items-center justify-center space-x-2">
                  <Progress value={quizScore} className="w-32" />
                  <span className="font-semibold">{Math.round(quizScore)}%</span>
                </div>
              </div>
            )}
            <Badge variant={quizScore >= 80 ? 'default' : 'secondary'}>
              {quizScore >= 80 ? 'Passed' : 'Review Recommended'}
            </Badge>
          </div>
          <DialogFooter>
            <Button onClick={handleComplete} className="w-full">
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-2">
            <DialogTitle>{tutorial.title}</DialogTitle>
            <p className="text-sm text-muted-foreground">{tutorial.description}</p>
            <div className="flex items-center justify-between">
              <Badge variant="outline">{tutorial.category}</Badge>
              <span className="text-xs text-muted-foreground">
                Step {currentStep + 1} of {tutorial.steps.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{currentStepData.title}</h3>

                {currentStepData.imageUrl && (
                  <div className="my-4 rounded-lg border overflow-hidden">
                    <Image
                      src={currentStepData.imageUrl}
                      alt={currentStepData.title}
                      width={800}
                      height={600}
                      className="w-full h-auto object-contain"
                      data-ai-hint="screenshot interface"
                    />
                  </div>
                )}

                <div className="prose prose-sm max-w-none">
                  <p>{currentStepData.content}</p>
                </div>

                {currentStepData.type === 'quiz' && currentStepData.quizQuestion && (
                  <div className="space-y-3">
                    <p className="font-medium">{currentStepData.quizQuestion}</p>
                    <div className="space-y-2">
                      {currentStepData.quizOptions?.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleAnswer(currentStep, index)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            answers[currentStep] === index
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentStepData.type === 'action' && currentStepData.actionLabel && (
                  <div className="flex justify-center">
                    <Button variant="outline">
                      {currentStepData.actionLabel}
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <Button onClick={handleNext}>
            {currentStep === tutorial.steps.length - 1 ? 'Complete' : 'Next'}
            {currentStep < tutorial.steps.length - 1 && (
              <ChevronRight className="h-4 w-4 ml-2" />
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
