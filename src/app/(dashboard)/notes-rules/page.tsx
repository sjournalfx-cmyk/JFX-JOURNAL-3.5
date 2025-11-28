'use client';
import RichTextEditor from '@/components/RichTextEditor';
import { useUserPreferences } from '@/hooks/use-user-preferences';
import React from 'react';

const NotesAndRulesPage = () => {
  // DUMMY:
  const { theme } = { theme: 'dark' };
  // const { theme } = useUserPreferences();
  const isDarkMode = theme === 'dark';

  return (
    <div className="h-screen w-full">
      <RichTextEditor />
    </div>
  );
};

export default NotesAndRulesPage;