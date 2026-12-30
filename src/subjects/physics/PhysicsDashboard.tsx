import { Link } from 'react-router-dom';
import { Activity, Cpu } from 'lucide-react';
import { PHYSICS_CATEGORIES, SUBJECT_META } from '../../data/subjects';
import { PHYSICS_CALCULATOR_SUMMARIES } from '../../calculators/calculatorMetadata';
import { TOPIC_SUMMARIES } from '../../data/topicSummaries';
import { SubjectDashboardTemplate } from '../../components/SubjectDashboardTemplate';
import { Badge } from '../../components/Badge';

export function PhysicsDashboard() {
  const physicsTopics = TOPIC_SUMMARIES.filter((t) => t.subject === 'physics');

  return (
    <SubjectDashboardTemplate
      meta={SUBJECT_META.physics}
      categories={PHYSICS_CATEGORIES}
      topics={physicsTopics}
      calculators={PHYSICS_CALCULATOR_SUMMARIES}
      sidebarFooter={
        <div className="space-y-2 text-xs text-[#525960] dark:text-[#ABA599]">
          <p className="font-semibold text-[#242A30] dark:text-[#EAE6DC]">Quick Physics Links</p>
          <Link to="/simulations/physics" className="block text-[#6A452C] hover:underline dark:text-[#D1A284]">
            3D Wave Interference Studio →
          </Link>
          <Link to="/simulations/optics" className="block text-[#6A452C] hover:underline dark:text-[#D1A284]">
            3D Optics Laboratory (Mirrors &amp; Lenses) →
          </Link>
          <Link to="/topic/physics/newtons-laws-of-motion" className="block text-[#6A452C] hover:underline dark:text-[#D1A284]">
            Newton’s Laws &amp; Mechanics →
          </Link>
          <Link to="/simulations/circuits" className="block text-[#6A452C] hover:underline dark:text-[#D1A284]">
            Interactive DC Circuit Builder →
          </Link>
        </div>
      }
      featuredSection={
        <section id="circuit-builder" className="grid gap-4 md:grid-cols-3">
          <Link
            to="/simulations/optics"
            className="group rounded-2xl border border-[#78977D]/55 bg-[#242A30] p-6 text-[#EAE6DC] transition-all hover:border-[#8AB792]"
          >
            <div className="flex items-center justify-between">
              <Activity className="h-5 w-5 text-[#8AB792]" />
              <Badge variant="emerald">3D Optics Lab</Badge>
            </div>
            <h2 className="sv-font-display mt-3 text-lg font-bold text-[#EAE6DC]">
              Interactive 3D Optics Laboratory →
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C8C3B8]">
              Concave/convex mirrors &amp; lenses on a graduated bench with live ray tracing, Snell’s law, and screen focus.
            </p>
          </Link>

          <Link
            to="/simulations/physics"
            className="group rounded-2xl border border-[#B58261]/55 bg-[#242A30] p-6 text-[#EAE6DC] transition-all hover:border-[#D1A284]"
          >
            <div className="flex items-center justify-between">
              <Activity className="h-5 w-5 text-[#D1A284]" />
              <Badge variant="charcoal">3D Wave Studio</Badge>
            </div>
            <h2 className="sv-font-display mt-3 text-lg font-bold text-[#EAE6DC]">
              Physics Simulation Centre &amp; 3D Wave Field →
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C8C3B8]">
              Explore two-source 3D interference surfaces with live 2D slice graphs, projectiles, pendulums, and Snell’s
              law optics.
            </p>
          </Link>

          <Link
            to="/simulations/circuits"
            className="group rounded-2xl border border-[#718C9B]/50 bg-[#EFECE3] p-6 transition-all hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#272D32]"
          >
            <div className="flex items-center justify-between">
              <Cpu className="h-5 w-5 text-[#718C9B]" />
              <Badge variant="cyan">DC Workbench</Badge>
            </div>
            <h2 className="sv-font-display mt-3 text-lg font-bold text-[#242A30] dark:text-[#EAE6DC]">
              Interactive Circuit Builder →
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
              Assemble series and parallel circuits with batteries, resistors, LEDs, switches, capacitors, and virtual
              meters.
            </p>
          </Link>
        </section>
      }
    />
  );
}
