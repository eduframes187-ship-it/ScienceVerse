import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Menu, X } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import { useBookmarks } from '../hooks/useBookmarks';
import { Logo } from './Logo';
import { GlobalSearch } from './GlobalSearch';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '../utils/cn';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { to: '/biology', label: 'Biology' },
  { to: '/chemistry', label: 'Chemistry' },
  { to: '/physics', label: 'Physics' },
  { to: '/explore', label: 'Museum' },
  { to: '/inside-science', label: 'Scales' },
  { to: '/concept-universe', label: 'Universe' },
  { to: '/labs', label: 'Labs' },
  { to: '/passport', label: 'Passport' },
];

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { bookmarks } = useBookmarks();

  return (
    <header className="sticky top-0 z-40 border-b border-[#343D43] bg-[#242A30]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Link to="/" className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#78977D]">
            <Logo inverted />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-[#343D43] text-[#EAE6DC] ring-1 ring-[#78977D]/50'
                      : 'text-[#C8C3B8] hover:bg-[#343D43]/70 hover:text-[#EAE6DC]',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden max-w-xs flex-1 md:block">
          <GlobalSearch enableShortcut placeholder="Search topics, 3D, formulas…" />
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/bookmarks"
            aria-label={`Bookmarks (${bookmarks.length})`}
            title="Saved Bookmarks"
            className={cn(
              'relative inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors',
              'border-[#48535B] bg-[#343D43] text-[#EAE6DC] hover:border-[#718C9B]',
            )}
          >
            <Bookmark className="h-4 w-4 text-[#78977D]" />
            <span className="hidden sm:inline">Saved</span>
            {bookmarks.length > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B58261] px-1 text-[10px] font-bold text-white">
                {bookmarks.length}
              </span>
            )}
          </Link>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#48535B] bg-[#343D43] text-[#EAE6DC] hover:bg-[#414C53] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#343D43] bg-[#242A30] px-4 py-4 lg:hidden">
          <div className="mb-3 md:hidden">
            <GlobalSearch placeholder="Search SCIENCEVERSE…" />
          </div>
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg border px-3 py-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'border-[#78977D] bg-[#303C36] text-[#EAE6DC]'
                      : 'border-[#404A52] bg-[#343D43] text-[#D9D2C5] hover:text-[#EAE6DC]',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {[
              { to: '/explorer-3d', label: '3D Science Explorer' },
              { to: '/timeline', label: 'Science Timeline' },
              { to: '/revision', label: 'Smart Revision' },
              { to: '/tools/calculators', label: 'Calculators' },
              { to: '/quizzes', label: 'Quiz Centre' },
              { to: '/chemistry/periodic-table', label: 'Periodic Table' },
              { to: '/simulations/pathways', label: '3D Pathways' },
              { to: '/simulations/reactions', label: 'Reaction Simulator' },
              { to: '/simulations/physics', label: 'Physics Sims' },
              { to: '/simulations/circuits', label: 'Circuit Builder' },
              { to: '/simulations/optics', label: '3D Optics Lab' },
            ].map((extra) => (
              <NavLink
                key={extra.to}
                to={extra.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-[#404A52] bg-[#2C3339] px-3 py-2 text-sm font-medium text-[#D9D2C5] hover:bg-[#343D43] hover:text-[#EAE6DC]"
              >
                {extra.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
