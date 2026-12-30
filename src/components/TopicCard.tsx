import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import type { TopicSummary } from '../types/science';
import { Badge } from './Badge';
import { BookmarkButton } from './BookmarkButton';

const SUBJECT_BADGE = {
  biology: 'emerald',
  chemistry: 'cyan',
  physics: 'amber',
} as const;

const SUBJECT_HOVER = {
  biology: 'hover:border-[#78977D]',
  chemistry: 'hover:border-[#718C9B]',
  physics: 'hover:border-[#B58261]',
} as const;

const SUBJECT_LINK = {
  biology: 'text-[#3A5A3E] dark:text-[#9BB59F]',
  chemistry: 'text-[#385362] dark:text-[#9BB4C2]',
  physics: 'text-[#6E4931] dark:text-[#D1A284]',
} as const;

export function TopicCard({ topic }: { topic: TopicSummary }) {
  const route = `/topic/${topic.subject}/${topic.slug}`;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 transition-all hover:shadow-sm dark:border-[#3D464E] dark:bg-[#262C32] ${SUBJECT_HOVER[topic.subject]}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={SUBJECT_BADGE[topic.subject]} className="capitalize">
              {topic.subject}
            </Badge>
            <Badge variant="neutral">{topic.categoryName}</Badge>
          </div>
          <BookmarkButton
            id={topic.id}
            title={topic.title}
            subject={topic.subject}
            route={route}
            category={topic.categoryName}
          />
        </div>

        <Link to={route} className="mt-3 block">
          <h3 className="sv-font-display text-base font-bold text-[#242A30] transition-colors dark:text-[#EAE6DC]">
            {topic.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{topic.summary}</p>
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#D9D2C5] pt-3 text-xs text-[#525960] dark:border-[#3D464E] dark:text-[#ABA599]">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {topic.readingMinutes} min · {topic.difficulty}
        </span>
        <Link
          to={route}
          className={`inline-flex items-center gap-1 font-semibold hover:underline ${SUBJECT_LINK[topic.subject]}`}
        >
          Read Topic
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
