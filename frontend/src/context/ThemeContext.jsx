import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('mindful-theme') || 'system';
  });

  const [resolvedTheme, setResolvedTheme] = useState('dark');

  const applyTheme = (targetTheme) => {
    let effectiveTheme = targetTheme;
    if (targetTheme === 'system') {
      const systemIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      effectiveTheme = systemIsDark ? 'dark' : 'light';
    }

    setResolvedTheme(effectiveTheme);
    document.documentElement.setAttribute('data-theme', effectiveTheme);
  };

  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    localStorage.setItem('mindful-theme', newTheme);
    applyTheme(newTheme);
  };

  useEffect(() => {
    applyTheme(theme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
