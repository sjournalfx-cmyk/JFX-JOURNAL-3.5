
'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { createNote, updateNote, deleteNote } from '@/lib/firebase/trading-service';
import { Note } from '@/lib/types';
import {
    Plus, Pencil, List, ListChecks, Highlighter, Paintbrush, Loader2 as ReloadIcon, Save as DiscIcon,
    CheckSquare, Eye, X as Cross2Icon, Shield, List as ClipboardListIcon, Eye as ObservationIcon,
    BookCopy, Star, Search, Type, FileTextIcon, Edit, X, Save, Loader2, Strikethrough, AlignLeft,
    AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline, Lock, Brush, Mic, Image as ImageIcon,
    ArrowLeft, Pin, Bell, Archive, MoreVertical, Tag, Table, Check, Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import MermaidEditor from '@/components/MermaidEditor';
import MermaidPreview from '@/components/MermaidPreview';
import MermaidPrompt from '@/components/MermaidPrompt';
import { diagramTemplates, type MermaidTemplate } from '@/lib/mermaid-templates';
import OnboardingModal from '@/components/OnboardingModal';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose, DrawerTrigger } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import TableEditor from '@/components/TableEditor';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useUserDataStore } from '@/store/useUserDataStore';
import { useIsMobile } from '@/hooks/use-mobile';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDistanceToNow } from 'date-fns';
import dynamic from 'next/dynamic';
const RichTextEditor = dynamic(() => import('@/components/RichTextEditor'), { ssr: false });


type ViewMode = 'idle' | 'editing' | 'previewing';

function decodeHtmlEntities(text: string): string {
    if (typeof window === 'undefined') {
        return text.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    }
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
}

export default function NotesRules() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const { profile, notes, isLoading } = useUserDataStore();
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const [noteType, setNoteType] = useState<'note' | 'rule' | 'checklist' | 'observation'>('observation');
  const [filterType, setFilterType] = useState<'all' | 'note' | 'rule' | 'checklist' | 'observation'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  const [swipeState, setSwipeState] = useState<Record<string, { x: number; startX: number }>>({});
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [noteContent, setNoteContent] = useState<string>(''); // Replaced contentRef with noteContent state

  // Diagram creator state
  const [diagramCode, setDiagramCode] = useState<string>('');
  const [diagramPrompt, setDiagramPrompt] = useState<string>("");
  const [mainTab, setMainTab] = useState<'notes' | 'diagrams'>('notes');
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Template sidebar state
  const [isTemplateSheetOpen, setIsTemplateSheetOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState('');
  const [favoriteTemplates, setFavoriteTemplates] = useState<string[]>([]);
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [newTemplateName, setNewTemplateName] = useState('');

  // Mobile drawer state
  const [isTagDrawerOpen, setIsTagDrawerOpen] = useState(false);
  const [mobileTagInput, setMobileTagInput] = useState("");


  useEffect(() => {
    const onboardingSeen = localStorage.getItem('diagramOnboardingSeen');
    if (!onboardingSeen) {
      setShowOnboarding(true);
    }
    const storedFavorites = localStorage.getItem('favoriteMermaidTemplates');
    if (storedFavorites) {
        setFavoriteTemplates(JSON.parse(storedFavorites));
    }
  }, []);

  const handleCloseOnboarding = () => {
    localStorage.setItem('diagramOnboardingSeen', 'true');
    setShowOnboarding(false);
  };

  const loadTemplate = (template: MermaidTemplate) => {
    setDiagramCode(template.code);
    toast({
      title: `Template Loaded: ${template.name}`,
      description: 'The template has been copied to the editor.',
    });
    setIsTemplateSheetOpen(false);
  };

  const toggleFavorite = (templateName: string) => {
    setFavoriteTemplates(prev => {
        const newFavorites = prev.includes(templateName)
            ? prev.filter(name => name !== templateName)
            : [...prev, templateName];
        localStorage.setItem('favoriteMermaidTemplates', JSON.stringify(newFavorites));
        return newFavorites;
    });
  };

  const handleFavoriteCurrentDiagram = (code: string) => {
    if (!code.trim()) {
        toast({
            variant: 'destructive',
            title: 'Empty Diagram',
            description: 'Cannot save an empty diagram as a favorite.',
        });
        return;
    }

    // Create a new template object from the current code
    const newTemplate: MermaidTemplate = {
        name: `My Diagram - ${new Date().toLocaleTimeString()}`,
        description: 'A custom saved diagram.',
        code: code,
        category: 'Beginner', // Or you can have a "Custom" category
    };

    // Add it to the main templates array (in memory) so it can be favorited by name
    if (!diagramTemplates.find(t => t.name === newTemplate.name)) {
        diagramTemplates.push(newTemplate);
    }

    // Toggle it as a favorite
    if (!favoriteTemplates.includes(newTemplate.name)) {
        toggleFavorite(newTemplate.name);
    }

    toast({
        title: 'Diagram Favorited',
        description: `"${newTemplate.name}" has been added to your favorites.`,
    });
};

const handleRenameTemplate = (oldName: string) => {
    const template = diagramTemplates.find(t => t.name === oldName);
    if (!template) return;

    template.name = newTemplateName;

    setFavoriteTemplates(prev => {
      const newFavorites = prev.map(name => (name === oldName ? newTemplateName : name));
      localStorage.setItem('favoriteMermaidTemplates', JSON.stringify(newFavorites));
      return newFavorites;
    });

    setEditingTemplate(null);
    setNewTemplateName('');
    toast({ title: 'Template Renamed', description: `"${oldName}" is now "${newTemplateName}".` });
  };


  const filteredTemplates = useMemo(() => {
    if (!templateSearch) return diagramTemplates;
    return diagramTemplates.filter(t =>
        t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.description.toLowerCase().includes(templateSearch.toLowerCase())
    );
  }, [templateSearch]);

  const categorizedTemplates = useMemo(() => {
    const favorites = diagramTemplates.filter(t => favoriteTemplates.includes(t.name));
    const nonFavorites = filteredTemplates.filter(t => !favoriteTemplates.includes(t.name));

    const categories: Record<string, MermaidTemplate[]> = {};
    if (favorites.length > 0) {
      categories['Favorites'] = favorites;
    }

    categories['Beginner'] = nonFavorites.filter(t => t.category === 'Beginner');
    categories['Advanced'] = nonFavorites.filter(t => t.category === 'Advanced');
    categories['AI-Assisted'] = nonFavorites.filter(t => t.category === 'AI-Assisted');

    return categories;
  }, [filteredTemplates, favoriteTemplates]);

  const filteredNotes = useMemo(() => {
    if (!notes) return [];
    let filtered = notes;
    if (filterType !== 'all') {
        filtered = filtered.filter(note => note.type === filterType);
    }
    if (searchQuery) {
        filtered = filtered.filter(note => 
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            (note.preview || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    return filtered;
  }, [notes, filterType, searchQuery]);

  const handleAutoSave = useMemo(() => {
    let timeoutId: NodeJS.Timeout;
    return (currentContent: string) => { // Modified to accept currentContent
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (!firestore || !user || !activeNote || !activeNote.id) return;

        const title = isMobile ? (document.getElementById('mobile-note-title') as HTMLInputElement)?.value : titleRef.current?.value;
        const content = currentContent; // Use the passed content

        if (!title || !title.trim()) return; // Don't auto-save without a title

        const plainText = decodeHtmlEntities(content.replace(/<[^>]*>/g, ''));
        const noteData = {
            title: title,
            content: content,
            preview: plainText.substring(0, 50) + (plainText.length > 50 ? '...' : ''),
        };
        updateNote(firestore, user.uid, activeNote.id, noteData).catch(error => {
            console.error("Auto-save failed:", error)
        });
      }, 1500); // Debounce auto-save
    };
  }, [firestore, user, activeNote, isMobile]);


  useEffect(() => {
    if ((viewMode === 'editing' || viewMode === 'previewing') && activeNote) {
      setNoteContent(activeNote.content); // Set noteContent from activeNote
      
      const titleInput = isMobile 
          ? document.getElementById('mobile-note-title') as HTMLInputElement 
          : titleRef.current;

      if (titleInput) {
          titleInput.value = activeNote.title;
      }
      
      if (viewMode === 'editing') setNoteType(activeNote.type);
    }
  }, [viewMode, activeNote, isMobile]);

  const handleSetView = (note: Note, mode: 'previewing' | 'editing') => {
    setActiveNote(note);
    setNoteContent(note.content); // Ensure content is set when viewing/editing
    setViewMode(mode);
  };

  const handleNewNote = () => {
    const newNote: Note = {
        id: '',
        title: '',
        content: '', // Initialize content as empty string
        preview: '',
        type: 'observation',
        isActive: false,
        userId: user?.uid || '',
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: [],
        linkedRules: [],
    };
    setNoteContent(''); // Clear editor content for new note

    if (isMobile) {
        setActiveNote(newNote);
        setViewMode('editing');
    } else {
        setActiveNote(newNote);
        setNoteType('observation');
        setViewMode('editing');
        setTimeout(() => titleRef.current?.focus(), 0);
    }
  };

  const handleSaveNote = async () => {
    if (!firestore || !user || !activeNote) return;

    const title = isMobile
      ? (document.getElementById('mobile-note-title') as HTMLInputElement)?.value
      : titleRef.current?.value;

    const content = noteContent; // Get content from state

    if (!title || !title.trim()) {
      toast({ title: 'Error', description: 'Title is required', variant: 'destructive' });
      return;
    }

    const plainText = decodeHtmlEntities(content.replace(/<[^>]*>/g, ''));

    setIsSubmitting(true);
    try {
      const noteData: Partial<Note> = {
        title: title,
        content: content,
        preview: plainText.substring(0, 50) + (plainText.length > 50 ? '...' : ''),
        type: activeNote.type,
        tags: activeNote.tags || [],
        isActive: activeNote.isActive || false,
        linkedRules: activeNote.linkedRules || [],
      };

      if (activeNote.id) {
        await updateNote(firestore, user.uid, activeNote.id, noteData);
        toast({ title: 'Success', description: 'Note updated successfully!' });
        const updatedNote = { ...activeNote, ...noteData, updatedAt: new Date() } as Note;
        setActiveNote(updatedNote);
        if(!isMobile) setViewMode('previewing');
      } else {
        const newNoteId = await createNote(firestore, user.uid, noteData as Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>);
        toast({ title: 'Success', description: 'Note created successfully!' });
        const newActiveNote: Note = {
          ...noteData as Omit<Note, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
          id: newNoteId,
          userId: user.uid,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        setActiveNote(newActiveNote);
        if(!isMobile) setViewMode('previewing');
      }

    } catch (error) {
      console.error('Error saving note:', error);
      toast({ title: 'Error', description: 'Failed to save note. Please try again.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNote = async (noteId?: string) => {
    const idToDelete = noteId || itemToDelete;
    if (!firestore || !user?.uid || !idToDelete) return;
    setIsDeleting(true);
    try {
      await deleteNote(firestore, user.uid, idToDelete);
      toast({ title: 'Success', description: 'Note deleted successfully!' });
      if (activeNote?.id === idToDelete) {
        setViewMode('idle');
        setActiveNote(null);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({ title: 'Error', description: 'Failed to delete note. Please try again.', variant: 'destructive' });
    } finally {
      setItemToDelete(null);
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    if (activeNote && activeNote.id) {
        setViewMode('previewing');
    } else {
        setViewMode('idle');
        setActiveNote(null);
    }
  };

  const handleDiagramGenerated = (generatedCode: string) => {
    setDiagramCode(generatedCode);
  };

  const getNoteTypeIcon = (type: Note['type']) => {
    switch (type) {
      case 'note': return <BookCopy className="h-4 w-4 text-gray-500" />;
      case 'rule': return <Shield className="h-4 w-4 text-blue-500" />;
      case 'checklist': return <ClipboardListIcon className="h-4 w-4 text-green-500" />;
      case 'observation': return <ObservationIcon className="h-4 w-4 text-orange-500" />;
      default: return null;
    }
  };

  const getNoteTypeColor = (type: Note['type']) => {
      switch (type) {
        case 'rule': return 'border-blue-500';
        case 'checklist': return 'border-green-500';
        case 'observation': return 'border-orange-500';
        default: return 'border-border';
      }
  }

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, id: string) => {
        if (!isMobile) return;
        const startX = e.touches[0].clientX;
        setSwipeState(prev => ({ ...prev, [id]: { x: 0, startX } }));
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>, id: string) => {
        if (!isMobile || !swipeState[id]) return;
        const currentX = e.touches[0].clientX;
        const deltaX = currentX - swipeState[id].startX;
        const newX = Math.max(-120, Math.min(120, deltaX));
        setSwipeState(prev => ({ ...prev, [id]: { ...prev[id], x: newX } }));
    };

    const handleTouchEnd = (note: Note) => {
      if (!isMobile) return;
      const swipeData = swipeState[note.id];
      if (!swipeData) return;

      if (swipeData.x < -80) { // Swipe left for delete
          setItemToDelete(note.id);
      } else if (swipeData.x > 80) { // Swipe right for edit
          handleSetView(note, 'editing');
      }
      
      // Reset swipe state to snap back
      setSwipeState(prev => {
          const newState = { ...prev };
          delete newState[note.id];
          return newState;
      });
    };

    const handleMobileNoteTypeChange = (newType: Note['type']) => {
        if (activeNote) {
            setActiveNote({ ...activeNote, type: newType });
            setNoteType(newType); // Also update the main state if needed
        }
    };

    const handleMobileAddTag = () => {
        if (activeNote && mobileTagInput.trim()) {
            const currentTags = activeNote.tags || [];
            if (!currentTags.includes(mobileTagInput.trim())) {
                setActiveNote({ ...activeNote, tags: [...currentTags, mobileTagInput.trim()] });
            }
            setMobileTagInput("");
        }
    };

    const handleMobileRemoveTag = (tagToRemove: string) => {
        if (activeNote) {
            setActiveNote({ ...activeNote, tags: (activeNote.tags || []).filter(t => t !== tagToRemove) });
        }
    };

  const isFreePlan = profile?.plan === 'free';
  const noteLimitReached = isFreePlan && (notes?.length || 0) >= 1;
  const canCreateNote = !noteLimitReached || (activeNote && activeNote.id);


  return (
    <div className={cn("space-y-4 pb-20 md:pb-4", isMobile && 'h-full flex flex-col')}>
       <Tabs value={mainTab} onValueChange={(value) => setMainTab(value as any)} className={cn("w-full", isMobile && "flex-shrink-0")}>
        <TabsList className={cn("w-full", isMobile ? "grid-cols-1" : "grid-cols-2")}>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          {!isMobile && <TabsTrigger value="diagrams">Diagrams</TabsTrigger>}
        </TabsList>
      </Tabs>

      <Sheet open={isTemplateSheetOpen} onOpenChange={setIsTemplateSheetOpen}>

        {mainTab === 'notes' ? (
          <div className={cn("items-start", isMobile ? 'flex flex-col gap-4 h-full' : 'grid grid-cols-1 lg:grid-cols-3 gap-8')}>
            <div className={cn("h-full flex-grow flex flex-col", isMobile && (activeNote ? 'hidden' : ''))}>
                {isMobile ? (
                   <div className="flex-1 flex flex-col min-h-0">
                    <Tabs value={filterType} onValueChange={(value) => setFilterType(value as any)} className="mb-4">
                      <TabsList className="grid w-full grid-cols-5 h-auto">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="note"><BookCopy className="h-4 w-4" /></TabsTrigger>
                        <TabsTrigger value="rule"><Shield className="h-4 w-4" /></TabsTrigger>
                        <TabsTrigger value="checklist"><ClipboardListIcon className="h-4 w-4" /></TabsTrigger>
                        <TabsTrigger value="observation"><ObservationIcon className="h-4 w-4" /></TabsTrigger>
                      </TabsList>
                    </Tabs>
                    <ScrollArea className="flex-grow">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {isLoading && <div className="text-center p-4"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></div>}
                        {!isLoading && filteredNotes?.length === 0 && (
                          <div className="col-span-full text-center py-8 h-full flex flex-col items-center justify-center">
                            <FileTextIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                            <p className="text-muted-foreground">You haven't created any notes yet.</p>
                          </div>
                        )}
                        {filteredNotes?.map((note) => {
                            const currentSwipe = swipeState[note.id] || { x: 0 };
                            return (
                              <Card key={note.id} className="relative w-full overflow-hidden rounded-lg shadow-sm transition-all hover:shadow-md">
                                  <div
                                      className="absolute inset-y-0 right-0 z-0 flex items-center justify-end bg-destructive pr-4"
                                      style={{ width: `${Math.abs(Math.min(0, currentSwipe.x))}px`, opacity: Math.min(1, Math.abs(currentSwipe.x) / 80) }}
                                  >
                                      <Trash2 className="h-5 w-5 text-white" />
                                  </div>
                                  <div
                                      className="absolute inset-y-0 left-0 z-0 flex items-center justify-start bg-blue-600 pl-4"
                                      style={{ width: `${Math.max(0, currentSwipe.x)}px`, opacity: Math.min(1, currentSwipe.x / 80) }}
                                  >
                                      <Edit className="h-5 w-5 text-white" />
                                  </div>
                                  <div
                                    style={{ transform: `translateX(${currentSwipe.x}px)`, borderColor: getNoteTypeColor(note.type) }}
                                    className="relative z-10 w-full cursor-pointer bg-card transition-transform duration-200 ease-out py-3 px-4 flex flex-col gap-2 border-l-4"
                                    onTouchStart={(e) => handleTouchStart(e, note.id)}
                                    onTouchMove={(e) => handleTouchMove(e, note.id)}
                                    onTouchEnd={() => handleTouchEnd(note)}
                                    onClick={() => handleSetView(note, 'editing')}
                                  >
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-lg text-foreground line-clamp-1">
                                            {note.title || 'Untitled Note'}
                                        </h4>
                                        <div className="flex-shrink-0">{getNoteTypeIcon(note.type)}</div>
                                    </div>
                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                        {decodeHtmlEntities(note.preview || '')}
                                    </p>
                                    <p className="text-xs text-muted-foreground opacity-75">
                                        Last updated {note.updatedAt ? formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true }) : 'a while ago'}
                                    </p>
                                    {note.tags && note.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {note.tags.map(tag => <Badge key={tag} variant="secondary" className="px-2 py-0.5 text-xs">{tag}</Badge>)}
                                        </div>
                                    )}
                                  </div>
                              </Card>
                            );
                          })}
                      </div>
                    </ScrollArea>
                  </div>
                ) : (
                  <Card className="flex-1 flex flex-col min-h-0">
                    <CardHeader className="p-4 flex-row items-center justify-between">
                      <CardTitle>Your Notes</CardTitle>
                      <Button type="button" size="sm" onClick={handleNewNote} disabled={!canCreateNote}>
                          <Plus className="mr-2 h-4 w-4" />
                          New Note
                      </Button>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col min-h-0 p-0 sm:p-2">
                      <div className="px-4 pb-2">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search notes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 w-full"
                            />
                          </div>
                      </div>
                      <div className="px-4 py-2">
                        <Tabs value={filterType} onValueChange={(value) => setFilterType(value as any)}>
                            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="note"><BookCopy className="h-4 w-4" /></TabsTrigger>
                            <TabsTrigger value="rule"><Shield className="h-4 w-4" /></TabsTrigger>
                            <TabsTrigger value="checklist"><ClipboardListIcon className="h-4 w-4" /></TabsTrigger>
                            <TabsTrigger value="observation"><ObservationIcon className="h-4 w-4" /></TabsTrigger>
                            </TabsList>
                        </Tabs>
                      </div>
                      <ScrollArea className="flex-grow">
                          <div className="space-y-2 p-2">
                            {isLoading && <div className="text-center p-4"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></div>}
                            {!isLoading && filteredNotes?.length === 0 && (
                                <div className="text-center py-8 px-4 h-full flex flex-col items-center justify-center">
                                  <FileTextIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                  <h3 className="text-lg font-semibold text-foreground">No notes found</h3>
                                  <p className="text-muted-foreground text-sm mt-1">
                                    {searchQuery ? "Try a different search term." : "Create your first note to get started."}
                                  </p>
                                </div>
                            )}
                            {filteredNotes?.map((note) => (
                                <div
                                key={note.id}
                                className={cn(
                                    "rounded-lg border p-4 cursor-pointer transition-all group",
                                    "hover:shadow-md",
                                    activeNote?.id === note.id ? "ring-2 ring-primary shadow-lg" : "hover:border-primary/40"
                                )}
                                onClick={() => handleSetView(note, 'previewing')}
                                >
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0">{getNoteTypeIcon(note.type)}</div>
                                    <h4 className={cn("font-semibold truncate", activeNote?.id === note.id ? 'text-primary' : 'text-foreground')}>
                                      {note.title || 'Untitled Note'}
                                    </h4>
                                  </div>
                                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleSetView(note, 'editing'); }}><Edit className="h-4 w-4" /></Button>
                                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); setItemToDelete(note.id); }}><Trash2 className="h-4 w-4" /></Button>
                                  </div>
                                </div>
                                <p className="text-sm text-muted-foreground mt-2 truncate">{decodeHtmlEntities(note.preview || '')}</p>
                                <p className="text-xs text-muted-foreground opacity-75 mt-2">
                                    {note.updatedAt ? formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true }) : 'a while ago'}
                                </p>
                                </div>
                            ))}
                            </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}
            </div>

            {isMobile && activeNote && viewMode === 'editing' ? (
                <>
                <div className="fixed inset-0 bg-background z-50 flex flex-col">
                    <header className="flex-shrink-0 flex items-center justify-between p-4 border-b h-20">
                        <Button variant="ghost" size="icon" onClick={() => setActiveNote(null)}>
                            <ArrowLeft className="h-6 w-6" />
                        </Button>
                        <div className="flex items-center gap-2">
                           <Button variant="ghost" onClick={handleSaveNote} disabled={isSubmitting} className="text-lg">
                                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Note'}
                           </Button>
                           <Button variant="ghost" size="icon" onClick={() => setIsTagDrawerOpen(true)}><Tag className="h-7 w-7" /></Button>
                        </div>
                    </header>
                    <main className="flex-1 flex flex-col overflow-y-auto">
                        <input
                            id="mobile-note-title"
                            type="text"
                            defaultValue={activeNote.title}
                            placeholder="Title"
                            className="text-2xl font-bold bg-transparent focus:outline-none w-full p-4"
                            onKeyUp={() => handleAutoSave(noteContent)} // Pass current content for auto-save
                        />
                        <RichTextEditor
                            initialContent={activeNote.content}
                            onContentChange={(content) => {
                                setNoteContent(content);
                                handleAutoSave(content); // Trigger auto-save with the new content
                            }}
                            editable={true}
                        />
                    </main>
                    <footer className="flex-shrink-0 flex items-center justify-between p-2 border-t text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" onClick={() => canCreateNote ? handleNewNote() : toast({ title: "Note limit reached", description: "Upgrade to create more notes.", variant: "destructive"})} disabled={!canCreateNote}><Plus className="h-5 w-5" /></Button>
                            {/* <Button variant="ghost" size="icon"><Paintbrush className="h-5 w-5" /></Button> */} {/* Toolbar handles colors now */}
                        </div>
                        <span className="text-xs">
                            Edited {activeNote.updatedAt ? new Date(activeNote.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'just now'}
                        </span>
                        <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5" /></Button>
                    </footer>
                </div>
                 <Drawer open={isTagDrawerOpen} onOpenChange={setIsTagDrawerOpen}>
                    <DrawerContent>
                        <DrawerHeader>
                            <DrawerTitle>Details</DrawerTitle>
                        </DrawerHeader>
                        <div className="p-4 space-y-6">
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-2">Note Type</h4>
                                <div className="space-y-2">
                                    {(['note', 'rule', 'checklist', 'observation'] as const).map(type => (
                                        <button key={type} onClick={() => handleMobileNoteTypeChange(type)} className={cn("w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors", activeNote.type === type ? 'bg-primary/10 text-primary' : 'bg-muted hover:bg-muted/80')}>
                                            <div className="flex items-center gap-3">
                                                {getNoteTypeIcon(type)}
                                                <span className="font-medium capitalize">{type}</span>
                                            </div>
                                            {activeNote.type === type && <Check className="h-5 w-5" />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-2">Tags</h4>
                                <div className="flex items-center gap-2">
                                    <Input
                                    placeholder="Add a tag..."
                                    value={mobileTagInput}
                                    onChange={(e) => setMobileTagInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleMobileAddTag();
                                        }
                                    }}
                                    />
                                    <Button type="button" onClick={handleMobileAddTag}>Add</Button>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {(activeNote.tags || []).map((tag) => (
                                        <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                                            {tag}
                                            <button type="button" onClick={() => handleMobileRemoveTag(tag)} className="ml-1 rounded-full hover:bg-muted-foreground/20">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <DrawerClose asChild>
                            <Button variant="outline" className="m-4">Done</Button>
                        </DrawerClose>
                    </DrawerContent>
                </Drawer>
                </>
            ) : (
                <div className={cn(isMobile && !activeNote ? 'hidden' : 'lg:col-span-2')}>
                    <Card className="min-h-[700px]">
                        <CardContent className="p-6 h-full">
                            {viewMode === 'idle' && (
                                <div className="flex flex-col items-center justify-center h-full text-center bg-muted/40 rounded-xl p-8">
                                    <div className="p-4 bg-background rounded-full border mb-6">
                                      <FileTextIcon className="h-12 w-12 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-foreground">Select a note to view or edit</h3>
                                    <p className="text-muted-foreground mt-2 max-w-sm">Your notes, rules, and checklists will appear here once you select one from the list on the left.</p>
                                    {!isMobile && (
                                        <Button type="button" className="mt-6" onClick={handleNewNote} disabled={!canCreateNote}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Create a New Note
                                        </Button>
                                    )}
                                </div>
                            )}

                            {viewMode === 'editing' && activeNote && !isMobile && (
                                <div className="flex flex-col h-full">
                                    <div className="flex-shrink-0">
                                        <input
                                        ref={titleRef}
                                        type="text"
                                        defaultValue={activeNote.title}
                                        placeholder="Note Title"
                                        className="text-2xl font-bold bg-transparent border-b-2 border-border focus:outline-none focus:border-primary w-full pb-2 mb-4"
                                        />
                                        <div className="flex items-center gap-4 mb-4">
                                            <Select value={noteType} onValueChange={(value: any) => setNoteType(value)}>
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Select note type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="note"><div className="flex items-center gap-2"><BookCopy className="h-4 w-4 text-gray-500" />Note</div></SelectItem>
                                                <SelectItem value="rule"><div className="flex items-center gap-2"><Shield className="h-4 w-4 text-blue-500" />Rule</div></SelectItem>
                                                <SelectItem value="checklist"><div className="flex items-center gap-2"><ClipboardListIcon className="h-4 w-4 text-green-500" />Checklist</div></SelectItem>
                                                <SelectItem value="observation"><div className="flex items-center gap-2"><ObservationIcon className="h-4 w-4 text-orange-500" />Observation</div></SelectItem>
                                            </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="flex-grow flex flex-col">
                                        <RichTextEditor
                                            initialContent={activeNote.content}
                                            onContentChange={(content) => {
                                                setNoteContent(content);
                                                handleAutoSave(content); // Trigger auto-save with the new content
                                            }}
                                            editable={true}
                                        />
                                    </div>

                                    <div className="flex-shrink-0 flex justify-end mt-4 space-x-4">
                                        <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>Cancel</Button>
                                        <Button type="button" onClick={handleSaveNote} disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                        Save Note
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {viewMode === 'previewing' && activeNote && (
                                <>
                                    <div className="flex justify-between items-center mb-6 pb-4 border-b">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-muted rounded-full">{getNoteTypeIcon(activeNote.type)}</div>
                                            <h2 className="text-2xl font-bold text-foreground break-words">{activeNote.title}</h2>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Button type="button" variant="outline" onClick={() => setViewMode('editing')}>
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </Button>
                                            <Button type="button" variant="ghost" size="icon" onClick={() => setViewMode('idle')}>
                                                <X className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </div>
                                    <ScrollArea className="h-[calc(100%-80px)]">
                                      <div
                                          // contentRef={contentRef} // Removed contentRef
                                          className="prose prose-sm dark:prose-invert max-w-none break-words"
                                          dangerouslySetInnerHTML={{ __html: activeNote.content }}
                                      />
                                    </ScrollArea>
                                </>
                            )}
                        </CardContent>
                    </Card>
                  </div>
                )}
            </div>
        ) : null}

        {mainTab === 'diagrams' && !isMobile ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Diagram Editor</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MermaidEditor
                      value={diagramCode}
                      onChange={setDiagramCode}
                      promptValue={diagramPrompt}
                      onPromptChange={setDiagramPrompt}
                    />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>AI Prompt</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MermaidPrompt
                      prompt={diagramPrompt}
                      onDiagramGenerated={handleDiagramGenerated}
                    />
                  </CardContent>
                </Card>
              </div>
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Diagram Preview</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[calc(100%-80px)] min-h-[400px]">
                    <MermaidPreview
                      code={diagramCode}
                      onCodeChange={setDiagramCode}
                      onFavorite={handleFavoriteCurrentDiagram}
                      isFreePlan={isFreePlan}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
        ) : null}

          <SheetContent className="flex flex-col">
            <SheetHeader>
                <SheetTitle>Templates</SheetTitle>
            </SheetHeader>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search templates..."
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    className="pl-9"
                />
            </div>
            <ScrollArea className="flex-1 -mx-6">
                <div className="px-6 py-4 space-y-4">
                    {Object.entries(categorizedTemplates).map(([category, templates]) => (
                        templates.length > 0 && (
                            <div key={category}>
                                <h3 className="font-semibold text-sm text-muted-foreground mb-2">{category}</h3>
                                <div className="grid gap-2">
                                    {templates.map((template) => (
                                        <Card key={template.name} className="group/item">
                                            <CardContent className="p-3 flex items-center justify-between">
                                                <div
                                                    className="flex-1 cursor-pointer"
                                                    onClick={() => {
                                                        if (editingTemplate !== template.name) {
                                                            loadTemplate(template);
                                                        }
                                                    }}
                                                >
                                                    {editingTemplate === template.name ? (
                                                        <div className="flex items-center gap-2">
                                                            <Input
                                                                value={newTemplateName}
                                                                onChange={(e) => setNewTemplateName(e.target.value)}
                                                                className="h-7 text-sm"
                                                                onClick={(e) => e.stopPropagation()}
                                                                autoFocus
                                                            />
                                                            <Button type="button" size="sm" className="h-7" onClick={(e) => { e.stopPropagation(); handleRenameTemplate(template.name); }}>Save</Button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <h4 className="font-medium text-sm">{template.name}</h4>
                                                            <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex items-center">
                                                    {category === 'Favorites' && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6 opacity-0 group-hover/item:opacity-100"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setEditingTemplate(template.name);
                                                                setNewTemplateName(template.name);
                                                            }}
                                                        >
                                                            <Edit className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleFavorite(template.name);
                                                        }}
                                                    >
                                                        <Star className={`h-3 w-3 ${favoriteTemplates.includes(template.name) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            </ScrollArea>
        </SheetContent>
      </Sheet>

        <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete this note. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting} onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDeleteNote()} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                        {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Delete'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        {isMobile && !activeNote && mainTab === 'notes' && (
          <>
            <div className="fixed bottom-20 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t p-2">
              <div className="flex items-center gap-2 bg-muted p-2 rounded-lg">
                <Input
                  placeholder="Take a note..."
                  className="bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 flex-1"
                  onFocus={() => canCreateNote ? handleNewNote() : toast({ title: "Note limit reached", description: "Upgrade to create more notes.", variant: "destructive"})}
                />
                <Button variant="ghost" size="icon" className="text-muted-foreground"><CheckSquare className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground"><Brush className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground"><Mic className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground"><ImageIcon className="h-5 w-5" /></Button>
              </div>
            </div>
          </>
        )}
      </div>
  );
}

    