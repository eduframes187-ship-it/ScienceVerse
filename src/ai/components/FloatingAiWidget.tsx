import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Atom } from 'lucide-react';

const DRAWER_ID = 'scienceverse-ai-drawer';

const FloatingAiPanel = lazy(() =>
  import('./FloatingAiPanel').then((m) => ({ default: m.FloatingAiPanel })),
);

export function FloatingAiWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      launcherRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  const handleOpen = () => {
    setHasOpened(true);
    setIsOpen(true);
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <>
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={handleOpen}
          aria-expanded={isOpen}
          aria-controls={DRAWER_ID}
          aria-label="Ask ScienceVerse AI"
          className="fixed z-40 inline-flex items-center gap-2 rounded-full border border-[#78977D]/70 bg-[#242A30] px-3.5 py-2.5 text-xs font-bold text-[#EAE6DC] shadow-lg transition-transform hover:-translate-y-0.5 hover:border-[#9BB59F] hover:bg-[#303C36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB59F] sm:text-[13px]"
          style={{
            bottom: 'calc(0.875rem + env(safe-area-inset-bottom))',
            right: 'calc(1rem + env(safe-area-inset-right))',
          }}
        >
          <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-[#303C36] text-[#9BB59F] ring-1 ring-[#78977D]/50">
            <Atom className="h-3.5 w-3.5" />
          </span>
          <span>Ask ScienceVerse AI</span>
        </button>
      )}

      {hasOpened && (
        <Suspense
          fallback={
            isOpen ? (
              <div
                role="status"
                aria-live="polite"
                className="fixed bottom-4 right-4 z-50 rounded-2xl border border-[#78977D]/55 bg-[#242A30] px-4 py-3 text-xs font-semibold text-[#EAE6DC] shadow-xl"
              >
                Loading ScienceVerse AI assistant…
              </div>
            ) : null
          }
        >
          <FloatingAiPanel drawerId={DRAWER_ID} isOpen={isOpen} onClose={handleClose} />
        </Suspense>
      )}
    </>
  );
}
