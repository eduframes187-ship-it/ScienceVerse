import { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import type { PathwayDefinition } from '../pathwaySchema';
import type { SelectedBioObject } from '../OrganelleBioScene3D';
import { Badge } from '../../../components/Badge';
import { cn } from '../../../utils/cn';

interface PathwayInspectorSidebarProps {
  pathway: PathwayDefinition;
  reactionIndex: number;
  selectedObject: SelectedBioObject;
  onSelectObject: (obj: SelectedBioObject) => void;
  onSelectReactionIndex: (idx: number) => void;
}

export function PathwayInspectorSidebar({
  pathway,
  reactionIndex,
  selectedObject,
  onSelectObject,
  onSelectReactionIndex,
}: PathwayInspectorSidebarProps) {
  const selectedMetabolite =
    selectedObject?.type === 'metabolite'
      ? pathway.metabolites.find((m) => m.id === selectedObject.id)
      : undefined;
  const selectedEnzyme =
    selectedObject?.type === 'enzyme'
      ? pathway.enzymes.find((e) => e.id === selectedObject.id)
      : undefined;
  const selectedCompartment =
    selectedObject?.type === 'compartment'
      ? pathway.compartments.find((c) => c.id === selectedObject.id)
      : undefined;

  const objectReactionContext = useMemo(() => {
    if (!selectedMetabolite && !selectedEnzyme) return { prevRxn: undefined, nextRxn: undefined };
    const matching = pathway.reactions.filter((r) => {
      if (selectedMetabolite) {
        return r.reactantIds.includes(selectedMetabolite.id) || r.productIds.includes(selectedMetabolite.id);
      }
      if (selectedEnzyme) {
        return r.enzymeId === selectedEnzyme.id;
      }
      return false;
    });
    if (matching.length === 0) return { prevRxn: undefined, nextRxn: undefined };
    const first = matching[0];
    const last = matching[matching.length - 1];
    return {
      prevRxn: pathway.reactions.find((r) => r.stepNumber === first.stepNumber - 1),
      nextRxn: pathway.reactions.find((r) => r.stepNumber === last.stepNumber + 1),
    };
  }, [selectedMetabolite, selectedEnzyme, pathway.reactions]);

  return (
    <aside className="min-w-0 space-y-4 lg:col-span-4">
      <div className="rounded-3xl border border-[#78977D]/45 bg-[#242A30] p-5 text-[#EAE6DC]">
        <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#B58261]" />
            <h2 className="sv-font-display text-sm font-bold">Component Inspector</h2>
          </div>
          <Badge variant="amber">Click 3D or Node</Badge>
        </div>

        {selectedMetabolite && (
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9BB59F]">
                  Molecule / Metabolite ({selectedMetabolite.role})
                </p>
                <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedMetabolite.name}</h3>
              </div>
              {selectedMetabolite.formula && (
                <span className="rounded-lg bg-[#343D43] px-2 py-1 font-mono text-[11px] text-[#D1A284]">
                  {selectedMetabolite.formula}
                </span>
              )}
            </div>
            <p className="leading-relaxed text-[#C8C3B8]">{selectedMetabolite.bioFunction}</p>
            <div className="space-y-1 rounded-xl bg-[#1B2126] p-3">
              <p>
                <span className="font-semibold text-[#EAE6DC]">Reaction Role:</span>{' '}
                <span className="text-[#C8C3B8]">{selectedMetabolite.reactionRoleSummary}</span>
              </p>
              {selectedMetabolite.destinationPathway && (
                <p>
                  <span className="font-semibold text-[#EAE6DC]">Pathway Fate:</span>{' '}
                  <span className="text-[#9BB59F]">{selectedMetabolite.destinationPathway}</span>
                </p>
              )}
              {objectReactionContext.prevRxn && (
                <p>
                  <span className="font-semibold text-[#EAE6DC]">Preceding Step:</span>{' '}
                  <span className="text-[#C8C3B8]">{objectReactionContext.prevRxn.title}</span>
                </p>
              )}
              {objectReactionContext.nextRxn && (
                <p>
                  <span className="font-semibold text-[#EAE6DC]">Next Transformation:</span>{' '}
                  <span className="text-[#D1A284]">{objectReactionContext.nextRxn.title}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {selectedEnzyme && (
          <div className="mt-3 space-y-2.5 text-xs">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#B58261]">
              Enzyme / Molecular Complex ({selectedEnzyme.ecOrFamily})
            </p>
            <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedEnzyme.name}</h3>
            <p className="leading-relaxed text-[#C8C3B8]">{selectedEnzyme.functionDesc}</p>
            {selectedEnzyme.mechanismNote && (
              <div className="rounded-xl bg-[#303C36] p-3 text-[#EAE6DC]">
                <span className="font-semibold">Catalytic Mechanism:</span> {selectedEnzyme.mechanismNote}
              </div>
            )}
          </div>
        )}

        {selectedCompartment && (
          <div className="mt-3 space-y-2 text-xs">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#9BB59F]">
              Cellular Compartment
            </p>
            <h3 className="text-base font-extrabold text-[#EAE6DC]">{selectedCompartment.name}</h3>
            <p className="leading-relaxed text-[#C8C3B8]">{selectedCompartment.role}</p>
          </div>
        )}

        {!selectedMetabolite && !selectedEnzyme && !selectedCompartment && (
          <p className="mt-3 text-xs text-[#C8C3B8]">
            Click any molecule cluster, enzyme complex, or cellular compartment inside the stage—or pick a quick pill below.
          </p>
        )}

        <div className="mt-4 border-t border-[#EAE6DC]/15 pt-3">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C8C3B8]">
            Metabolites &amp; Catalysts
          </p>
          <div className="flex flex-wrap gap-1.5">
            {pathway.metabolites.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectObject({ type: 'metabolite', id: m.id })}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[10px] font-semibold transition',
                  selectedObject?.type === 'metabolite' && selectedObject.id === m.id
                    ? 'border-[#D1A284] bg-[#7A543E]/45 text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/15 bg-[#343D43]/55 text-[#C8C3B8] hover:border-[#D1A284]/60',
                )}
              >
                {m.shortLabel}
              </button>
            ))}
            {pathway.enzymes.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => onSelectObject({ type: 'enzyme', id: e.id })}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[10px] font-semibold transition',
                  selectedObject?.type === 'enzyme' && selectedObject.id === e.id
                    ? 'border-[#9BB59F] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/15 bg-[#1B2126] text-[#9BB59F] hover:border-[#9BB59F]/60',
                )}
              >
                {e.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reaction Step List Quick Navigator */}
      <div className="rounded-3xl border border-[#78977D]/40 bg-[#242A30] p-5 text-[#EAE6DC]">
        <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-2.5">
          <h2 className="sv-font-display text-sm font-bold">Reaction Sequence</h2>
          <span className="text-[11px] font-semibold text-[#9BB59F]">
            {pathway.reactions.length} Reactions
          </span>
        </div>
        <div className="mt-2.5 max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
          {pathway.reactions.map((rxn, idx) => {
            const isCurrent = idx === reactionIndex;
            return (
              <button
                key={rxn.id}
                type="button"
                onClick={() => onSelectReactionIndex(idx)}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition',
                  isCurrent
                    ? 'border-[#D1A284] bg-[#303C36] text-[#EAE6DC]'
                    : 'border-[#EAE6DC]/10 bg-[#1B2126] text-[#C8C3B8] hover:border-[#78977D]/50',
                )}
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#242A30] text-[10px] font-extrabold text-[#D1A284]">
                  {rxn.stepNumber}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#EAE6DC]">{rxn.title}</p>
                  <p className="truncate font-mono text-[10px] text-[#9BB59F]">{rxn.equationText}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
