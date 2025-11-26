
import React, { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import { Loader2, Wand2, ZoomIn, ZoomOut, RefreshCw, Lock, Unlock, Move, Maximize, Minimize, Download, Copy, FileImage, FileText, BookCopy, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { fixMermaidDiagram } from '@/ai/flows/fix-mermaid-diagram';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Separator } from './ui/separator';
import { SheetTrigger } from './ui/sheet';
import { useFirebase } from '@/firebase';

interface MermaidPreviewProps {
  code: string;
  onCodeChange: (newCode: string) => void;
  className?: string;
  onFavorite: (code: string) => void;
  isFreePlan?: boolean;
}

const MermaidPreview: React.FC<MermaidPreviewProps> = ({ code, onCodeChange, className, onFavorite, isFreePlan }) => {
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isFixing, setIsFixing] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useFirebase();

  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isPanMode, setIsPanMode] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [isLocked, setIsLocked] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
    });
  }, []);

  const handleZoom = (zoomIn: boolean) => {
    setScale(prev => Math.max(0.1, prev + (zoomIn ? 0.1 : -0.1)));
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
    setIsPanMode(false);
  };
  
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (isLocked || !isPanMode || !previewRef.current?.contains(e.target as Node)) return;
    e.preventDefault();
    setIsPanning(true);
    setStartPan({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [isLocked, isPanMode, position.x, position.y]);

  const onMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning && !isLocked && isPanMode) {
      e.preventDefault();
      setPosition({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    }
  }, [isPanning, isLocked, isPanMode, startPan.x, startPan.y]);
  
  const onWheel = useCallback((e: React.WheelEvent) => {
    if (isLocked || !previewRef.current?.contains(e.target as Node)) return;
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setScale(prev => Math.max(0.1, prev * zoomFactor));
  }, [isLocked]);

  const handleFullScreen = () => {
    if (!containerRef.current) return;
    if (!isFullScreen) {
        containerRef.current.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullScreenChange = () => {
        setIsFullScreen(document.fullscreenElement !== null);
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);

    return () => {
        document.removeEventListener('fullscreenchange', handleFullScreenChange);
    };
}, []);


  useEffect(() => {
    const renderDiagram = async () => {
      if (!code.trim()) {
        setSvg('');
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      await new Promise(resolve => setTimeout(resolve, 300)); // Debounce rendering

      try {
        await mermaid.parse(code);
        const { svg } = await mermaid.render('mermaid-diagram', code);
        setSvg(svg);
        handleReset();
        setIsLocked(true);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to render diagram';
        setError(errorMessage);
        setSvg('');
      } finally {
        setLoading(false);
      }
    };

    renderDiagram();
  }, [code]);

  const handleAutoFix = async () => {
    if (!error || !user) return;

    setIsFixing(true);
    toast({
      title: "🤖 Auto-Fixing Diagram",
      description: "The AI is working on correcting your Mermaid code...",
    });

    try {
      const result = await fixMermaidDiagram({
        invalidCode: code,
        errorMessage: error,
        userId: user.uid,
      });

      if (result.fixedCode) {
        onCodeChange(result.fixedCode);
        toast({
          title: "✅ Diagram Fixed",
          description: "The AI has corrected the diagram code.",
        });
      } else {
        throw new Error("AI did not return a fix.");
      }
    } catch (fixError: any) {
      toast({
        variant: "destructive",
        title: "Fix Failed",
        description: fixError.message || "The AI was unable to fix the diagram. Please try adjusting the code manually.",
      });
    } finally {
      setIsFixing(false);
    }
  };

  const handleExport = (format: 'svg' | 'png' | 'code') => {
    const diagramName = 'diagram';

    if (format === 'code') {
      navigator.clipboard.writeText(code);
      toast({ title: "Code Copied", description: "Mermaid code copied to clipboard." });
      return;
    }

    if (!svg) {
      toast({ variant: "destructive", title: "Export Failed", description: "No diagram to export." });
      return;
    }

    if (format === 'svg') {
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${diagramName}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "SVG Exported", description: "Diagram downloaded as an SVG file." });
    }

    if (format === 'png') {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        // Set canvas size to match image, adding padding
        const padding = 20;
        canvas.width = img.width + padding * 2;
        canvas.height = img.height + padding * 2;

        // Fill background
        ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#0A1429' : '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw image in the center
        ctx.drawImage(img, padding, padding);

        // Trigger download
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${diagramName}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast({ title: "PNG Exported", description: "Diagram downloaded as a PNG file." });
      };
      
      img.onerror = () => {
        toast({ variant: "destructive", title: "Export Failed", description: "Could not load diagram image for export." });
      }

      img.src = url;
    }
  };


  return (
    <div
      className={cn("h-full w-full flex flex-col bg-card border rounded-lg", className)}
      ref={containerRef}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      <div className="flex items-center justify-between p-2 border-b">
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleZoom(true)}><ZoomIn className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleZoom(false)}><ZoomOut className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleReset}><RefreshCw className="h-4 w-4" /></Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setIsLocked(!isLocked)}>
            {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </Button>
            <Button variant={isPanMode ? "secondary" : "outline"} size="icon" className="h-8 w-8" onClick={() => setIsPanMode(!isPanMode)} aria-label="Pan diagram">
            <Move className="h-4 w-4" />
            </Button>
        </div>

        <div className="flex-grow flex justify-center items-center gap-2">
            <SheetTrigger asChild>
                <Button variant="outline" disabled={isFreePlan}>
                    <BookCopy className="mr-2 h-4 w-4" /> Templates
                </Button>
            </SheetTrigger>
            <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => onFavorite(code)}>
              <Star className="h-4 w-4 text-yellow-400" />
            </Button>
        </div>
        
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={handleFullScreen}>
            {isFullScreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </Button>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8">
                <Download className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => handleExport('code')}>
                <Copy className="mr-2 h-4 w-4" />
                <span>Copy Code</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleExport('svg')}>
                <FileImage className="mr-2 h-4 w-4" />
                <span>Download SVG</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleExport('png')}>
                <FileText className="mr-2 h-4 w-4" />
                <span>Download PNG</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      <div
        ref={previewRef}
        className={cn("flex-1 w-full overflow-hidden relative", { 'cursor-grab': isPanMode && !isPanning, 'cursor-grabbing': isPanning })}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onWheel={onWheel}
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-20">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
          </div>
        )}
        <div
          className="diagram-container h-full flex items-center justify-center relative transition-transform duration-75"
          style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${scale})` }}
        >
          {error && !loading && (
            <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg animate-fade-in w-full max-w-md">
              <div className="flex justify-between items-start">
                <h3 className="text-red-600 dark:text-red-400 font-medium mb-2">Diagram Error</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAutoFix}
                  disabled={isFixing || isFreePlan}
                  className="border-red-300 dark:border-red-700 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40"
                >
                  {isFixing ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : (isFreePlan ? <Lock className="h-4 w-4 mr-2" /> : <Wand2 className="h-4 w-4 mr-2" />)}
                  Auto-Fix with AI
                </Button>
              </div>
              <pre className="text-red-500 dark:text-red-300 text-sm whitespace-pre-wrap font-mono mt-4 bg-red-100 dark:bg-red-900/30 p-3 rounded-md">{error}</pre>
            </div>
          )}

          {!loading && !error && svg ? (
            <div
              className="animate-scale-in w-full h-full flex items-center justify-center"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            !loading && !error && (
              <div className="text-center text-slate-400 dark:text-slate-500 animate-fade-in">
                <p>Your diagram will appear here</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default MermaidPreview;
