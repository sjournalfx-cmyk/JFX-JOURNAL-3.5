
import React, { useRef, useState } from 'react';
import {
    Hand,
    MousePointer,
    RectangleHorizontal,
    Circle,
    ArrowRight,
    Brush,
    Type,
    Image as ImageIcon,
    ZoomIn,
    ZoomOut,
    RefreshCw,
    Download,
    Save,
    FolderOpen,
    Minus,
    Undo,
    Redo,
    Palette,
    Trash2,
    FilePlus2,
    Loader2,
    Users, // Changed from Share2
  } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from './ui/separator';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';
import { Slider } from './ui/slider';


  interface ToolbarProps {
    activeTool: string;
    setTool: (tool: string) => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onReset: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    onExport?: () => void;
    onSave?: () => void;
    isSaving?: boolean;
    onLoad?: () => void;
    onNew?: () => void;
    onDelete?: () => void;
    onShare?: () => void;
    isShapeSelected?: boolean;
    toolColor: string;
    setToolColor: (color: string) => void;
    toolSize: number;
    setToolSize: (size: number) => void;
  }
  
  const Toolbar = ({ activeTool, setTool, onZoomIn, onZoomOut, onReset, onUndo, onRedo, canUndo, canRedo, onExport, onSave, isSaving, onLoad, onNew, onDelete, onShare, isShapeSelected, toolColor, setToolColor, toolSize, setToolSize }: ToolbarProps) => {
    const [showColorPalette, setShowColorPalette] = useState(false);
    const [showSizeSlider, setShowSizeSlider] = useState(false);
    const colorButtonRef = useRef<HTMLButtonElement>(null);
    const colorPaletteRef = useRef<HTMLDivElement>(null);
    const sizeButtonRef = useRef<HTMLButtonElement>(null);
    const sizeSliderRef = useRef<HTMLDivElement>(null);

    const colors = [
        '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
        '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
        '#f1f5f9', '#475569',
    ];

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
          if (
            colorPaletteRef.current &&
            colorButtonRef.current &&
            !colorPaletteRef.current.contains(event.target as Node) &&
            !colorButtonRef.current.contains(event.target as Node)
          ) {
            setShowColorPalette(false);
          }
          if (
            sizeSliderRef.current &&
            sizeButtonRef.current &&
            !sizeSliderRef.current.contains(event.target as Node) &&
            !sizeButtonRef.current.contains(event.target as Node)
          ) {
            setShowSizeSlider(false);
          }
        };
    
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
        };
      }, []);

    const handleToolClick = (toolName: string) => {
      setTool(toolName);
    };

    const tools = [
        { name: 'select', icon: MousePointer, label: 'Select (V)' },
        { name: 'pan', icon: Hand, label: 'Pan (H)' },
        { name: 'rect', icon: RectangleHorizontal, label: 'Rectangle (R)' },
        { name: 'circle', icon: Circle, label: 'Circle (C)' },
        { name: 'line', icon: Minus, label: 'Line (L)' },
        { name: 'arrow', icon: ArrowRight, label: 'Arrow (A)' },
        { name: 'pen', icon: Brush, label: 'Pen (P)' },
        { name: 'text', icon: Type, label: 'Text (T)' },
        { name: 'image', icon: ImageIcon, label: 'Image (I)' },
    ];
    
    const actionTools = [
        { name: 'new', icon: FilePlus2, label: 'New', action: onNew },
        { name: 'save', icon: isSaving ? Loader2 : Save, label: 'Save', action: onSave, disabled: isSaving, className: isSaving ? 'animate-spin' : '' },
        { name: 'load', icon: FolderOpen, label: 'Load', action: onLoad },
        { name: 'export', icon: Download, label: 'Export', action: onExport },
        { name: 'share', icon: Users, label: 'Live Collaboration', action: onShare },
        { name: 'delete', icon: Trash2, label: 'Delete', action: onDelete, disabled: !isShapeSelected },
    ]

    const historyTools = [
        { name: 'undo', icon: Undo, label: 'Undo', action: onUndo, disabled: !canUndo },
        { name: 'redo', icon: Redo, label: 'Redo', action: onRedo, disabled: !canRedo },
    ]

    const viewTools = [
        { name: 'zoomIn', icon: ZoomIn, label: 'Zoom In', action: onZoomIn },
        { name: 'zoomOut', icon: ZoomOut, label: 'Zoom Out', action: onZoomOut },
        { name: 'reset', icon: RefreshCw, label: 'Reset View', action: onReset },
    ]

    return (
        <TooltipProvider>
            <div className="p-2 bg-card border rounded-lg shadow-md">
                <div className="flex items-center space-x-2">
                    {tools.map((tool) => (
                        <Tooltip key={tool.name}>
                            <TooltipTrigger asChild>
                            <Button
                                variant={activeTool === tool.name ? 'secondary' : 'ghost'}
                                size="icon"
                                onClick={() => handleToolClick(tool.name)}
                            >
                                <tool.icon className="h-5 w-5" />
                            </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>{tool.label}</p></TooltipContent>
                        </Tooltip>
                    ))}
                    <Separator orientation="vertical" className="h-8" />
                    <div className="relative">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button ref={colorButtonRef} onClick={() => setShowColorPalette(!showColorPalette)} variant="ghost" size="icon" className="flex items-center">
                                    <Palette className="h-5 w-5" />
                                    <div className="w-4 h-4 rounded-full border border-foreground/50 ml-1.5" style={{ backgroundColor: toolColor }}></div>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>Select Color</p></TooltipContent>
                        </Tooltip>
                        {showColorPalette && (
                            <div ref={colorPaletteRef} className="absolute top-full mt-2 w-48 p-2 bg-card rounded-lg shadow-xl z-50 border border-border">
                                <div className="grid grid-cols-8 gap-1">
                                    {colors.map((color) => (
                                        <button key={color} className="w-5 h-5 rounded-full cursor-pointer hover:scale-110 transition-transform border border-border" style={{ backgroundColor: color }} onClick={() => { setToolColor(color); setShowColorPalette(false); }} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="relative">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button ref={sizeButtonRef} onClick={() => setShowSizeSlider(!showSizeSlider)} variant="ghost" size="icon" className="flex items-center">
                                    <div className="w-5 h-5 flex items-center justify-center">
                                        <div className="rounded-full bg-foreground" style={{ width: `${Math.max(2, toolSize / 2)}px`, height: `${Math.max(2, toolSize / 2)}px`}}></div>
                                    </div>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>Select Size</p></TooltipContent>
                        </Tooltip>
                        {showSizeSlider && (
                            <div ref={sizeSliderRef} className="absolute top-full mt-2 w-40 p-2 bg-card rounded-lg shadow-xl z-50 border border-border">
                                <Slider value={[toolSize]} onValueChange={([val]) => setToolSize(val)} max={50} step={1} />
                            </div>
                        )}
                    </div>
                    <Separator orientation="vertical" className="h-8" />
                    {historyTools.map((tool) => (
                         <Tooltip key={tool.name}>
                            <TooltipTrigger asChild>
                            <Button variant='ghost' size="icon" onClick={tool.action} disabled={tool.disabled}>
                                <tool.icon className="h-5 w-5" />
                            </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>{tool.label}</p></TooltipContent>
                        </Tooltip>
                    ))}
                    <Separator orientation="vertical" className="h-8" />
                    {viewTools.map((tool) => (
                         <Tooltip key={tool.name}>
                            <TooltipTrigger asChild>
                            <Button variant='ghost' size="icon" onClick={tool.action}>
                                <tool.icon className="h-5 w-5" />
                            </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>{tool.label}</p></TooltipContent>
                        </Tooltip>
                    ))}
                    <Separator orientation="vertical" className="h-8" />
                    {actionTools.map((tool) => (
                         <Tooltip key={tool.name}>
                            <TooltipTrigger asChild>
                            <Button variant='ghost' size="icon" onClick={tool.action} disabled={tool.disabled}>
                                <tool.icon className={`h-5 w-5 ${tool.className || ''}`} />
                            </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>{tool.label}</p></TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            </div>
        </TooltipProvider>
    );
  };
  
  export default Toolbar;
