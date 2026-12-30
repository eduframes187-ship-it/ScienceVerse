import { useState } from 'react';
import { AlertCircle, ArrowRight, BookOpen, Layers, Stethoscope } from 'lucide-react';
import type { BiochemicalReaction, PathwayDefinition } from '../pathwaySchema';
import { PathwayBlueprintGraphic } from '../visualizations/PathwayBlueprintGraphic';
import { Badge } from '../../../components/Badge';
import { cn } from '../../../utils/cn';

type AtlasDepthLevel = 'foundation' | 'intermediate' | 'advanced';

interface PathwayLearningDetailsSectionProps {
  pathway: PathwayDefinition;
  activeReaction: BiochemicalReaction | undefined;
  relatedPathways: PathwayDefinition[];
  onSelectPathway: (pathwayId: string) => void;
}

export function PathwayLearningDetailsSection({
  pathway,
  activeReaction,
  relatedPathways,
  onSelectPathway,
}: PathwayLearningDetailsSectionProps) {
  const [depthLevel, setDepthLevel] = useState<AtlasDepthLevel>('intermediate');

  return (
    <section aria-label="Detailed Biochemical Learning Content" className="grid gap-5 lg:grid-cols-12">
      <div className="min-w-0 rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-6 text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="forest">Section 2 · Detailed Explanation</Badge>
            <h2 className="sv-font-display mt-2 flex items-center gap-2 text-xl font-extrabold">
              <BookOpen className="h-5 w-5 text-[#496A50] dark:text-[#9BB59F]" />
              Mechanism &amp; Biological Context
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Learning depth selector">
            {(
              [
                { id: 'foundation' as AtlasDepthLevel, label: 'Foundation' },
                { id: 'intermediate' as AtlasDepthLevel, label: 'Intermediate' },
                { id: 'advanced' as AtlasDepthLevel, label: 'Advanced' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={depthLevel === tab.id}
                onClick={() => setDepthLevel(tab.id)}
                className={cn(
                  'rounded-xl border px-3 py-1.5 text-xs font-bold transition',
                  depthLevel === tab.id
                    ? 'border-[#496A50] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30] dark:border-[#3D464E] dark:bg-[#343D43] dark:text-[#C8C3B8]',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeReaction && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-4 dark:border-[#3D464E] dark:bg-[#1B2126]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold">
                  Step {activeReaction.stepNumber}: {activeReaction.title}
                </h3>
                <Badge variant={activeReaction.direction === 'irreversible' ? 'amber' : 'cyan'}>
                  {activeReaction.direction === 'irreversible' ? 'Irreversible' : 'Reversible'}
                </Badge>
              </div>
              <p className="mt-1.5 break-words font-mono text-xs font-semibold text-[#303C36] dark:text-[#9BB59F]">
                {activeReaction.equationText}
              </p>

              <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#343D43] dark:text-[#D9D2C5]">
                {depthLevel === 'foundation' && <p>{activeReaction.level1Overview}</p>}
                {depthLevel === 'intermediate' && <p>{activeReaction.level2Detailed}</p>}
                {depthLevel === 'advanced' && (
                  <>
                    <p>{activeReaction.level3Molecular}</p>
                    <p className="rounded-xl bg-[#EFECE3] p-3 text-xs dark:bg-[#242A30]">
                      <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Deep Mechanistic Note: </span>
                      {activeReaction.level4Educational}
                    </p>
                  </>
                )}
              </div>

              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-[#EFECE3] p-3 dark:bg-[#242A30]">
                  <p className="font-bold text-[#8E5634] dark:text-[#D1A284]">Thermodynamics / Regulation</p>
                  <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">{activeReaction.deltaGNote}</p>
                </div>
                <div className="rounded-xl bg-[#EFECE3] p-3 dark:bg-[#242A30]">
                  <p className="font-bold text-[#496A50] dark:text-[#9BB59F]">Cofactors &amp; Electron / H⁺ Flux</p>
                  <p className="mt-0.5 text-[#343D43] dark:text-[#C8C3B8]">
                    In: {activeReaction.cofactorsIn.join(', ') || 'None'} · Out:{' '}
                    {activeReaction.cofactorsOut.join(', ') || 'None'}
                  </p>
                </div>
              </div>
            </div>

            {/* Inputs & Outputs + Biological Importance */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#78977D]/40 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                  Primary Inputs
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                  {pathway.inputsSummary.map((inp) => (
                    <li key={inp}>{inp}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#B58261]/40 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                <p className="font-bold uppercase tracking-wider text-[#8E5634] dark:text-[#D1A284]">
                  Net Outputs
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                  {pathway.outputsSummary.map((outp) => (
                    <li key={outp}>{outp}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[#78977D]/35 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
              <p className="font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
                Biological Significance &amp; Regulation
              </p>
              <p className="mt-1 leading-relaxed text-[#343D43] dark:text-[#C8C3B8]">
                {pathway.biologicalImportance}
              </p>
              {pathway.regulationSummary.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[#464D53] dark:text-[#B8B2A6]">
                  {pathway.regulationSummary.map((reg) => (
                    <li key={reg}>{reg}</li>
                  ))}
                </ul>
              )}
            </div>

            {pathway.clinicalRelevance.length > 0 && (
              <div className="rounded-2xl border border-[#B97C72]/35 bg-[#E8E4DA] p-4 text-xs dark:bg-[#1B2126]">
                <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#9A4B42] dark:text-[#E5988E]">
                  <Stethoscope className="h-3.5 w-3.5" /> Physiological &amp; Clinical Relevance
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#343D43] dark:text-[#C8C3B8]">
                  {pathway.clinicalRelevance.map((clin) => (
                    <li key={clin}>{clin}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column of Section 2: ATP Accounting, Visual Blueprint, Misconceptions, Citations & Related Pathways */}
      <div className="min-w-0 space-y-5 lg:col-span-5">
        {pathway.atpAccounting && pathway.atpAccounting.length > 0 && (
          <div className="rounded-3xl border border-[#B58261]/50 bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <h3 className="sv-font-display text-sm font-extrabold">
              Validated Bioenergetic ATP Accounting
            </h3>
            {pathway.atpYieldSummary && (
              <p className="mt-1 text-xs font-bold text-[#8E5634] dark:text-[#D1A284]">
                {pathway.atpYieldSummary}
              </p>
            )}
            <div className="mt-3 space-y-2">
              {pathway.atpAccounting.map((row) => (
                <div key={row.source} className="rounded-xl bg-[#E8E4DA] p-2.5 dark:bg-[#1B2126]">
                  <div className="flex items-center justify-between font-bold">
                    <span>{row.source}</span>
                    <span className="text-[#496A50] dark:text-[#9BB59F]">{row.atpEquivalentRange}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#343D43] dark:text-[#C8C3B8]">{row.mechanismNote}</p>
                </div>
              ))}
            </div>
            {pathway.atpVariabilityExplanation && (
              <p className="mt-2.5 rounded-xl bg-[#D9D2C5]/60 p-2.5 text-[11px] leading-relaxed text-[#343D43] dark:bg-[#1B2126] dark:text-[#C8C3B8]">
                {pathway.atpVariabilityExplanation}
              </p>
            )}
          </div>
        )}

        {/* Architectural Reference Blueprint */}
        <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#496A50] dark:text-[#9BB59F]">
            Spatial Environment Blueprint
          </p>
          <PathwayBlueprintGraphic pathway={pathway} />
          <p className="mt-2.5 text-[11px] leading-relaxed text-[#464D53] dark:text-[#C5BFB3]">
            {pathway.visualReference.spatialLayout}
          </p>
        </div>

        {/* Common Misconceptions + Citations */}
        <div className="rounded-3xl border border-[#B97C72]/45 bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
          <h3 className="flex items-center gap-2 sv-font-display text-sm font-extrabold">
            <AlertCircle className="h-4 w-4 text-[#B97C72]" /> Common Biochemical Misconceptions
          </h3>
          <div className="mt-3 space-y-2">
            {pathway.commonMisconceptions.map((m, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#C8C3B8] bg-[#E8E4DA] p-3 dark:border-[#3D464E] dark:bg-[#1B2126]"
              >
                <p className="font-bold text-[#9A4B42] dark:text-[#E5988E]">Myth: “{m.myth}”</p>
                <p className="mt-1">
                  <span className="font-bold text-[#496A50] dark:text-[#9BB59F]">Verified Reality: </span>
                  {m.reality}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-[#C8C3B8] pt-3 text-[11px] dark:border-[#3D464E]">
            <p className="font-bold">Model Scope &amp; Peer-Reviewed References</p>
            <p className="mt-1 text-[#464D53] dark:text-[#C5BFB3]">{pathway.simplificationScope}</p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[#464D53] dark:text-[#C5BFB3]">
              {pathway.references.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Related Connected Pathways */}
        {relatedPathways.length > 0 && (
          <div className="rounded-3xl border border-[#C8C3B8] bg-[#EFECE3] p-5 text-xs text-[#242A30] dark:border-[#3D464E] dark:bg-[#242A30] dark:text-[#EAE6DC]">
            <h3 className="flex items-center gap-2 sv-font-display text-sm font-extrabold">
              <Layers className="h-4 w-4 text-[#718C9B]" /> Connected Pathways
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {relatedPathways.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectPathway(rel.id)}
                  className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#C8C3B8] bg-[#E8E4DA] p-2.5 text-left transition hover:border-[#78977D] dark:border-[#3D464E] dark:bg-[#1B2126]"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-[#496A50] dark:text-[#9BB59F]">
                      {rel.catalogNumber === 0 ? 'SHOWCASE #0' : `#${rel.catalogNumber}`}
                    </p>
                    <p className="truncate font-bold">{rel.name}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#718C9B]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
