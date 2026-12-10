import type { ReactNode } from 'react';
import { Layers } from 'lucide-react';
import type { CategoryInfo } from '../types/science';
import { cn } from '../utils/cn';

interface DashboardLayoutProps {
  subjectTitle: string;
  categories: CategoryInfo[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  sidebarFooter?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  subjectTitle,
  categories,
  selectedCategoryId,
  onSelectCategory,
  sidebarFooter,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 lg:block" aria-label={`${subjectTitle} categories`}>
          <div className="sticky top-22 space-y-4 rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]">
            <div className="flex items-center gap-2 border-b border-[#D9D2C5] pb-3 dark:border-[#343D43]">
              <Layers className="h-4 w-4 text-[#718C9B]" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#242A30] dark:text-[#EAE6DC]">
                {subjectTitle} Disciplines
              </h2>
            </div>

            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B]',
                  selectedCategoryId === 'all'
                    ? 'bg-[#303C36] text-[#EAE6DC]'
                    : 'text-[#464D53] hover:bg-[#E2DDD0] dark:text-[#C5BFB3] dark:hover:bg-[#343D43]',
                )}
              >
                <span>All Categories</span>
                <span className="text-xs opacity-75">{categories.length}</span>
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={cn(
                    'w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#718C9B]',
                    selectedCategoryId === cat.id
                      ? 'bg-[#303C36] text-[#EAE6DC]'
                      : 'text-[#464D53] hover:bg-[#E2DDD0] dark:text-[#C5BFB3] dark:hover:bg-[#343D43]',
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </nav>

            {sidebarFooter && (
              <div className="border-t border-[#D9D2C5] pt-3 dark:border-[#343D43]">{sidebarFooter}</div>
            )}
          </div>
        </aside>

        {/* Mobile Category Filter Strip */}
        <div className="lg:hidden">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#525960] dark:text-[#ABA599]">
            Filter by Discipline
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                selectedCategoryId === 'all'
                  ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                  : 'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]',
              )}
            >
              All ({categories.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  selectedCategoryId === cat.id
                    ? 'border-[#303C36] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#C8C3B8] bg-[#EFECE3] text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#D9D2C5]',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
