import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage })));
const TopicPage = lazy(() => import('./pages/TopicPage').then((m) => ({ default: m.TopicPage })));
const BiologyDashboard = lazy(() =>
  import('./subjects/biology/BiologyDashboard').then((m) => ({ default: m.BiologyDashboard })),
);
const ChemistryDashboard = lazy(() =>
  import('./subjects/chemistry/ChemistryDashboard').then((m) => ({ default: m.ChemistryDashboard })),
);
const PeriodicTablePage = lazy(() =>
  import('./subjects/chemistry/PeriodicTablePage').then((m) => ({ default: m.PeriodicTablePage })),
);
const PhysicsDashboard = lazy(() =>
  import('./subjects/physics/PhysicsDashboard').then((m) => ({ default: m.PhysicsDashboard })),
);
const ExploreMuseumPage = lazy(() =>
  import('./universe/ExploreMuseumPage').then((m) => ({ default: m.ExploreMuseumPage })),
);
const InsideSciencePage = lazy(() =>
  import('./universe/InsideSciencePage').then((m) => ({ default: m.InsideSciencePage })),
);
const ConceptUniversePage = lazy(() =>
  import('./universe/ConceptUniversePage').then((m) => ({ default: m.ConceptUniversePage })),
);
const PassportPage = lazy(() =>
  import('./universe/PassportPage').then((m) => ({ default: m.PassportPage })),
);
const ScienceTimelinePage = lazy(() =>
  import('./universe/ScienceTimelinePage').then((m) => ({ default: m.ScienceTimelinePage })),
);
const Explorer3DPage = lazy(() =>
  import('./visualisations/Explorer3DPage').then((m) => ({ default: m.Explorer3DPage })),
);
const QuizCentrePage = lazy(() =>
  import('./quizzes/QuizCentrePage').then((m) => ({ default: m.QuizCentrePage })),
);
const SmartRevisionPage = lazy(() =>
  import('./revision/SmartRevisionPage').then((m) => ({ default: m.SmartRevisionPage })),
);
const PathwayExplorerPage = lazy(() =>
  import('./simulations/PathwayExplorerPage').then((m) => ({ default: m.PathwayExplorerPage })),
);
const ReactionVisualiserPage = lazy(() =>
  import('./simulations/ReactionVisualiserPage').then((m) => ({ default: m.ReactionVisualiserPage })),
);
const CircuitBuilderPage = lazy(() =>
  import('./simulations/CircuitBuilderPage').then((m) => ({ default: m.CircuitBuilderPage })),
);
const OpticsLabPage = lazy(() =>
  import('./simulations/OpticsLabPage').then((m) => ({ default: m.OpticsLabPage })),
);
const PhysicsSimCentrePage = lazy(() =>
  import('./simulations/PhysicsSimCentrePage').then((m) => ({ default: m.PhysicsSimCentrePage })),
);
const CalculatorsDirectoryPage = lazy(() =>
  import('./calculators/CalculatorsDirectoryPage').then((m) => ({ default: m.CalculatorsDirectoryPage })),
);
const VirtualLabsPage = lazy(() =>
  import('./laboratories/VirtualLabsPage').then((m) => ({ default: m.VirtualLabsPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6"
    >
      <div className="space-y-4 rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-8 dark:border-[#3D464E] dark:bg-[#242A30]">
        <div className="h-4 w-36 rounded-full bg-[#D9D2C5] dark:bg-[#343D43]" />
        <div className="h-8 w-72 rounded-xl bg-[#D9D2C5] dark:bg-[#343D43]" />
        <p className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">
          Loading SCIENCEVERSE interactive module…
        </p>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-10 dark:border-[#3D464E] dark:bg-[#242A30]">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#718C9B]">404</p>
        <h1 className="sv-font-display mt-2 text-3xl font-bold text-[#242A30] dark:text-[#EAE6DC]">Page Not Found</h1>
        <p className="mt-2 text-sm text-[#525960] dark:text-[#ABA599]">
          The requested SCIENCEVERSE route does not exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-full bg-[#303C36] px-5 py-2.5 text-sm font-semibold text-[#EAE6DC] hover:bg-[#3B4A42]"
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/biology" element={<BiologyDashboard />} />
            <Route path="/chemistry" element={<ChemistryDashboard />} />
            <Route path="/chemistry/periodic-table" element={<PeriodicTablePage />} />
            <Route path="/physics" element={<PhysicsDashboard />} />
            <Route path="/topic/:subject/:slug" element={<TopicPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/explorer-3d" element={<Explorer3DPage />} />
            <Route path="/explore" element={<ExploreMuseumPage />} />
            <Route path="/inside-science" element={<InsideSciencePage />} />
            <Route path="/concept-universe" element={<ConceptUniversePage />} />
            <Route path="/passport" element={<PassportPage />} />
            <Route path="/timeline" element={<ScienceTimelinePage />} />
            <Route path="/quizzes" element={<QuizCentrePage />} />
            <Route path="/tools/calculators" element={<CalculatorsDirectoryPage />} />
            <Route path="/labs" element={<VirtualLabsPage />} />
            <Route path="/revision" element={<SmartRevisionPage />} />
            <Route path="/simulations/pathways" element={<PathwayExplorerPage />} />
            <Route path="/simulations/reactions" element={<ReactionVisualiserPage />} />
            <Route path="/simulations/circuits" element={<CircuitBuilderPage />} />
            <Route path="/simulations/optics" element={<OpticsLabPage />} />
            <Route path="/simulations/physics" element={<PhysicsSimCentrePage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
