import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-[#343D43] bg-[#242A30] text-[#D9D2C5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo showTagline inverted />
            <p className="mt-4 text-sm leading-relaxed text-[#B8B2A6]">
              Explore Science Beyond Boundaries. A balanced, tactile museum-grade learning platform for Biology, Chemistry,
              and Physics.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#78977D]/45 bg-[#303C36] px-2.5 py-1 text-xs font-semibold text-[#D5E3D7]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#78977D]" />
              <span>Interactive Museum &amp; 3D Lab · Free Access</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#EAE6DC]">Learning Centres</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/biology" className="hover:text-[#9BB59F]">
                  Biology Learning Centre
                </Link>
              </li>
              <li>
                <Link to="/chemistry" className="hover:text-[#9BB4C2]">
                  Chemistry Learning Centre
                </Link>
              </li>
              <li>
                <Link to="/physics" className="hover:text-[#D1A284]">
                  Physics Learning Centre
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-[#EAE6DC]">
                  Advanced Platform Search
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#EAE6DC]">3D Museum &amp; Simulations</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/explore" className="hover:text-[#EAE6DC]">
                  Explore Mode (Museum)
                </Link>
              </li>
              <li>
                <Link to="/inside-science" className="hover:text-[#EAE6DC]">
                  Inside the Science (7 Scales)
                </Link>
              </li>
              <li>
                <Link to="/concept-universe" className="hover:text-[#EAE6DC]">
                  Concept Universe Graph
                </Link>
              </li>
              <li>
                <Link to="/timeline" className="hover:text-[#EAE6DC]">
                  Science Timeline
                </Link>
              </li>
              <li>
                <Link to="/passport" className="hover:text-[#EAE6DC]">
                  Science Passport &amp; Badges
                </Link>
              </li>
              <li>
                <Link to="/explorer-3d" className="hover:text-[#EAE6DC]">
                  3D Science Explorer
                </Link>
              </li>
              <li>
                <Link to="/simulations/pathways" className="hover:text-[#9BB59F]">
                  3D Biological Pathways
                </Link>
              </li>
              <li>
                <Link to="/simulations/reactions" className="hover:text-[#9BB4C2]">
                  Reaction Visualiser &amp; Balancer
                </Link>
              </li>
              <li>
                <Link to="/simulations/physics" className="hover:text-[#D1A284]">
                  Physics Simulation Centre
                </Link>
              </li>
              <li>
                <Link to="/simulations/circuits" className="hover:text-[#B9B0CF]">
                  Interactive Circuit Builder
                </Link>
              </li>
              <li>
                <Link to="/simulations/optics" className="hover:text-[#8AB792]">
                  Interactive 3D Optics Laboratory
                </Link>
              </li>
              <li>
                <Link to="/labs" className="hover:text-[#EAE6DC]">
                  Virtual Experiment Studio
                </Link>
              </li>
              <li>
                <Link to="/tools/calculators" className="hover:text-[#EAE6DC]">
                  Scientific Calculators (37)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#EAE6DC]">Assessments &amp; Revision</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/quizzes" className="hover:text-[#EAE6DC]">
                  Quiz Centre
                </Link>
              </li>
              <li>
                <Link to="/revision" className="hover:text-[#EAE6DC]">
                  Smart Revision &amp; Flashcards
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#343D43] pt-6 text-xs text-[#9E978B] sm:flex-row">
          <p>© {new Date().getFullYear()} SCIENCEVERSE Educational Platform. Understand. Experiment. Discover.</p>
          <p>SI units, transparent simplified-model notes, and open access without mandatory login.</p>
        </div>
      </div>
    </footer>
  );
}
