'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ListItem from '@tiptap/extension-list-item';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import { TextStyle } from '@tiptap/extension-text-style'; // Change made here
import { Color } from '@tiptap/extension-color';
import UnderlineExtension from '@tiptap/extension-underline'; // Import Underline extension
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  ListChecks,
  Heading1,
  Heading2,
  Heading3,
  Undo,
  Redo,
  Palette,
  Pilcrow,
  Underline,
} from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils'; // Assuming cn utility is available
import { Input } from './ui/input'; // Assuming Input component is available
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'; // Keep Popover for color picker
import { Separator } from './ui/separator';

interface RichTextEditorProps {
  initialContent: string;
  onContentChange: (content: string) => void;
  editable?: boolean; // New editable prop
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ initialContent, onContentChange, editable = true }) => {
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      ListItem,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      TextStyle,
      Color,
      UnderlineExtension, // Add Underline extension
    ],
    content: initialContent,
    onUpdate: ({ editor }) => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
      debounceTimeout.current = setTimeout(() => {
        onContentChange(editor.getHTML());
      }, 500); // Debounce by 500ms
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm dark:prose-invert max-w-none focus:outline-none h-full overflow-y-auto p-4 min-h-[150px]', // Added min-height
      },
    },
    editable, // Pass the editable prop here
  });

  useEffect(() => {
    // Only update if the content has actually changed to prevent infinite loops
    // and if the editor is not currently focused (to avoid interrupting user input)
    if (editor && initialContent !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(initialContent, false, { preserveCursor: false });
    }
  }, [initialContent, editor]);

  const setTextColor = useCallback((color: string) => {
    if (editor) {
      editor.chain().focus().setColor(color).run();
    }
  }, [editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-col h-full border rounded-md">
      {editable && ( // Render toolbar only if editable
        <div className="flex-shrink-0 flex items-center gap-x-1 p-2 bg-muted/50 rounded-t-lg border-b border-border flex-wrap">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('bold') })}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('italic') })}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            disabled={!editor.can().chain().focus().toggleUnderline().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('underline') })}
          >
            <Underline className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            disabled={!editor.can().chain().focus().toggleStrike().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('strike') })}
          >
            <Strikethrough className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6 mx-1" />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('bulletList') })}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('orderedList') })}
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('taskList') })}
          >
            <ListChecks className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6 mx-1" />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().setParagraph().run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('paragraph') })}
          >
            <Pilcrow className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('heading', { level: 1 }) })}
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('heading', { level: 2 }) })}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('heading', { level: 3 }) })}
          >
            <Heading3 className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6 mx-1" />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn('h-8 w-8', { 'bg-primary/20 text-primary': editor.isActive('textStyle') || editor.isActive('color') })}
              >
                <Palette className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" align="start">
              <div className="flex items-center gap-2">
                <Input
                  type="color"
                  value={editor.getAttributes('textStyle').color || '#000000'}
                  onChange={(event) => setTextColor(event.target.value)}
                  className="h-8 w-8 p-0 border-none cursor-pointer"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => editor.chain().focus().unsetColor().run()}
                >
                  Clear Color
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Separator orientation="vertical" className="h-6 mx-1" />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().chain().focus().undo().run()}
            className="h-8 w-8"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().chain().focus().redo().run()}
            className="h-8 w-8"
          >
            <Redo className="h-4 w-4" />
          </Button>
        </div>
      )}
      <EditorContent editor={editor} className="flex-grow flex-1" />
    </div>
  );
};

export default RichTextEditor;