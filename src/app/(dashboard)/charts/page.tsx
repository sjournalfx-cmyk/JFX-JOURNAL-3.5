
'use client';

import React, { useState, useEffect } from 'react';
import ChartGrid from '@/components/ChartGrid';

export default function ChartsPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  useEffect(() => {
    // Function to get the theme from the root element
    const getCurrentTheme = () => {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    };

    setIsDarkMode(getCurrentTheme() === 'dark');

    // Observe changes to the class of the root element
    const observer = new MutationObserver(() => {
      setIsDarkMode(getCurrentTheme() === 'dark');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  const handleToggleFocus = () => {
    setIsFocusMode(prev => !prev);
  };

  return (
    <div className="h-full w-full">
      <ChartGrid 
        isDarkMode={isDarkMode} 
        isFocusMode={isFocusMode} 
        onToggleFocus={handleToggleFocus} 
      />
    </div>
  );
}
