import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import type { SearchEntry } from '../types/science';
import { Badge } from './Badge';
import { cn } from '../utils/cn';

type QuerySearchFn = (query: string) => SearchEntry[];

let cachedQueryFn: QuerySearchFn | null = null;
let pendingSearchLoad: Promise<QuerySearchFn> | null = null;

function loadSearchModule(): Promise<QuerySearchFn> {
  if (cachedQueryFn) return Promise.resolve(cachedQueryFn);
  if (!pendingSearchLoad) {
    pendingSearchLoad = import('../data/searchIndex').then((mod) => {
      cachedQueryFn = (q: string) => mod.querySearchIndex(q);
      return cachedQueryFn;
    });
  }
  return pendingSearchLoad;
}

interface GlobalSearchProps {
  placeholder?: string;
  size?: 'sm' | 'lg';
  enableShortcut?: boolean;
  className?: string;
}

const SUBJECT_BADGE_MAP: Record<string, 'emerald' | 'cyan' | 'violet' | 'blue'> = {
  biology: 'emerald',
  chemistry: 'cyan',
  physics: 'violet',
  interdisciplinary: 'blue',
};

export function GlobalSearch({
  placeholder = 'Search topics, formulas, tools, or disciplines…',
  size = 'sm',
  enableShortcut = false,
  className,
}: GlobalSearchProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searchFn, setSearchFn] = useState<QuerySearchFn | null>(() => cachedQueryFn);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ensureSearchLoaded = useCallback(() => {
    if (searchFn) return;
    void loadSearchModule().then((fn) => {
      setSearchFn(() => fn);
    });
  }, [searchFn]);

  const suggestions = useMemo(() => {
    if (!query.trim() || !searchFn) return [];
    return searchFn(query).slice(0, 7);
  }, [query, searchFn]);

  useEffect(() => {
    if (!enableShortcut) return;
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        ensureSearchLoaded();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enableShortcut, ensureSearchLoaded]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigateToSearch = () => {
    setOpen(false);
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const handleSelectRoute = (route: string) => {
    setOpen(false);
    setActiveIndex(-1);
    navigate(route);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (suggestions.length > 0) {
        setOpen(true);
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (open && activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelectRoute(suggestions[activeIndex].route);
      } else {
        handleNavigateToSearch();
      }
    }
  };

  const isLarge = size === 'lg';

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <div className="relative flex items-center">
        <Search
          className={cn(
            'pointer-events-none absolute left-3.5 text-slate-400 dark:text-slate-400',
            isLarge ? 'h-5 w-5' : 'h-4 w-4',
          )}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            ensureSearchLoaded();
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            ensureSearchLoaded();
            setOpen(true);
          }}
          onMouseEnter={ensureSearchLoaded}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search SCIENCEVERSE"
          className={cn(
            'w-full rounded-xl border transition-all',
            'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] placeholder:text-[#525960]',
            'dark:border-[#49545C] dark:bg-[#343D43] dark:text-[#EAE6DC] dark:placeholder:text-[#ABA599]',
            'focus:border-[#78977D] focus:outline-none focus:ring-2 focus:ring-[#78977D]/30',
            isLarge ? 'h-12 pl-11 pr-24 text-sm sm:text-base shadow-md' : 'h-9 pl-9 pr-14 text-sm',
          )}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className={cn(
              'absolute rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
              isLarge ? 'right-12' : 'right-2',
            )}
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          enableShortcut &&
          !isLarge && (
            <kbd className="pointer-events-none absolute right-2 hidden rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 sm:inline-block">
              Ctrl K
            </kbd>
          )
        )}
        {isLarge && (
          <button
            type="button"
            onClick={handleNavigateToSearch}
            aria-label="Submit search"
            className="absolute right-2 inline-flex h-8 items-center gap-1 rounded-lg bg-[#303C36] px-3 text-xs font-semibold text-[#EAE6DC] transition-colors hover:bg-[#3D4C45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78977D]"
          >
            <span>Search</span>
          </button>
        )}
      </div>

      {open && query.trim().length > 0 && (
        <div
          role="listbox"
          className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-[#C8C3B8] bg-[#EFECE3] shadow-xl dark:border-[#49545C] dark:bg-[#242A30]"
        >
          {suggestions.length > 0 ? (
            <>
              <ul className="divide-y divide-[#D9D2C5] dark:divide-[#343D43]">
                {suggestions.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectRoute(item.route)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors',
                        idx === activeIndex
                          ? 'bg-[#D9D2C5] dark:bg-[#343D43]'
                          : 'hover:bg-[#E5E0D4] dark:hover:bg-[#303C36]',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#242A30] dark:text-[#EAE6DC]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[#525960] dark:text-[#ABA599]">
                          {item.subtitle}
                        </p>
                      </div>
                      <Badge variant={SUBJECT_BADGE_MAP[item.subject] ?? 'blue'} className="shrink-0 capitalize">
                        {item.kind}
                      </Badge>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={handleNavigateToSearch}
                className="flex w-full items-center justify-between border-t border-[#C8C3B8] bg-[#D9D2C5] px-4 py-2 text-xs font-semibold text-[#242A30] hover:bg-[#CEC6B7] dark:border-[#343D43] dark:bg-[#343D43] dark:text-[#EAE6DC]"
              >
                <span>View all search results for “{query.trim()}”</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : !searchFn ? (
            <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              Loading search index…
            </div>
          ) : (
            <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
              No direct matches found for “{query.trim()}”. Press Enter to open full search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
