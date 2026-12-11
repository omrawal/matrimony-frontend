import React, { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const getPreferred = () => (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || getPreferred());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border dark:border-gray-700 bg-white dark:bg-primary-dark text-sm font-medium transition-all hover:bg-cream-dark dark:hover:bg-primary/20"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <>
          <span className="text-gold">☀️</span>
          <span className="text-xs tracking-wide uppercase hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <span className="text-primary">🌙</span>
          <span className="text-xs tracking-wide uppercase hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}