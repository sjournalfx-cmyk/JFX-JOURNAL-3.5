
import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from './ui/button';
import { Trash2 } from 'lucide-react';

interface MermaidEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  promptValue: string;
  onPromptChange: (value: string) => void;
}

const MermaidEditor: React.FC<MermaidEditorProps> = ({
  value,
  onChange,
  className,
  promptValue,
  onPromptChange
}) => {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  const autoResize = (ref: React.RefObject<HTMLTextAreaElement>) => {
    if (ref.current) {
        ref.current.style.height = 'auto';
        ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    autoResize(editorRef);
  }, [value]);

  useEffect(() => {
    autoResize(promptRef);
  }, [promptValue]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);

      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  return (
    <div className={cn("h-full flex flex-col", className)}>
      <Tabs defaultValue="code" className="h-full flex flex-col">
        <div className="flex justify-between items-center border-b border-border pr-2">
            <TabsList className="w-full justify-start bg-transparent rounded-none px-0 border-b-0">
            <TabsTrigger
                value="code"
                className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
                Mermaid Code
            </TabsTrigger>
            <TabsTrigger
                value="prompt"
                className="rounded-t-lg rounded-b-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
            >
                AI Prompt
            </TabsTrigger>
            </TabsList>
            <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => {
                    onChange('');
                    onPromptChange('');
                }}
                aria-label="Delete all code"
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>

        <TabsContent value="code" className="flex-1 mt-0 h-full">
          <div className="h-full">
            <textarea
              ref={editorRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter your mermaid code here..."
              className="w-full h-full p-4 bg-background text-sm rounded-b-lg focus:outline-none resize-none font-mono"
              spellCheck="false"
            />
          </div>
        </TabsContent>

        <TabsContent value="prompt" className="flex-1 mt-0 h-full">
          <div className="h-full">
            <textarea
              ref={promptRef}
              value={promptValue}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="Describe the diagram you want to create..."
              className="w-full h-full p-4 bg-background text-sm rounded-b-lg focus:outline-none resize-none"
              spellCheck="false"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MermaidEditor;
