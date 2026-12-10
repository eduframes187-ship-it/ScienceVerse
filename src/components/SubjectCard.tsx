import { Link } from 'react-router-dom';
import { ArrowRight, Atom, Dna, Zap } from 'lucide-react';
import type { SubjectMeta } from '../types/science';
import { cn } from '../utils/cn';
import { Badge } from './Badge';

const ICON_MAP = {
  biology: Dna,
  chemistry: Atom,
  physics: Zap,
};

const SUBJECT_CARD_STYLES = {
  biology: {
    surface:
      'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#262E2A] dark:hover:border-[#78977D]',
    accentBar: 'bg-[#78977D]',
    iconWrap:
      'border-[#78977D]/40 bg-[#E0E8E1] text-[#303C36] dark:border-[#78977D]/40 dark:bg-[#303C36] dark:text-[#D5E3D7]',
    cta: 'text-[#303C36] dark:text-[#9BB59F]',
    badge: 'emerald' as const,
  },
  chemistry: {
    surface:
      'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#252B31] dark:hover:border-[#718C9B]',
    accentBar: 'bg-[#718C9B]',
    iconWrap:
      'border-[#718C9B]/40 bg-[#DFE6EA] text-[#283944] dark:border-[#718C9B]/40 dark:bg-[#343D43] dark:text-[#CBD9E1]',
    cta: 'text-[#395564] dark:text-[#9CB7C6]',
    badge: 'cyan' as const,
  },
  physics: {
    surface:
      'border-[#C8C3B8] bg-[#EFECE3] hover:border-[#B58261] dark:border-[#3D464E] dark:bg-[#2B2927] dark:hover:border-[#B58261]',
    accentBar: 'bg-[#B58261]',
    iconWrap:
      'border-[#B58261]/45 bg-[#ECE1D8] text-[#4E3322] dark:border-[#B58261]/40 dark:bg-[#3A2E26] dark:text-[#E2C5B1]',
    cta: 'text-[#6A452C] dark:text-[#D1A284]',
    badge: 'amber' as const,
  },
};

export function SubjectCard({ subject }: { subject: SubjectMeta }) {
  const Icon = ICON_MAP[subject.id];
  const style = SUBJECT_CARD_STYLES[subject.id];

  return (
    <Link
      to={subject.route}
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
        style.surface,
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1', style.accentBar)} aria-hidden="true" />
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className={cn('flex h-11 w-11 items-center justify-center rounded-2xl border', style.iconWrap)}>
            <Icon className="h-5 w-5" />
          </div>
          <Badge variant={style.badge}>{subject.topicCountLabel}</Badge>
        </div>

        <h3 className="sv-font-display mt-5 text-2xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
          {subject.name}
        </h3>
        <p className="mt-1 text-xs font-semibold text-[#525960] dark:text-[#B8B2A6]">{subject.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-[#3A4046] dark:text-[#CFCAC0]">{subject.description}</p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[#D9D2C5] pt-4 text-xs dark:border-[#3D464E]">
        <span className="font-medium text-[#525960] dark:text-[#ABA599]">{subject.toolsCountLabel}</span>
        <span className={cn('inline-flex items-center gap-1 font-bold', style.cta)}>
          Explore
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
