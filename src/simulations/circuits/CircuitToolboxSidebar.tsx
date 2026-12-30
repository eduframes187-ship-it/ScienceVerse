import { Copy, Cpu, Plus, RotateCw, Sliders, Trash2 } from 'lucide-react';
import type {
  FreeCircuitSolveResult,
  FreeComponentType,
  PlacedCircuitComponent,
} from './freeCircuitSolver';
import { TOOLBOX_ITEMS } from './circuitBuilderTypes';
import { cn } from '../../utils/cn';

interface CircuitToolboxSidebarProps {
  wireToolActive: boolean;
  selectedComp: PlacedCircuitComponent | null;
  result: FreeCircuitSolveResult;
  onToggleWireTool: () => void;
  onAddComponent: (type: FreeComponentType) => void;
  onUpdateSelected: (patch: Partial<PlacedCircuitComponent>) => void;
  onRotateSelected: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onToggleSwitch: (id: string) => void;
  onSwitchCapacitorMode: (currentlyDischarging?: boolean, initialVoltage?: number) => void;
}

export function CircuitToolboxSidebar({
  wireToolActive,
  selectedComp,
  result,
  onToggleWireTool,
  onAddComponent,
  onUpdateSelected,
  onRotateSelected,
  onDuplicateSelected,
  onDeleteSelected,
  onToggleSwitch,
  onSwitchCapacitorMode,
}: CircuitToolboxSidebarProps) {
  return (
    <aside className="min-w-0 space-y-4 lg:col-span-3">
      <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
            <Cpu className="h-4 w-4 text-[#718C9B]" /> Component Toolbox
          </h2>
          <button
            type="button"
            onClick={onToggleWireTool}
            className={cn(
              'rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors',
              wireToolActive
                ? 'bg-[#B58261] text-[#1D2328]'
                : 'bg-[#242A30] text-[#E8E4DA] hover:bg-[#343D43]',
            )}
          >
            {wireToolActive ? 'Wiring ON' : 'Wire Tool'}
          </button>
        </div>
        <p className="mb-3 text-[11px] text-[#5B646B]">
          Click any item or drag it directly onto the Schematic grid to insert. Click brass terminals to connect wires.
        </p>

        <div className="grid max-h-[540px] grid-cols-2 gap-2 overflow-y-auto pr-1">
          {TOOLBOX_ITEMS.map((item) => (
            <button
              key={item.type}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/circuit-component', item.type);
              }}
              onClick={() => onAddComponent(item.type)}
              className="flex flex-col items-start rounded-xl border border-[#D4CEC2] bg-[#E8E4DA] p-2.5 text-left transition hover:border-[#718C9B] hover:bg-[#DFDCD2]"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-bold text-[#242A30]">{item.label}</span>
                <Plus className="h-3 w-3 text-[#718C9B]" />
              </div>
              <span className="mt-0.5 text-[10px] text-[#5B646B]">{item.shortDesc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Component Inspector */}
      <div className="rounded-2xl border border-[#C8C3B8] bg-[#F3F0E9] p-4 text-[#242A30] shadow-sm">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#242A30]">
          <Sliders className="h-4 w-4 text-[#B58261]" /> Component Inspector
        </h3>

        {selectedComp ? (
          <div className="mt-3 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-[#E8E4DA] px-3 py-2">
              <div>
                <div className="font-bold text-[#242A30]">{selectedComp.label}</div>
                <div className="text-[11px] uppercase tracking-wider text-[#5B646B]">
                  {selectedComp.type} • Rot {selectedComp.rotationDeg}°
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onRotateSelected}
                  title="Rotate 90°"
                  className="rounded border border-[#C8C3B8] bg-[#F3F0E9] p-1.5 text-[#242A30] hover:bg-[#DFDCD2]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onDuplicateSelected}
                  title="Duplicate component"
                  className="rounded border border-[#C8C3B8] bg-[#F3F0E9] p-1.5 text-[#242A30] hover:bg-[#DFDCD2]"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onDeleteSelected}
                  title="Delete component"
                  className="rounded border border-[#B97C72]/60 bg-[#F3F0E9] p-1.5 text-[#8E4940] hover:bg-[#EED9D6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {(selectedComp.type === 'battery' || selectedComp.type === 'dc-supply') && (
              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Source Voltage</span>
                  <span className="font-mono font-bold">{selectedComp.voltageV.toFixed(1)} V</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={24}
                  step={0.5}
                  value={selectedComp.voltageV}
                  onChange={(e) => onUpdateSelected({ voltageV: Number(e.target.value) })}
                  className="w-full accent-[#B58261]"
                />
              </label>
            )}

            {(selectedComp.type === 'resistor' ||
              selectedComp.type === 'potentiometer' ||
              selectedComp.type === 'bulb') && (
              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Resistance</span>
                  <span className="font-mono font-bold">{selectedComp.resistanceOhm} Ω</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={1000}
                  step={5}
                  value={selectedComp.resistanceOhm}
                  onChange={(e) => onUpdateSelected({ resistanceOhm: Number(e.target.value) })}
                  className="w-full accent-[#718C9B]"
                />
              </label>
            )}

            {selectedComp.type === 'potentiometer' && (
              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Wiper Position</span>
                  <span className="font-mono font-bold">
                    {Math.round((selectedComp.wiperFraction ?? 0.5) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={selectedComp.wiperFraction ?? 0.5}
                  onChange={(e) => onUpdateSelected({ wiperFraction: Number(e.target.value) })}
                  className="w-full accent-[#718C9B]"
                />
              </label>
            )}

            {selectedComp.type === 'capacitor' && (
              <div className="space-y-2">
                <label className="block">
                  <div className="mb-1 flex justify-between font-medium">
                    <span>Capacitance</span>
                    <span className="font-mono font-bold">
                      {selectedComp.capacitanceUf ?? 1000} µF
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={5000}
                    step={100}
                    value={selectedComp.capacitanceUf ?? 1000}
                    onChange={(e) => onUpdateSelected({ capacitanceUf: Number(e.target.value) })}
                    className="w-full accent-[#718C9B]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onSwitchCapacitorMode(
                      selectedComp.discharging,
                      selectedComp.initialCapVoltageV,
                    )
                  }
                  className={cn(
                    'w-full rounded-lg py-1.5 text-xs font-bold transition-colors',
                    selectedComp.discharging
                      ? 'bg-[#B58261] text-[#1D2328]'
                      : 'bg-[#242A30] text-[#E8E4DA]',
                  )}
                >
                  {selectedComp.discharging
                    ? 'Mode: Discharging Stored V_C (Switch to Charge)'
                    : 'Mode: Charging (Switch to Discharge)'}
                </button>
              </div>
            )}

            {selectedComp.type === 'fuse' && (
              <label className="block">
                <div className="mb-1 flex justify-between font-medium">
                  <span>Max Current Rating</span>
                  <span className="font-mono font-bold">
                    {(selectedComp.fuseRatingA ?? 1.5).toFixed(2)} A
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={3}
                  step={0.1}
                  value={selectedComp.fuseRatingA ?? 1.5}
                  onChange={(e) => onUpdateSelected({ fuseRatingA: Number(e.target.value) })}
                  className="w-full accent-[#B97C72]"
                />
              </label>
            )}

            {selectedComp.type === 'switch' && (
              <button
                type="button"
                onClick={() => onToggleSwitch(selectedComp.id)}
                className={cn(
                  'w-full rounded-lg py-2 text-xs font-bold transition-colors',
                  selectedComp.closed
                    ? 'bg-[#303C36] text-[#E8E4DA]'
                    : 'bg-[#B97C72] text-[#1F252A]',
                )}
              >
                {selectedComp.closed ? 'Switch CLOSED (Click to Open)' : 'Switch OPEN (Click to Close)'}
              </button>
            )}

            {(selectedComp.type === 'ammeter' ||
              selectedComp.type === 'voltmeter' ||
              selectedComp.type === 'multimeter') && (
              <p className="rounded-lg border border-[#718C9B]/35 bg-[#E0E7EA] p-2 text-[11px] text-[#2B3D47]">
                {selectedComp.type === 'ammeter'
                  ? 'Correct Placement: Connect an Ammeter IN SERIES so loop current passes through its 10 mΩ shunt without shorting the source.'
                  : selectedComp.type === 'voltmeter'
                    ? 'Correct Placement: Connect a Voltmeter IN PARALLEL across two nodes so its 10 MΩ input reads potential difference without drawing branch current.'
                    : 'Digital Multimeter adapts resistance automatically: V mode = 10 MΩ parallel probe; A mode = 10 mΩ series current shunt; Ω mode = ΔV/I.'}
              </p>
            )}

            {selectedComp.type === 'multimeter' && (
              <div className="grid grid-cols-3 gap-1.5">
                {(['V', 'A', 'Ω'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateSelected({ multimeterMode: mode })}
                    className={cn(
                      'rounded-lg border py-1.5 font-mono text-xs font-bold',
                      (selectedComp.multimeterMode ?? 'V') === mode
                        ? 'border-[#242A30] bg-[#242A30] text-[#E8E4DA]'
                        : 'border-[#C8C3B8] bg-[#E8E4DA] text-[#242A30]',
                    )}
                  >
                    Mode: {mode}
                  </button>
                ))}
              </div>
            )}

            {result.componentResults[selectedComp.id] && (
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#D4CEC2] bg-[#E8E4DA] p-2.5 font-mono text-[11px]">
                <div>
                  <span className="text-[#5B646B]">Voltage Drop</span>
                  <div className="font-bold text-[#242A30]">
                    {Math.abs(result.componentResults[selectedComp.id].voltageDropV).toFixed(2)} V
                  </div>
                </div>
                <div>
                  <span className="text-[#5B646B]">Branch Current</span>
                  <div className="font-bold text-[#242A30]">
                    {Math.abs(result.componentResults[selectedComp.id].currentA).toFixed(3)} A
                  </div>
                </div>
                <div>
                  <span className="text-[#5B646B]">Power</span>
                  <div className="font-bold text-[#242A30]">
                    {result.componentResults[selectedComp.id].powerW.toFixed(3)} W
                  </div>
                </div>
                <div>
                  <span className="text-[#5B646B]">State</span>
                  <div className="font-bold text-[#303C36]">
                    {result.componentResults[selectedComp.id].stateSummary}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#5B646B]">
            Select any component in the Schematic or 3D workbench to inspect or modify its values.
          </p>
        )}
      </div>
    </aside>
  );
}
