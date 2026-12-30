import { Link } from 'react-router-dom';
import { ArrowRight, Atom, FlaskConical, Table2 } from 'lucide-react';
import { CHEMISTRY_CATEGORIES, SUBJECT_META } from '../../data/subjects';
import { CHEMISTRY_CALCULATOR_SUMMARIES } from '../../calculators/calculatorMetadata';
import { TOPIC_SUMMARIES } from '../../data/topicSummaries';
import { SubjectDashboardTemplate } from '../../components/SubjectDashboardTemplate';
import { Badge } from '../../components/Badge';
import { PeriodicTableExplorer } from './PeriodicTableExplorer';

export function ChemistryDashboard() {
  const chemistryTopics = TOPIC_SUMMARIES.filter((t) => t.subject === 'chemistry');

  return (
    <SubjectDashboardTemplate
      meta={SUBJECT_META.chemistry}
      categories={CHEMISTRY_CATEGORIES}
      topics={chemistryTopics}
      calculators={CHEMISTRY_CALCULATOR_SUMMARIES}
      sidebarFooter={
        <div className="space-y-2 text-xs text-[#525960] dark:text-[#ABA599]">
          <p className="font-semibold text-[#242A30] dark:text-[#EAE6DC]">Quick Chemistry Links</p>
          <Link
            to="/chemistry/periodic-table"
            className="block text-[#385362] hover:underline dark:text-[#9BB4C2]"
          >
            118-Element Periodic Table →
          </Link>
          <Link
            to="/tools/calculators?subject=chemistry"
            className="block text-[#385362] hover:underline dark:text-[#9BB4C2]"
          >
            Chemistry Calculators ({CHEMISTRY_CALCULATOR_SUMMARIES.length}) →
          </Link>
          <Link
            to="/explorer-3d?model=mol-benzene"
            className="block text-[#385362] hover:underline dark:text-[#9BB4C2]"
          >
            3D Molecular Explorer →
          </Link>
        </div>
      }
      featuredSection={
        <div className="space-y-6">
          <section id="periodic-table" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Table2 className="h-5 w-5 text-[#718C9B]" />
                <h2 className="sv-font-display text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                  Interactive Periodic Table (All 118 Elements)
                </h2>
              </div>
              <Link
                to="/chemistry/periodic-table"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
              >
                <span>Open Full-Screen View</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <PeriodicTableExplorer />
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Link
              to="/explorer-3d?model=mol-glucose"
              className="group rounded-2xl border border-[#718C9B]/55 bg-[#343D43] p-6 text-[#EAE6DC] transition-all hover:border-[#9BB4C2]"
            >
              <div className="flex items-center justify-between">
                <Atom className="h-5 w-5 text-[#9BB4C2]" />
                <Badge variant="charcoal">3D Molecules</Badge>
              </div>
              <h3 className="sv-font-display mt-3 text-lg font-bold text-[#EAE6DC]">
                Molecular Structure Explorer (9 Models) →
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C8C3B8]">
                Inspect Water, CO₂, Methane, Ammonia, Ethanol, Glucose, Benzene, Acetic Acid, and Bohr Atomic Orbitals.
              </p>
            </Link>

            <Link
              to="/simulations/reactions"
              className="group rounded-2xl border border-[#82799B]/50 bg-[#EFECE3] p-6 transition-all hover:border-[#82799B] dark:border-[#3D464E] dark:bg-[#2A2832]"
            >
              <div className="flex items-center justify-between">
                <FlaskConical className="h-5 w-5 text-[#82799B]" />
                <Badge variant="violet">Equation Solver</Badge>
              </div>
              <h3 className="sv-font-display mt-3 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
                Chemical Reaction Visualiser &amp; Balancer →
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                Exact linear-algebra equation balancer with atom-count comparisons across all 8 verified reaction types.
              </p>
            </Link>
          </section>
        </div>
      }
    />
  );
}
