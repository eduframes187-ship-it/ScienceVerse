import type { FreeComponentType, PlacedCircuitComponent } from './freeCircuitSolver';

export type LearningMode = 'free' | 'guided' | 'challenge' | 'analysis';
export type ViewMode = 'schematic' | '3d' | 'split';

export interface ToolboxItem {
  type: FreeComponentType;
  label: string;
  shortDesc: string;
  category: 'Sources' | 'Loads & Passive' | 'Control & Safety' | 'Instruments' | 'Routing';
  defaultProps: Partial<PlacedCircuitComponent>;
}

export interface RecordedRow {
  id: string;
  label: string;
  status: string;
  sourceCurrentA: number;
  powerW: number;
  reqOhm: string;
}

export const TOOLBOX_ITEMS: ToolboxItem[] = [
  {
    type: 'battery',
    label: 'DC Battery',
    shortDesc: '9 V cell',
    category: 'Sources',
    defaultProps: { voltageV: 9, resistanceOhm: 0.25 },
  },
  {
    type: 'dc-supply',
    label: 'Adjustable Supply',
    shortDesc: '0–24 V bench',
    category: 'Sources',
    defaultProps: { voltageV: 12, resistanceOhm: 0.1 },
  },
  {
    type: 'resistor',
    label: 'Resistor',
    shortDesc: '100 Ω standard',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 100 },
  },
  {
    type: 'potentiometer',
    label: 'Variable Resistor',
    shortDesc: 'Adjustable wiper',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 500, wiperFraction: 0.5 },
  },
  {
    type: 'led',
    label: 'LED',
    shortDesc: '2.0 V forward drop',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 25 },
  },
  {
    type: 'bulb',
    label: 'Lamp Bulb',
    shortDesc: 'Incandescent load',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 60 },
  },
  {
    type: 'capacitor',
    label: 'Capacitor',
    shortDesc: '1000 µF RC transient',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 0, capacitanceUf: 1000 },
  },
  {
    type: 'diode',
    label: 'Silicon Diode',
    shortDesc: '0.7 V one-way valve',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 2 },
  },
  {
    type: 'transistor',
    label: 'NPN Transistor',
    shortDesc: '3-pin B/C/E active switch',
    category: 'Loads & Passive',
    defaultProps: { resistanceOhm: 30 },
  },
  {
    type: 'switch',
    label: 'SPST Switch',
    shortDesc: 'Open / Close branch',
    category: 'Control & Safety',
    defaultProps: { closed: true, resistanceOhm: 0.02 },
  },
  {
    type: 'fuse',
    label: 'Protection Fuse',
    shortDesc: 'Melts above 1.5 A',
    category: 'Control & Safety',
    defaultProps: { fuseRatingA: 1.5, resistanceOhm: 0.05 },
  },
  {
    type: 'ammeter',
    label: 'Ammeter (Series)',
    shortDesc: 'Measures Current (A)',
    category: 'Instruments',
    defaultProps: { resistanceOhm: 0.05 },
  },
  {
    type: 'voltmeter',
    label: 'Voltmeter (Parallel)',
    shortDesc: 'Measures Voltage (V)',
    category: 'Instruments',
    defaultProps: { resistanceOhm: 1_000_000 },
  },
  {
    type: 'multimeter',
    label: 'Digital Multimeter',
    shortDesc: 'V / A / Ω probe',
    category: 'Instruments',
    defaultProps: { multimeterMode: 'V', resistanceOhm: 1_000_000 },
  },
  {
    type: 'junction',
    label: 'Branch Junction',
    shortDesc: 'Split / Merge nodes',
    category: 'Routing',
    defaultProps: { resistanceOhm: 0.005 },
  },
  {
    type: 'ground',
    label: 'Ground Reference',
    shortDesc: '0 V reference node',
    category: 'Routing',
    defaultProps: { resistanceOhm: 0 },
  },
];

export function buildCircuitAnalysisSeries(
  components: PlacedCircuitComponent[],
  totalSourceCurrentA: number,
): Array<{ t: number; vC: number; pW: number }> {
  const pts: Array<{ t: number; vC: number; pW: number }> = [];
  const cap = components.find((c) => c.type === 'capacitor');
  const src = components.find((c) => c.type === 'battery' || c.type === 'dc-supply');
  const totalR = Math.max(
    10,
    components
      .filter((c) => c.type === 'resistor' || c.type === 'bulb' || c.type === 'potentiometer')
      .reduce((acc, c) => acc + c.resistanceOhm, 0) || 100,
  );
  const vSupply = src?.voltageV ?? cap?.initialCapVoltageV ?? 9;
  const cFarads = (cap?.capacitanceUf ?? 1000) * 1e-6;
  const tau = Math.max(0.05, totalR * cFarads);

  for (let i = 0; i <= 10; i += 1) {
    const t = +(i * 0.25).toFixed(2);
    const vC = cap
      ? cap.discharging
        ? +(vSupply * Math.exp(-t / tau)).toFixed(2)
        : +(vSupply * (1 - Math.exp(-t / tau))).toFixed(2)
      : vSupply;
    const iT = cap ? (vSupply / totalR) * Math.exp(-t / tau) : totalSourceCurrentA;
    pts.push({ t, vC, pW: +(vSupply * iT).toFixed(2) });
  }
  return pts;
}
