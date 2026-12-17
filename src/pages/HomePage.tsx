import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  Box,
  Calculator,
  CheckCircle2,
  Compass,
  Dna,
  FlaskConical,
  Layers,
  Microscope,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import { SUBJECT_META } from '../data/subjects';
import { TOPICS } from '../data/topics';
import { FEATURED_TOOLS, RECENT_RESOURCES } from '../data/resources';
import { ADVANCED_PATHWAYS } from '../simulations/pathways/pathwayCatalog';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { Logo } from '../components/Logo';
import { GlobalSearch } from '../components/GlobalSearch';
import { SubjectCard } from '../components/SubjectCard';
import { TopicCard } from '../components/TopicCard';
import { Hero3DExhibit } from '../components/Hero3DExhibit';
import { Badge } from '../components/Badge';

export function HomePage() {
  const popularTopics = TOPICS.filter((t) => t.popular);
  const { recentTopics } = useRecentlyViewed();

  return (
    <div>
      {/* 1. HERO SECTION — Strategic Deep Charcoal (#242A30) seamlessly blended into Warm Ivory / Dark Slate */}
      <section className="sv-hero-transition relative overflow-hidden text-[#EAE6DC]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 z-0 h-96 w-96 rounded-full bg-[#303C36]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-28 right-1/5 z-0 h-80 w-80 rounded-full bg-[#343D43]/60 blur-3xl"
        />
        {/* Soft blurred background transition zone (never blurs foreground content) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-8%] bottom-6 z-0 h-36 rounded-[100%] bg-[#718C9B]/18 blur-[42px] dark:bg-[#303C36]/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-10%] -bottom-8 z-0 h-28 bg-[#E8E4DA]/90 blur-2xl dark:bg-[#1C2126]/95"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-28 pt-12 sm:px-6 sm:pb-36 sm:pt-16 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy + Search + Restrained Subject CTAs */}
            <div className="lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <Logo showTagline inverted />
                <Badge variant="forest">
                  Interactive 3D Science Atlas
                </Badge>
              </div>

              <h1 className="sv-font-display text-3xl font-extrabold tracking-tight text-[#EAE6DC] sm:text-5xl">
                Explore Science{' '}
                <span className="text-[#9BB59F]">Beyond Boundaries.</span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#C8C3B8] sm:text-lg">
                Discover Biology, Chemistry and Physics through realistic 3D exhibits, biological pathways, virtual
                laboratories, scientific calculators, and spaced-repetition revision.
              </p>

              {/* Hero Global Search */}
              <div className="mt-7 max-w-2xl">
                <GlobalSearch size="lg" placeholder="Search cell biology, stoichiometry, Ohm's law, 3D models…" />
              </div>

              {/* Restrained Accent Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/biology"
                  className="inline-flex items-center gap-2 rounded-full border border-[#78977D]/60 bg-[#303C36] px-5 py-2.5 text-sm font-semibold text-[#EAE6DC] transition-colors hover:bg-[#3A4A42]"
                >
                  <Dna className="h-4 w-4 text-[#9BB59F]" />
                  <span>Explore Biology</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/chemistry"
                  className="inline-flex items-center gap-2 rounded-full border border-[#718C9B]/55 bg-[#343D43] px-5 py-2.5 text-sm font-semibold text-[#EAE6DC] transition-colors hover:bg-[#3E4950]"
                >
                  <Atom className="h-4 w-4 text-[#9BB4C2]" />
                  <span>Explore Chemistry</span>
                </Link>
                <Link
                  to="/physics"
                  className="inline-flex items-center gap-2 rounded-full border border-[#B58261]/60 bg-[#343D43] px-5 py-2.5 text-sm font-semibold text-[#EAE6DC] transition-colors hover:bg-[#3F484F]"
                >
                  <Zap className="h-4 w-4 text-[#D1A284]" />
                  <span>Explore Physics</span>
                </Link>
              </div>
            </div>

            {/* Right Interactive 3D Centerpiece */}
            <div className="lg:col-span-5">
              <Hero3DExhibit />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUBJECT CARDS — Warm Ivory (#E8E4DA) Reading Surface */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="blue">Three Core Disciplines</Badge>
            <h2 className="sv-font-display mt-2 text-2xl font-bold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-3xl">
              Explore Biology, Chemistry &amp; Physics
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#525960] dark:text-[#ABA599]">
            Structured curricula pairing clear scientific explanations, SI equations, interactive calculators, and
            honest model boundaries.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <SubjectCard subject={SUBJECT_META.biology} />
          <SubjectCard subject={SUBJECT_META.chemistry} />
          <SubjectCard subject={SUBJECT_META.physics} />
        </div>
      </section>

      {/* 3. STRATEGIC DARK DISCOVERY BAND — Deep Slate (#343D43) */}
      <section className="border-b border-[#242A30] bg-[#343D43] text-[#EAE6DC]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <Badge variant="charcoal">
                Explore 3D Models, Labs &amp; Pathways
              </Badge>
              <h2 className="sv-font-display mt-2 text-2xl font-bold tracking-tight text-[#EAE6DC] sm:text-3xl">
                3D Science Explorer, Virtual Labs &amp; Passport
              </h2>
            </div>
            <Link
              to="/passport"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#78977D]/60 bg-[#303C36] px-4 py-2 text-xs font-semibold text-[#EAE6DC] hover:bg-[#3A4A42]"
            >
              <span>Open Science Passport</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: '3D Science Explorer',
                desc: 'Exploded-view cells, DNA, molecules, orbitals & physics models with Three.js.',
                to: '/explorer-3d',
                accent: 'border-[#78977D]/45 hover:border-[#78977D]',
                tagColor: 'text-[#9BB59F]',
              },
              {
                title: 'Virtual Experiment Studio',
                desc: 'Biology microscope, chemistry titration & DC circuit experiments.',
                to: '/labs',
                accent: 'border-[#718C9B]/45 hover:border-[#718C9B]',
                tagColor: 'text-[#9BB4C2]',
              },
              {
                title: 'Science Passport',
                desc: 'Daily Discovery challenges, real badges, activity log & opt-in streaks.',
                to: '/passport',
                accent: 'border-[#B97C72]/45 hover:border-[#B97C72]',
                tagColor: 'text-[#D49F96]',
              },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex flex-col justify-between rounded-2xl border bg-[#242A30] p-5 transition-all hover:-translate-y-0.5 ${item.accent}`}
              >
                <div>
                  <h3 className="sv-font-display text-base font-bold text-[#EAE6DC]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8B2A6]">{item.desc}</p>
                </div>
                <span className={`mt-4 inline-flex items-center gap-1 text-xs font-bold ${item.tagColor}`}>
                  Enter <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Interactive Lab & Simulation Strip inside Dark Band */}
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/explorer-3d"
              className="group rounded-2xl border border-[#49545C] bg-[#242A30] p-4 transition-colors hover:border-[#718C9B]"
            >
              <div className="flex items-center gap-2 text-[#9BB4C2]">
                <Box className="h-4 w-4" />
                <span className="text-xs font-bold">3D Science Explorer (19)</span>
              </div>
              <p className="mt-1.5 text-xs text-[#B8B2A6]">
                Exploded-view cells, DNA, heart, organic molecules, crystals &amp; optics rays.
              </p>
            </Link>

            <Link
              to="/simulations/pathways"
              className="group rounded-2xl border border-[#49545C] bg-[#242A30] p-4 transition-colors hover:border-[#78977D]"
            >
              <div className="flex items-center gap-2 text-[#9BB59F]">
                <Workflow className="h-4 w-4" />
                <span className="text-xs font-bold">Biological Pathways ({ADVANCED_PATHWAYS.length})</span>
              </div>
              <p className="mt-1.5 text-xs text-[#B8B2A6]">
                Play/Pause 3D metabolic stages with NADH, FADH₂ &amp; ATP cofactor tracking.
              </p>
            </Link>

            <Link
              to="/simulations/physics"
              className="group rounded-2xl border border-[#49545C] bg-[#242A30] p-4 transition-colors hover:border-[#B58261]"
            >
              <div className="flex items-center gap-2 text-[#D1A284]">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-bold">Physics Simulation Centre</span>
              </div>
              <p className="mt-1.5 text-xs text-[#B8B2A6]">
                3D two-source wave interference, projectile motion, SHM pendulums &amp; optics.
              </p>
            </Link>

            <Link
              to="/labs"
              className="group rounded-2xl border border-[#49545C] bg-[#242A30] p-4 transition-colors hover:border-[#B97C72]"
            >
              <div className="flex items-center gap-2 text-[#D49F96]">
                <Microscope className="h-4 w-4" />
                <span className="text-xs font-bold">Virtual Experiment Studio</span>
              </div>
              <p className="mt-1.5 text-xs text-[#B8B2A6]">
                Microscope slides, titration burette curves &amp; DC circuit bench observations.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FEATURED SCIENTIFIC TOOLS — Soft Stone Surface */}
      <section className="border-b border-[#C8C3B8] bg-[#D9D2C5] dark:border-[#343D43] dark:bg-[#22272C]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <Badge variant="cyan">Interactive Suite</Badge>
              <h2 className="sv-font-display mt-2 text-2xl font-bold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-3xl">
                Featured Scientific Tools
              </h2>
            </div>
            <Link
              to="/tools/calculators"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
            >
              <span>View Calculator Directory (37)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_TOOLS.map((tool) => (
              <Link
                key={tool.id}
                to={tool.route}
                className="group flex flex-col justify-between rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 transition-all hover:-translate-y-0.5 hover:border-[#718C9B] hover:shadow-sm dark:border-[#3D464E] dark:bg-[#2A3137]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="emerald">{tool.status}</Badge>
                    <span className="text-xs font-medium text-[#525960] dark:text-[#ABA599]">{tool.kind}</span>
                  </div>
                  <h3 className="sv-font-display mt-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{tool.description}</p>
                </div>

                <ul className="mt-4 space-y-1 border-t border-[#D9D2C5] pt-3 text-xs text-[#525960] dark:border-[#3D464E] dark:text-[#ABA599]">
                  {tool.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#78977D]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. POPULAR TOPICS & RECENT RESOURCES — Warm Ivory Surface */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {recentTopics.length > 0 && (
          <div className="mb-12 rounded-2xl border border-[#78977D]/40 bg-[#E1E6DF] p-5 dark:border-[#78977D]/30 dark:bg-[#262E2A]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#303C36] dark:text-[#9BB59F]">
                Continue Where You Left Off
              </h3>
              <Link to="/bookmarks" className="text-xs font-medium text-[#303C36] hover:underline dark:text-[#9BB59F]">
                Manage Saved →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recentTopics.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  to={item.route}
                  className="flex items-center justify-between rounded-xl border border-[#C8C3B8] bg-[#EFECE3] px-4 py-3 text-sm transition-colors hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#242A30]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#242A30] dark:text-[#EAE6DC]">{item.title}</p>
                    <p className="text-xs capitalize text-[#525960] dark:text-[#ABA599]">
                      {item.subject} · {item.categoryName}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#78977D]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="violet">Curated Foundations</Badge>
            <h2 className="sv-font-display mt-2 text-2xl font-bold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-3xl">
              Popular Learning Topics
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#385362] hover:underline dark:text-[#9BB4C2]"
          >
            <span>Browse All Topics</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {popularTopics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </div>

        <div className="mt-14 mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="emerald">Fresh Study Material</Badge>
            <h2 className="sv-font-display mt-2 text-2xl font-bold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-3xl">
              Recently Added Educational Resources
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3A5A3E] hover:underline dark:text-[#9BB59F]"
          >
            <span>Browse Full Resource Index</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RECENT_RESOURCES.map((res) => (
            <Link
              key={res.id}
              to={res.route}
              className="group rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-5 transition-all hover:border-[#718C9B] dark:border-[#3D464E] dark:bg-[#262C32]"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant={res.subject === 'biology' ? 'emerald' : res.subject === 'chemistry' ? 'cyan' : 'amber'}>
                  {res.kind}
                </Badge>
                <span className="text-xs text-[#525960] dark:text-[#ABA599]">{res.readTime}</span>
              </div>
              <h3 className="sv-font-display mt-3 text-base font-bold text-[#242A30] dark:text-[#EAE6DC]">
                {res.title}
              </h3>
              <p className="mt-2 text-sm text-[#464D53] dark:text-[#C5BFB3]">{res.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. CALCULATORS & SMART REVISION — Soft Stone Band */}
      <section className="border-y border-[#C8C3B8] bg-[#D9D2C5] dark:border-[#343D43] dark:bg-[#22272C]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col justify-between rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-7 dark:border-[#3D464E] dark:bg-[#2A3137]">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E5E2EB] text-[#4B4362] dark:bg-[#332E40] dark:text-[#CFC8E0]">
                <Calculator className="h-5 w-5" />
              </div>
              <h2 className="sv-font-display mt-4 text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                Scientific Calculators &amp; Formula Tools
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                37 verified pure TypeScript calculators with SI-unit derivations, KaTeX equations, and range validation across Biology, Chemistry, and Physics.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                to="/tools/calculators"
                className="inline-flex items-center gap-2 rounded-full border border-[#82799B]/55 bg-[#E5E2EB] px-4 py-2 text-xs font-semibold text-[#352F47] hover:bg-[#DAD5E3] dark:bg-[#332E40] dark:text-[#EAE6DC]"
              >
                <span>Open Calculators (37)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/simulations/pathways"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2 text-xs font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#49545C] dark:bg-[#242A30] dark:text-[#EAE6DC]"
              >
                <span>3D Biology Pathway Atlas</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#C8C3B8] bg-[#EFECE3] p-7 dark:border-[#3D464E] dark:bg-[#2A3137]">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBE0D6] text-[#6A452C] dark:bg-[#3B2E26] dark:text-[#E2C6B3]">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="sv-font-display mt-4 text-xl font-bold text-[#242A30] dark:text-[#EAE6DC]">
                Smart Revision &amp; Science Passport
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
                Spaced-repetition flashcards, mistake logs, and your Science Passport tracking explored exhibits and badges.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                to="/revision"
                className="inline-flex items-center gap-2 rounded-full border border-[#B58261]/55 bg-[#EBE0D6] px-4 py-2 text-xs font-semibold text-[#4A3020] hover:bg-[#E2D4C6] dark:bg-[#3B2E26] dark:text-[#EAE6DC]"
              >
                <span>Smart Revision</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/passport"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2 text-xs font-semibold text-[#242A30] dark:border-[#49545C] dark:bg-[#242A30] dark:text-[#EAE6DC]"
              >
                <span>Science Passport</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. ABOUT SCIENCEVERSE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-8 shadow-sm dark:border-[#3D464E] dark:bg-[#242A30] sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <Badge variant="blue">About SCIENCEVERSE</Badge>
              <h2 className="sv-font-display mt-3 text-2xl font-bold tracking-tight text-[#242A30] dark:text-[#EAE6DC] sm:text-3xl">
                Built for Quiet Clarity &amp; Hands-On Discovery
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#464D53] dark:text-[#C5BFB3] sm:text-base">
                SCIENCEVERSE pairs comfortable editorial typography with tactile 3D models, verified equations, and
                transparent assumptions—working offline and without mandatory accounts or paid AI dependencies.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/tools/calculators"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2 text-xs font-semibold text-[#242A30] hover:border-[#718C9B] dark:border-[#49545C] dark:bg-[#343D43] dark:text-[#EAE6DC]"
                >
                  <Calculator className="h-4 w-4 text-[#718C9B]" />
                  <span>37 Science Calculators</span>
                </Link>
                <Link
                  to="/labs"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2 text-xs font-semibold text-[#242A30] hover:border-[#78977D] dark:border-[#49545C] dark:bg-[#343D43] dark:text-[#EAE6DC]"
                >
                  <FlaskConical className="h-4 w-4 text-[#78977D]" />
                  <span>Virtual Experiment Studio</span>
                </Link>
                <Link
                  to="/search"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C8C3B8] bg-[#E8E4DA] px-4 py-2 text-xs font-semibold text-[#242A30] hover:border-[#82799B] dark:border-[#49545C] dark:bg-[#343D43] dark:text-[#EAE6DC]"
                >
                  <Compass className="h-4 w-4 text-[#82799B]" />
                  <span>Explore Platform Index</span>
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
              {[
                { ver: '3D Science Explorer', label: '19 interactive models & exploded-view annotations' },
                { ver: 'Scientific Calculators', label: '37 verified SI-unit calculators across Bio, Chem & Physics' },
                { ver: 'Science Passport', label: 'Completed topics, labs, Daily Discovery & badges' },
                { ver: '5 Virtual 3D Labs', label: 'Microscope, titration, reactions, DC circuits & 3D optics' },
              ].map((stage) => (
                <div
                  key={stage.ver}
                  className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#2C3339]"
                >
                  <p className="text-xs font-bold text-[#303C36] dark:text-[#9BB59F]">{stage.ver}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">{stage.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
