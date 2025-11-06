"use client";

import { useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  FileUp,
  Save,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ToolbarSection = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-1">{children}</div>
);

const ToolbarButton = ({ icon: Icon, tooltip }: { icon: React.ElementType, tooltip: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={tooltip}>
        <Icon className="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>{tooltip}</p>
    </TooltipContent>
  </Tooltip>
);

export function DocumentEditor() {
  const [content, setContent] = useState(
`Title: The Future of Writing

In an era of rapid technological advancement, the art of writing is undergoing a profound transformation. Digital tools and AI-powered assistants are reshaping how we create, edit, and share our thoughts.

This document serves as a canvas for exploration, a space to articulate ideas and craft narratives in this new landscape.`
  );

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg border-border/60 transition-all duration-300 animate-in fade-in zoom-in-95">
      <CardHeader className="p-3">
        <TooltipProvider delayDuration={100}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              <ToolbarSection>
                <ToolbarButton icon={FileText} tooltip="New" />
                <ToolbarButton icon={Save} tooltip="Save" />
                <ToolbarButton icon={FileUp} tooltip="Import" />
              </ToolbarSection>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <ToolbarSection>
                <ToolbarButton icon={Bold} tooltip="Bold" />
                <ToolbarButton icon={Italic} tooltip="Italic" />
                <ToolbarButton icon={Underline} tooltip="Underline" />
                <ToolbarButton icon={Strikethrough} tooltip="Strikethrough" />
              </ToolbarSection>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <ToolbarSection>
                <ToolbarButton icon={List} tooltip="Bulleted List" />
                <ToolbarButton icon={ListOrdered} tooltip="Numbered List" />
              </ToolbarSection>
            </div>
            <Button>Submit</Button>
          </div>
        </TooltipProvider>
      </CardHeader>
      <Separator />
      <CardContent className="p-0">
        <Textarea
          placeholder="Start writing your document here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full min-h-[70vh] rounded-none border-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 p-12 text-base font-body leading-relaxed bg-transparent"
          aria-label="Document Content"
        />
      </CardContent>
    </Card>
  );
}
