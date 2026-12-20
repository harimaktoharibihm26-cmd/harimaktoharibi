import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = true, className = '' }) => {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl transition-all cursor-pointer glass-btn-secondary text-slate-700 dark:text-slate-100 ${
        compact ? 'p-2' : 'px-3 py-1.5 text-xs font-medium'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-300 shrink-0" />
      ) : (
        <Moon className="w-4 h-4 text-slate-700 shrink-0" />
      )}
      {!compact && <span className="whitespace-nowrap">{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>}
    </button>
  );
};
