import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

type BadgeVariant = 'neutral' | 'cyan' | 'emerald' | 'violet' | 'blue' | 'amber' | 'orange' | 'forest' | 'charcoal';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'bg-[#D9D2C5] text-[#242A30] border-[#C8C3B8] dark:bg-[#343D43] dark:text-[#EAE6DC] dark:border-[#49545C]',
  cyan:
    'bg-[#E0E7EA] text-[#2B3D47] border-[#718C9B]/50 dark:bg-[#2A373E] dark:text-[#BFD2DC] dark:border-[#718C9B]/40',
  emerald:
    'bg-[#DFE7DF] text-[#2A3B2D] border-[#78977D]/55 dark:bg-[#29362E] dark:text-[#C4D9C7] dark:border-[#78977D]/40',
  violet:
    'bg-[#E5E2EB] text-[#352F47] border-[#82799B]/55 dark:bg-[#332E40] dark:text-[#CFC8E0] dark:border-[#82799B]/40',
  blue:
    'bg-[#DDE4E8] text-[#273742] border-[#718C9B]/50 dark:bg-[#2B363E] dark:text-[#C0D1DC] dark:border-[#718C9B]/40',
  amber:
    'bg-[#EBE0D6] text-[#4A3020] border-[#B58261]/55 dark:bg-[#3B2E26] dark:text-[#E2C6B3] dark:border-[#B58261]/40',
  orange:
    'bg-[#EDE0DD] text-[#4C2D28] border-[#B97C72]/55 dark:bg-[#3D2C2A] dark:text-[#E3C1BB] dark:border-[#B97C72]/40',
  forest:
    'bg-[#303C36] text-[#E6ECE7] border-[#78977D]/55',
  charcoal:
    'bg-[#242A30] text-[#E8E4DA] border-[#718C9B]/55',
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
