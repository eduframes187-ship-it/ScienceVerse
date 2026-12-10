import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import { cn } from '../utils/cn';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  className?: string;
}

export function ThemeToggle({ theme, onToggle, className }: ThemeToggleProps) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
        'border-[#48535B] bg-[#343D43] text-[#EAE6DC] hover:border-[#718C9B] hover:bg-[#3F4950]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78977D]',
        className,
      )}
    >
      {isDark ? <Sun className="h-4 w-4 text-[#D1A284]" /> : <Moon className="h-4 w-4 text-[#EAE6DC]" />}
    </button>
  );
}
