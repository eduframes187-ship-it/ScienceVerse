import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Clock, Trash2 } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { Badge } from '../components/Badge';

export function BookmarksPage() {
  const { bookmarks, removeBookmark, clearBookmarks } = useBookmarks();
  const { recentTopics } = useRecentlyViewed();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="cyan">Local Personalisation</Badge>
          <h1 className="mt-2 text-3xl font-bold text-[#242A30] dark:text-[#EAE6DC]">Saved Bookmarks & History</h1>
          <p className="mt-2 text-sm text-[#464D53] dark:text-[#C5BFB3]">
            Stored directly in your browser’s local storage—no account or sign-in required.
          </p>
        </div>

        {bookmarks.length > 0 && (
          <button
            type="button"
            onClick={clearBookmarks}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8C3B8] px-3 py-1.5 text-xs font-medium text-[#464D53] hover:bg-slate-100 dark:border-[#3D464E] dark:text-[#C5BFB3] dark:hover:bg-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Bookmarks</span>
          </button>
        )}
      </div>

      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
          <Bookmark className="h-4 w-4 text-[#718C9B]" />
          <span>Bookmarked Items ({bookmarks.length})</span>
        </h2>

        {bookmarks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#B6B0A4] p-8 text-center dark:border-[#3D464E]">
            <p className="text-sm text-[#464D53] dark:text-[#ABA599]">
              You have not bookmarked any topics yet. Click the bookmark button on any topic card or page to save it
              here.
            </p>
            <Link
              to="/search"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
            >
              Explore Topics <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {bookmarks.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 dark:border-[#3D464E] dark:bg-[#242A30]"
              >
                <Link to={item.route} className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="cyan" className="capitalize">
                      {item.subject}
                    </Badge>
                    {item.category && <span className="text-xs text-[#525960] dark:text-[#ABA599]">{item.category}</span>}
                  </div>
                  <p className="mt-1.5 truncate text-sm font-bold text-[#242A30] hover:text-[#385362] dark:text-[#EAE6DC] dark:hover:text-cyan-300">
                    {item.title}
                  </p>
                </Link>

                <button
                  type="button"
                  onClick={() => removeBookmark(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
          <Clock className="h-4 w-4 text-violet-500" />
          <span>Recently Viewed Topics ({recentTopics.length})</span>
        </h2>

        {recentTopics.length === 0 ? (
          <p className="text-sm text-[#525960] dark:text-[#ABA599]">
            Topics you open will appear here automatically for quick revision.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recentTopics.map((item) => (
              <Link
                key={item.id}
                to={item.route}
                className="flex items-center justify-between rounded-xl border border-[#C8C3B8] bg-[#EFECE3] p-4 hover:border-[#718C9B]/55 dark:border-[#3D464E] dark:bg-[#242A30]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#242A30] dark:text-[#EAE6DC]">{item.title}</p>
                  <p className="text-xs capitalize text-[#525960] dark:text-[#ABA599]">
                    {item.subject} · {item.categoryName}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#718C9B]" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
