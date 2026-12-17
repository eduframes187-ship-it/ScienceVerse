import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calculator, Search } from 'lucide-react';
import type { CategoryInfo, SubjectMeta, TopicItem } from '../types/science';
import type { CalculatorDefinition } from '../calculators/types';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge } from './Badge';
import { TopicCard } from './TopicCard';
import { MathFormula } from './MathFormula';

interface SubjectDashboardTemplateProps {
  meta: SubjectMeta;
  categories: CategoryInfo[];
  topics: TopicItem[];
  calculators: CalculatorDefinition[];
  featuredSection?: ReactNode;
  extraSection?: ReactNode;
  sidebarFooter?: ReactNode;
}

export function SubjectDashboardTemplate({
  meta,
  categories,
  topics,
  calculators,
  featuredSection,
  extraSection,
  sidebarFooter,
}: SubjectDashboardTemplateProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') ?? 'all';
  const [localFilter, setLocalFilter] = useState('');

  const selectedCategoryId = categories.some((c) => c.id === urlCategory) ? urlCategory : 'all';

  const handleSelectCategory = (id: string) => {
    if (id === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ category: id }, { replace: true });
    }
  };

  const visibleCategories = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return categories.filter((cat) => {
      if (selectedCategoryId !== 'all' && cat.id !== selectedCategoryId) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [categories, selectedCategoryId, localFilter]);

  const visibleTopics = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return topics.filter((t) => {
      if (selectedCategoryId !== 'all' && t.categoryId !== selectedCategoryId) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.categoryName.toLowerCase().includes(q)
      );
    });
  }, [topics, selectedCategoryId, localFilter]);

  const washClass =
    meta.id === 'biology'
      ? 'sv-biology-wash'
      : meta.id === 'chemistry'
        ? 'sv-chemistry-wash'
        : 'sv-physics-wash';

  const linkColor =
    meta.id === 'biology'
      ? 'text-[#3A5A3E] dark:text-[#9BB59F]'
      : meta.id === 'chemistry'
        ? 'text-[#385362] dark:text-[#9BB4C2]'
        : 'text-[#6A452C] dark:text-[#D1A284]';

  const cardHover =
    meta.id === 'biology'
      ? 'hover:border-[#78977D]'
      : meta.id === 'chemistry'
        ? 'hover:border-[#718C9B]'
        : 'hover:border-[#B58261]';

  return (
    <div>
      {/* Subject Header Banner */}
      <section className={`${washClass} sv-wash-bottom-fade overflow-hidden`}>
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={meta.id === 'biology' ? 'emerald' : meta.id === 'chemistry' ? 'cyan' : 'amber'}>
              {meta.name} Learning Centre
            </Badge>
            <Badge variant="neutral">{meta.topicCountLabel}</Badge>
          </div>
          <h1 className="sv-font-display mt-3 text-3xl font-extrabold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-4xl">
            {meta.name} Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3] sm:text-base">
            {meta.description}
          </p>

          <div className="relative mt-6 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#525960]" />
            <input
              type="search"
              value={localFilter}
              onChange={(e) => setLocalFilter(e.target.value)}
              placeholder={`Filter ${meta.name.toLowerCase()} disciplines & topics…`}
              aria-label={`Filter ${meta.name}`}
              className="h-10 w-full rounded-xl border border-[#C8C3B8] bg-[#EFECE3] pl-10 pr-4 text-sm text-[#242A30] focus:border-[#718C9B] focus:outline-none dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]"
            />
          </div>
        </div>
      </section>

      <DashboardLayout
        subjectTitle={meta.name}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={handleSelectCategory}
        sidebarFooter={sidebarFooter}
      >
        <div className="space-y-12">
          {featuredSection}

          {/* Categories Grid */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="sv-font-display text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {selectedCategoryId === 'all' ? 'All Disciplines' : 'Selected Discipline'} ({visibleCategories.length})
              </h2>
              {selectedCategoryId !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory('all')}
                  className={`text-xs font-semibold hover:underline ${linkColor}`}
                >
                  Show all disciplines
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 text-left transition-all ${cardHover} dark:border-[#3D464E] dark:bg-[#262C32]`}
                >
                  <h3 className="sv-font-display text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                    {cat.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cat.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#C8C3B8] bg-[#E8E4DA] px-2 py-0.5 text-[11px] font-medium text-[#3A4046] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#D9D2C5]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Learning Topics */}
          <section>
            <h2 className="sv-font-display mb-4 text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
              Structured Learning Topics ({visibleTopics.length})
            </h2>
            {visibleTopics.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#C8C3B8] p-6 text-sm text-[#525960] dark:border-[#3D464E] dark:text-[#ABA599]">
                No starter topics match this discipline filter yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleTopics.map((topic) => (
                  <TopicCard key={topic.id} topic={topic} />
                ))}
              </div>
            )}
          </section>

          {/* Calculators */}
          <section id="calculators">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator className={`h-5 w-5 ${linkColor}`} />
                <h2 className="sv-font-display text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  {meta.name} Calculators ({calculators.length})
                </h2>
              </div>
              <Link
                to={`/tools/calculators?subject=${meta.id}`}
                className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${linkColor}`}
              >
                <span>Open Full {meta.name} Workbench</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {calculators.map((calc) => (
                <Link
                  key={calc.id}
                  to={`/tools/calculators?subject=${meta.id}&calc=${calc.id}`}
                  className={`group flex flex-col justify-between rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 transition-all hover:shadow-sm dark:border-[#3D464E] dark:bg-[#262C32] ${cardHover}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{calc.name}</h3>
                      <Badge variant="emerald">Verified</Badge>
                    </div>
                    <div className={`mt-2 overflow-x-auto text-xs ${linkColor}`}>
                      <MathFormula tex={calc.formulaTex} />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{calc.description}</p>
                  </div>
                  <span className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${linkColor}`}>
                    Launch Calculator <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {extraSection}
        </div>
      </DashboardLayout>
    </div>
  );
}
