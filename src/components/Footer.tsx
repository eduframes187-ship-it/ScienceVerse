import { Link } from 'react-router-dom';
import { Instagram, ShieldCheck, Youtube } from 'lucide-react';
import { CALCULATOR_COUNTS } from '../calculators/counts';
import { Logo } from './Logo';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="sv-footer-transition relative overflow-hidden text-[#D9D2C5]">
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo showTagline inverted />
            <p className="mt-4 text-sm leading-relaxed text-[#B8B2A6]">
              Explore Science Beyond Boundaries. A balanced, tactile museum-grade learning platform for Biology, Chemistry,
              and Physics.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#78977D]/45 bg-[#303C36] px-2.5 py-1 text-xs font-semibold text-[#D5E3D7]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#78977D]" />
              <span>3D Science Atlas &amp; Virtual Lab · Free Access</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.youtube.com/channel/UCbL3Bg1jcmyAD_KuQXLgkPg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EduFrames on YouTube"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#48535B] bg-[#343D43] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] transition-colors hover:border-[#B97C72] hover:text-[#EAE6DC]"
              >
                <Youtube className="h-3.5 w-3.5 text-[#D49F96]" />
                <span>YouTube · EduFrames</span>
              </a>
              <a
                href="https://www.instagram.com/eduframes187/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="EduFrames on Instagram (@eduframes187)"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#48535B] bg-[#343D43] px-3 py-1.5 text-xs font-semibold text-[#EAE6DC] transition-colors hover:border-[#B58261] hover:text-[#EAE6DC]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#D1A284]" />
                <span>@eduframes187</span>
              </a>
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#EAE6DC]">3D Explorer &amp; Simulations</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#B8B2A6]">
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
                  Scientific Calculators ({CALCULATOR_COUNTS.total})
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#EAE6DC]">Revision &amp; Study Tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#B8B2A6]">
              <li>
                <Link to="/revision" className="hover:text-[#EAE6DC]">
                  Smart Revision &amp; Flashcards
                </Link>
              </li>
              <li>
                <Link to="/passport" className="hover:text-[#EAE6DC]">
                  Science Passport &amp; Progress
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-[#EAE6DC]">
                  Browse Science Index
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-[#343D43] bg-[#2B3239]/75 px-4 py-3.5 dark:bg-[#22282E]/90 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="sv-font-display text-sm font-bold tracking-wide text-[#EAE6DC]">
                EduFrames
              </span>
              <span className="rounded-full border border-[#48535B] bg-[#343D43]/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#B8B2A6]">
                Parent Brand
              </span>
              <p className="text-xs leading-relaxed text-[#D9D2C5] sm:text-sm">
                SCIENCEVERSE is an educational platform by{' '}
                <span className="font-semibold text-[#EAE6DC]">EduFrames</span>.
              </p>
            </div>
            <p className="text-xs font-medium text-[#D9D2C5] sm:shrink-0">
              © {currentYear} EduFrames. All rights reserved.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-[#343D43] pt-6 text-xs text-[#9E978B] sm:flex-row sm:items-center">
          <p>SCIENCEVERSE Educational Platform · Understand. Experiment. Discover.</p>
          <p>SI units, transparent simplified-model notes, and open access without mandatory login.</p>
        </div>
      </div>
    </footer>
  );
}
