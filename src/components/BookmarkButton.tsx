import { Bookmark } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import type { SubjectId } from '../types/science';
import { cn } from '../utils/cn';

interface BookmarkButtonProps {
  id: string;
  title: string;
  subject: SubjectId | 'interdisciplinary';
  route: string;
  category?: string;
  className?: string;
  showLabel?: boolean;
}

export function BookmarkButton({
  id,
  title,
  subject,
  route,
  category,
  className,
  showLabel = false,
}: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const active = isBookmarked(id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBookmark({ id, title, subject, route, category });
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${title} from bookmarks` : `Bookmark ${title}`}
      title={active ? 'Saved in Bookmarks' : 'Save to Bookmarks'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
        active
          ? 'border-[#78977D] bg-[#DFE7DF] text-[#2A3B2D] dark:border-[#78977D]/60 dark:bg-[#303C36] dark:text-[#D5E3D7]'
          : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#464D53] hover:border-[#718C9B] hover:text-[#242A30] dark:border-[#3D464E] dark:bg-[#2C3339] dark:text-[#C5BFB3] dark:hover:text-[#EAE6DC]',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B]',
        className,
      )}
    >
      <Bookmark className={cn('h-3.5 w-3.5', active && 'fill-current')} />
      {showLabel && <span>{active ? 'Bookmarked' : 'Bookmark'}</span>}
    </button>
  );
}
