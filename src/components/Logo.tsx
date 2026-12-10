import { cn } from '../utils/cn';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  compact?: boolean;
  inverted?: boolean;
}

export function Logo({ className, showTagline = false, compact = false, inverted = false }: LogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#78977D]/40 bg-[#303C36] shadow-sm">
        <svg viewBox="0 0 64 64" className="h-7 w-7" aria-hidden="true" fill="none">
          <g className="sv-orbit-slow">
            <ellipse
              cx="32"
              cy="32"
              rx="23"
              ry="9.5"
              transform="rotate(-30 32 32)"
              stroke="#E8E4DA"
              strokeWidth="2.2"
              strokeOpacity="0.92"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="23"
              ry="9.5"
              transform="rotate(30 32 32)"
              stroke="#B58261"
              strokeWidth="2.2"
              strokeOpacity="0.9"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="23"
              ry="9.5"
              transform="rotate(90 32 32)"
              stroke="#82799B"
              strokeWidth="2.2"
              strokeOpacity="0.88"
            />
            <circle cx="52" cy="20" r="2.5" fill="#78977D" />
            <circle cx="13" cy="43" r="2.3" fill="#B97C72" />
          </g>
          <circle cx="32" cy="32" r="4.8" fill="#E8E4DA" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-base font-extrabold tracking-wider',
              inverted ? 'text-[#EAE6DC]' : 'text-[#242A30] dark:text-[#EAE6DC]',
            )}
          >
            SCIENCE<span className={inverted ? 'text-[#9BB59F]' : 'text-[#55745A] dark:text-[#9BB59F]'}>VERSE</span>
          </span>
          {showTagline && (
            <span
              className={cn(
                'mt-0.5 text-[10px] font-semibold uppercase tracking-widest',
                inverted ? 'text-[#B8B2A6]' : 'text-[#525960] dark:text-[#ABA599]',
              )}
            >
              Understand · Experiment · Discover
            </span>
          )}
        </div>
      )}
    </div>
  );
}
