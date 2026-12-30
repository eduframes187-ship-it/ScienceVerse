import { Link } from 'react-router-dom';
import { Microscope, Workflow } from 'lucide-react';
import { BIOLOGY_CATEGORIES, SUBJECT_META } from '../../data/subjects';
import { BIOLOGY_CALCULATOR_SUMMARIES } from '../../calculators/calculatorMetadata';
import { TOPIC_SUMMARIES } from '../../data/topicSummaries';
import { SubjectDashboardTemplate } from '../../components/SubjectDashboardTemplate';
import { Badge } from '../../components/Badge';

export function BiologyDashboard() {
  const biologyTopics = TOPIC_SUMMARIES.filter((t) => t.subject === 'biology');

  return (
    <SubjectDashboardTemplate
      meta={SUBJECT_META.biology}
      categories={BIOLOGY_CATEGORIES}
      topics={biologyTopics}
      calculators={BIOLOGY_CALCULATOR_SUMMARIES}
      sidebarFooter={
        <div className="space-y-2 text-xs text-[#525960] dark:text-[#ABA599]">
          <p className="font-semibold text-[#242A30] dark:text-[#EAE6DC]">Quick Biology Links</p>
          <Link to="/explorer-3d?model=bio-dna-3d" className="block text-[#3A5A3E] hover:underline dark:text-[#9BB59F]">
            DNA Helix 3D Explorer →
          </Link>
          <Link to="/simulations/pathways" className="block text-[#3A5A3E] hover:underline dark:text-[#9BB59F]">
            3D Biology Pathway Atlas →
          </Link>
          <Link to="/labs" className="block text-[#3A5A3E] hover:underline dark:text-[#9BB59F]">
            Virtual Microscope Studio →
          </Link>
        </div>
      }
      featuredSection={
        <section id="pathways" className="grid gap-4 md:grid-cols-2">
          <Link
            to="/simulations/pathways"
            className="group rounded-2xl border border-[#78977D]/55 bg-[#303C36] p-6 text-[#EAE6DC] transition-all hover:border-[#9BB59F]"
          >
            <div className="flex items-center justify-between">
              <Workflow className="h-5 w-5 text-[#9BB59F]" />
              <Badge variant="forest">Animated 3D Pathways</Badge>
            </div>
            <h2 className="sv-font-display mt-3 text-lg font-bold text-[#EAE6DC]">
              Scientific 3D Biology Pathway Atlas (39 + Showcase = 40) →
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C8C3B8]">
              Explore 39 canonical pathways + 1 integrated Cellular Respiration showcase: hybrid 3D models, interactive
              diagrams, stage timelines, and multi-depth explanations.
            </p>
          </Link>

          <Link
            to="/labs"
            className="group rounded-2xl border border-[#B97C72]/50 bg-[#EFECE3] p-6 transition-all hover:border-[#B97C72] dark:border-[#3D464E] dark:bg-[#2B2727]"
          >
            <div className="flex items-center justify-between">
              <Microscope className="h-5 w-5 text-[#B97C72]" />
              <Badge variant="orange">Virtual Lab</Badge>
            </div>
            <h2 className="sv-font-display mt-3 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
              Virtual Biology Microscope Studio →
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
              Inspect prepared slides across 40×–1000× magnification with simulated FOV calculations logged directly to
              your Science Passport.
            </p>
          </Link>
        </section>
      }
    />
  );
}
