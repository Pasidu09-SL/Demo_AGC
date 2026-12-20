'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle({ mode = 'full' }: { mode?: 'full' | 'single' }) {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  const applyTheme = (t: 'light' | 'dark' | 'system') => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (t === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(t);
    }
  };

  useEffect(() => {
    const savedTheme = (localStorage.getItem('theme') as 'light' | 'dark' | 'system') || 'system';
    applyTheme(savedTheme);
    setTimeout(() => {
      setTheme(savedTheme);
    }, 0);
  }, []);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
  };

  const nextThemes: Record<'light' | 'dark' | 'system', 'light' | 'dark' | 'system'> = {
    light: 'dark',
    dark: 'system',
    system: 'light',
  };

  const handleRotateTheme = () => {
    const next = nextThemes[theme];
    handleThemeChange(next);
  };

  if (mode === 'single') {
    return (
      <Button
        variant="outline"
        size="icon"
        onClick={handleRotateTheme}
        className="h-12 w-12 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-2xl flex items-center justify-center text-blue-600 dark:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-transform active:scale-95 cursor-pointer pointer-events-auto"
        title={`Appearance: ${theme} (Click to toggle)`}
      >
        {theme === 'light' && <Sun className="h-5 w-5" />}
        {theme === 'dark' && <Moon className="h-5 w-5" />}
        {theme === 'system' && <Laptop className="h-5 w-5" />}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleThemeChange('light')}
        className={`h-7 w-7 rounded-lg transition-colors ${
          theme === 'light'
            ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white shadow'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
        }`}
        title="Light Mode"
      >
        <Sun className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleThemeChange('dark')}
        className={`h-7 w-7 rounded-lg transition-colors ${
          theme === 'dark'
            ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white shadow'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
        }`}
        title="Dark Mode"
      >
        <Moon className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleThemeChange('system')}
        className={`h-7 w-7 rounded-lg transition-colors ${
          theme === 'system'
            ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white shadow'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
        }`}
        title="System Default"
      >
        <Laptop className="h-4 w-4" />
      </Button>
    </div>
  );
}
