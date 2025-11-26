
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { cn } from '@/lib/utils';
import { generateMermaidDiagram } from '@/ai/flows/generate-mermaid-diagram';
import { useToast } from '@/hooks/use-toast';
import mermaid from 'mermaid';
import { useFirebase } from '@/firebase';
import { StatefulButton } from './ui/stateful-button';
import { logFeatureUsage } from '@/lib/firebase/analytics-service';

interface MermaidPromptProps {
  prompt: string;
  onDiagramGenerated: (diagram: string) => void;
  className?: string;
}

const MermaidPrompt: React.FC<MermaidPromptProps> = ({ prompt, onDiagramGenerated, className }) => {
  const [buttonState, setButtonState] = useState<"idle" | "loading" | "success">("idle");
  const { toast } = useToast();
  const { user, firestore } = useFirebase();

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
    });
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Empty prompt",
        description: "Please enter a description of the diagram you want to create",
        variant: "destructive",
      });
      return;
    }
    if (!user || !firestore) {
        toast({
            title: "Authentication Error",
            description: "You must be logged in to use this feature.",
            variant: "destructive",
        });
        return;
    }

    try {
      setButtonState("loading");
      await logFeatureUsage(firestore, user.uid, 'ai-diagram-generation');
      const result = await generateMermaidDiagram({ description: prompt, userId: user.uid });
      
      // Validate the generated code
      try {
        await mermaid.parse(result.diagram);
        onDiagramGenerated(result.diagram);
        toast({
          title: "Diagram generated",
          description: "Your diagram has been generated successfully",
        });
        setButtonState("success");
      } catch (parseError) {
        toast({
          title: "Invalid diagram generated",
          description: "The AI generated invalid Mermaid code. Please try rephrasing your prompt.",
          variant: "destructive",
        });
        setButtonState("idle");
      }
    } catch (error: any) {
      toast({
        title: "Generation failed",
        description: error.message || "Failed to generate diagram",
        variant: "destructive",
      });
      setButtonState("idle");
    } finally {
        setTimeout(() => {
            if (buttonState !== 'idle') {
                setButtonState('idle');
            }
        }, 2000);
    }
  };

  return (
    <div className={cn("flex items-center space-x-3", className)}>
      <StatefulButton
        onClick={handleGenerate}
        disabled={buttonState === 'loading' || !prompt.trim()}
        buttonState={buttonState}
        className="min-w-32 bg-primary/90 hover:bg-primary transition-all duration-300"
      >
        Generate
      </StatefulButton>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Using AI to generate diagrams
      </p>
    </div>
  );
};

export default MermaidPrompt;
