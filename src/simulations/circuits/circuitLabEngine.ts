export type LabTopology = 'series' | 'parallel' | 'mixed';

export type LabComponentType =
  | 'resistor'
  | 'led'
  | 'bulb'
  | 'capacitor'
  | 'diode'
  | 'transistor'
  | 'wire';

export interface WorkbenchComponent {
  id: string;
  type: LabComponentType;
  label: string;
  resistanceOhm: number;
  capacitanceUf?: number; // for capacitor
  branch: 'main' | 'branch-a' | 'branch-b'; // used in mixed topology ('main' is in series with branch-a || branch-b)
  forwardBiased: boolean;
  betaGain?: number; // for NPN transistor educational switching
  slotIndex: number;
}

export interface CircuitLabInput {
  supplyVoltageV: number;
  switchClosed: boolean;
  topology: LabTopology;
  sourceMode: 'dc-supply' | 'battery' | 'function-gen';
  waveform: 'dc' | 'sine' | 'square';
  frequencyHz: number;
  elapsedSeconds: number;
  rcDischarging: boolean;
  components: WorkbenchComponent[];
}

export interface ComponentTelemetry {
  id: string;
  label: string;
  type: LabComponentType;
  branch: 'main' | 'branch-a' | 'branch-b';
  voltageDropV: number;
  currentA: number;
  powerW: number;
  active: boolean;
  stateNote: string;
}

export interface CircuitLabResult {
  status: 'conducting' | 'open-circuit' | 'short-circuit' | 'reverse-blocked' | 'capacitor-steady';
  totalCurrentA: number;
  equivalentResistanceOhm: number | null;
  totalPowerW: number;
  branchACurrentA: number;
  branchBCurrentA: number;
  kclErrorA: number; // |I_total - (I_a + I_b)|
  kvlSumV: number; // V_source - sum(drops)
  capacitorVoltageV: number;
  tauSeconds: number | null;
  warnings: string[];
  explanation: string;
  components: ComponentTelemetry[];
}

export interface CircuitExperimentPreset {
  id: string;
  number: number;
  title: string;
  concept: string;
  objective: string;
  instructions: string[];
  topology: LabTopology;
  supplyVoltageV: number;
  switchClosed: boolean;
  rcDischarging?: boolean;
  components: WorkbenchComponent[];
}

const LED_DROP_V = 2.0;
const SI_DIODE_DROP_V = 0.7;

export const CIRCUIT_EXPERIMENTS: CircuitExperimentPreset[] = [
  {
    id: 'ohms-law',
    number: 1,
    title: "Ohm's Law Verification",
    concept: 'Linear relationship V = I × R at constant resistance',
    objective: 'Vary DC supply voltage (2–12 V) across a fixed 100 Ω resistor and record I vs. V.',
    instructions: [
      'Ensure switch is Closed and supply is set to 6 V across R1 (100 Ω).',
      'Record voltage and ammeter current into the Results Table.',
      'Step voltage to 9 V and 12 V to confirm the linear V–I graph slope equals 1/R.',
    ],
    topology: 'series',
    supplyVoltageV: 6,
    switchClosed: true,
    components: [
      { id: 'exp1-r1', type: 'resistor', label: 'Precision R1', resistanceOhm: 100, branch: 'main', forwardBiased: true, slotIndex: 0 },
    ],
  },
  {
    id: 'series-resistance',
    number: 2,
    title: 'Series Resistance (R_eq = R1 + R2)',
    concept: 'Identical current traverses each component; voltages add',
    objective: 'Measure equivalent resistance and shared current across series resistors.',
    instructions: [
      'Observe 100 Ω and 200 Ω resistors chained in Series at 9 V.',
      'Confirm total current equals 9 V / 300 Ω = 0.030 A (30 mA).',
      'Check individual drops: 3.0 V across R1 and 6.0 V across R2.',
    ],
    topology: 'series',
    supplyVoltageV: 9,
    switchClosed: true,
    components: [
      { id: 'exp2-r1', type: 'resistor', label: 'R1 (100 Ω)', resistanceOhm: 100, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp2-r2', type: 'resistor', label: 'R2 (200 Ω)', resistanceOhm: 200, branch: 'main', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'parallel-resistance',
    number: 3,
    title: 'Parallel Resistance (1/R_eq)',
    concept: 'Equal branch voltage; currents sum while total R_eq decreases',
    objective: 'Verify reciprocal resistance 1/R_eq = 1/R1 + 1/R2.',
    instructions: [
      'Inspect two equal 120 Ω branches fed by 12 V in Parallel.',
      'Observe R_eq drops to 60 Ω, drawing 0.200 A total (0.100 A per branch).',
    ],
    topology: 'parallel',
    supplyVoltageV: 12,
    switchClosed: true,
    components: [
      { id: 'exp3-r1', type: 'resistor', label: 'Branch A (120 Ω)', resistanceOhm: 120, branch: 'branch-a', forwardBiased: true, slotIndex: 0 },
      { id: 'exp3-r2', type: 'resistor', label: 'Branch B (120 Ω)', resistanceOhm: 120, branch: 'branch-b', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'mixed-circuits',
    number: 4,
    title: 'Mixed Series–Parallel Network',
    concept: 'Combine series trunk R_main with parallel branches R_A || R_B',
    objective: 'Analyze combined series-parallel voltage split and branch currents.',
    instructions: [
      '100 Ω main trunk connects in series with a parallel pair (200 Ω || 200 Ω = 100 Ω).',
      'Total R_eq = 200 Ω → at 10 V, total I = 0.050 A splitting equally (0.025 A each).',
    ],
    topology: 'mixed',
    supplyVoltageV: 10,
    switchClosed: true,
    components: [
      { id: 'exp4-m', type: 'resistor', label: 'Main Trunk R1', resistanceOhm: 100, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp4-a', type: 'resistor', label: 'Parallel R_A', resistanceOhm: 200, branch: 'branch-a', forwardBiased: true, slotIndex: 1 },
      { id: 'exp4-b', type: 'resistor', label: 'Parallel R_B', resistanceOhm: 200, branch: 'branch-b', forwardBiased: true, slotIndex: 2 },
    ],
  },
  {
    id: 'kcl',
    number: 5,
    title: "Kirchhoff's Current Law (KCL)",
    concept: 'Current entering a breadboard junction equals current leaving branches',
    objective: 'Verify I_total = I_branchA + I_branchB with asymmetric branch loads.',
    instructions: [
      'Compare asymmetric parallel branches: 100 Ω and 300 Ω at 12 V.',
      'Check KCL balance: 0.120 A + 0.040 A = 0.160 A (error = 0.000 A).',
    ],
    topology: 'parallel',
    supplyVoltageV: 12,
    switchClosed: true,
    components: [
      { id: 'exp5-a', type: 'resistor', label: 'Branch A (100 Ω)', resistanceOhm: 100, branch: 'branch-a', forwardBiased: true, slotIndex: 0 },
      { id: 'exp5-b', type: 'bulb', label: 'Lamp B (300 Ω)', resistanceOhm: 300, branch: 'branch-b', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'kvl',
    number: 6,
    title: "Kirchhoff's Voltage Law (KVL)",
    concept: 'Algebraic sum of potential rises and drops around any closed loop = 0 V',
    objective: 'Confirm V_supply = V_R1 + V_Bulb + V_R2 around a series loop.',
    instructions: [
      'Inspect three loads at 12 V total: 100 Ω, 200 Ω Bulb, and 300 Ω.',
      'Notice individual voltage drops (2 V + 4 V + 6 V) sum strictly to 12.0 V.',
    ],
    topology: 'series',
    supplyVoltageV: 12,
    switchClosed: true,
    components: [
      { id: 'exp6-1', type: 'resistor', label: 'R1 (100 Ω)', resistanceOhm: 100, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp6-2', type: 'bulb', label: 'Bulb (200 Ω)', resistanceOhm: 200, branch: 'main', forwardBiased: true, slotIndex: 1 },
      { id: 'exp6-3', type: 'resistor', label: 'R2 (300 Ω)', resistanceOhm: 300, branch: 'main', forwardBiased: true, slotIndex: 2 },
    ],
  },
  {
    id: 'voltage-divider',
    number: 7,
    title: 'Precision Voltage Divider',
    concept: 'V_out = V_in × R2 / (R1 + R2)',
    objective: 'Scale a 10 V supply down cleanly to 3.33 V across R_bottom.',
    instructions: [
      'R_top (1000 Ω) feeds R_bottom (500 Ω) in series at 10 V.',
      'Read V_out = 10 × 500 / 1500 = 3.33 V across R_bottom.',
    ],
    topology: 'series',
    supplyVoltageV: 10,
    switchClosed: true,
    components: [
      { id: 'exp7-r1', type: 'resistor', label: 'R_top (1 kΩ)', resistanceOhm: 1000, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp7-r2', type: 'resistor', label: 'R_bottom (500 Ω)', resistanceOhm: 500, branch: 'main', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'led-circuit',
    number: 8,
    title: 'Forward & Reverse LED Circuit',
    concept: 'LED requires ~2.0 V forward threshold + series current-limiting resistor',
    objective: 'Test safe LED illumination and reverse-bias diode blocking.',
    instructions: [
      'Observe Red LED (2.0 V drop) paired with 330 Ω limiting resistor at 5 V (I ≈ 9.1 mA).',
      'Toggle LED orientation to Reverse Bias to watch current drop to 0 A.',
    ],
    topology: 'series',
    supplyVoltageV: 5,
    switchClosed: true,
    components: [
      { id: 'exp8-r', type: 'resistor', label: 'Limit R (330 Ω)', resistanceOhm: 330, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp8-led', type: 'led', label: 'Signal LED', resistanceOhm: 20, branch: 'main', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'capacitor-charging',
    number: 9,
    title: 'RC Capacitor Charging (τ = R × C)',
    concept: 'Exponential charging V_C(t) = V₀(1 - e^(-t/RC)) toward DC steady state',
    objective: 'Observe transient charging current decay and voltage reaching 63.2% at t = τ.',
    instructions: [
      'With R = 1000 Ω and C = 1000 µF, time constant τ = 1.00 s.',
      'Press Replay / Step Time to watch V_C rise asymptotically toward 9 V while current decays to 0 A.',
    ],
    topology: 'series',
    supplyVoltageV: 9,
    switchClosed: true,
    rcDischarging: false,
    components: [
      { id: 'exp9-r', type: 'resistor', label: 'Charge R (1 kΩ)', resistanceOhm: 1000, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp9-c', type: 'capacitor', label: 'Electrolytic C', resistanceOhm: 0, capacitanceUf: 1000, branch: 'main', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'capacitor-discharging',
    number: 10,
    title: 'RC Capacitor Discharging',
    concept: 'Exponential discharge V_C(t) = V₀ e^(-t/RC) through load resistor',
    objective: 'Observe stored capacitor voltage decaying to 36.8% V₀ after one τ = RC.',
    instructions: [
      'Discharge mode drains pre-charged C (9 V initial) across 1000 Ω.',
      'Watch V_C drop exponentially on the live RC trace.',
    ],
    topology: 'series',
    supplyVoltageV: 9,
    switchClosed: true,
    rcDischarging: true,
    components: [
      { id: 'exp10-r', type: 'resistor', label: 'Bleed R (1 kΩ)', resistanceOhm: 1000, branch: 'main', forwardBiased: true, slotIndex: 0 },
      { id: 'exp10-c', type: 'capacitor', label: 'Stored C (1000 µF)', resistanceOhm: 0, capacitanceUf: 1000, branch: 'main', forwardBiased: true, slotIndex: 1 },
    ],
  },
  {
    id: 'electrical-power',
    number: 11,
    title: 'Electrical Power & Joule Heating',
    concept: 'P = V × I = I²R — brightness & thermal dissipation track P',
    objective: 'Compare filament bulb power across varying voltages and resistances.',
    instructions: [
      'Observe Incandescent Bulb (30 Ω) driven at 6 V (P = 1.20 W).',
      'Raise supply to 12 V and verify power quadruples to 4.80 W!',
    ],
    topology: 'series',
    supplyVoltageV: 6,
    switchClosed: true,
    components: [
      { id: 'exp11-b', type: 'bulb', label: 'Tungsten Bulb (30 Ω)', resistanceOhm: 30, branch: 'main', forwardBiased: true, slotIndex: 0 },
    ],
  },
  {
    id: 'short-open-faults',
    number: 12,
    title: 'Short-Circuit & Open-Circuit Fault Lab',
    concept: 'Zero-resistance short causes dangerous current surge; open loop yields I = 0 A',
    objective: 'Detect zero-resistance short faults safely without damaging real hardware.',
    instructions: [
      'Currently a direct Jumper Wire closes the supply with negligible resistance — triggering Short-Circuit Protection!',
      'Insert a 100 Ω resistor or open the switch to restore safe operating current.',
    ],
    topology: 'series',
    supplyVoltageV: 9,
    switchClosed: true,
    components: [
      { id: 'exp12-w', type: 'wire', label: 'Direct Short Jumper', resistanceOhm: 0.1, branch: 'main', forwardBiased: true, slotIndex: 0 },
    ],
  },
];

function effectiveElementDropV(c: WorkbenchComponent): number {
  if (c.type === 'led') return LED_DROP_V;
  if (c.type === 'diode') return SI_DIODE_DROP_V;
  if (c.type === 'transistor') return 0.7; // BJT Vbe / Vce(sat) simplified educational threshold
  return 0;
}

export function solveMixedCircuitLab(input: CircuitLabInput): CircuitLabResult {
  const { supplyVoltageV, switchClosed, topology, components, elapsedSeconds, rcDischarging } = input;
  const warnings: string[] = [];

  if (components.length === 0) {
    return {
      status: 'open-circuit',
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      branchACurrentA: 0,
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: 0,
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings: ['Open breadboard: add at least one component from the Toolbox to close the circuit loop.'],
      explanation: 'No conductive path bridges the power rails.',
      components: [],
    };
  }

  if (!switchClosed && !rcDischarging) {
    return {
      status: 'open-circuit',
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      branchACurrentA: 0,
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: 0,
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings: ['Open Circuit: SPST knife switch is Open (I = 0.000 A).'],
      explanation: 'Closing the switch completes the conducting loop from the positive terminal to ground.',
      components: components.map((c) => ({
        id: c.id,
        label: c.label,
        type: c.type,
        branch: c.branch,
        voltageDropV: 0,
        currentA: 0,
        powerW: 0,
        active: false,
        stateNote: 'Open Loop',
      })),
    };
  }

  // Handle RC transient charging / discharging if capacitor exists in series circuit
  const capComp = components.find((c) => c.type === 'capacitor');
  if (capComp && topology === 'series') {
    const rSeries = components
      .filter((c) => c.type !== 'capacitor')
      .reduce((acc, c) => acc + Math.max(1, c.resistanceOhm), 0);
    const rEff = Math.max(10, rSeries);
    const capF = (capComp.capacitanceUf ?? 1000) * 1e-6;
    const tau = rEff * capF;
    const t = Math.max(0, elapsedSeconds);
    const vCap = rcDischarging
      ? supplyVoltageV * Math.exp(-t / tau)
      : supplyVoltageV * (1 - Math.exp(-t / tau));
    const currentA = rcDischarging
      ? (supplyVoltageV / rEff) * Math.exp(-t / tau)
      : Math.max(0, (supplyVoltageV - vCap) / rEff);
    const isSteady = t > 5 * tau;

    if (isSteady) {
      warnings.push('Capacitor reached >99.3% equilibrium (t > 5τ): DC steady current ≈ 0 A.');
    }

    return {
      status: isSteady ? 'capacitor-steady' : 'conducting',
      totalCurrentA: Number(currentA.toFixed(4)),
      equivalentResistanceOhm: Number(rEff.toFixed(2)),
      totalPowerW: Number((currentA * currentA * rEff).toFixed(4)),
      branchACurrentA: Number(currentA.toFixed(4)),
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: Number((rcDischarging ? vCap - currentA * rEff : supplyVoltageV - vCap - currentA * rEff).toFixed(3)),
      capacitorVoltageV: Number(vCap.toFixed(3)),
      tauSeconds: Number(tau.toFixed(3)),
      warnings,
      explanation: rcDischarging
        ? `RC Discharge (τ = ${tau.toFixed(2)} s): V_C(t) decays exponentially as energy dissipates across R.`
        : `RC Charge (τ = ${tau.toFixed(2)} s): V_C(t) approaches ${supplyVoltageV} V asymptotically while current decays.`,
      components: components.map((c) => ({
        id: c.id,
        label: c.label,
        type: c.type,
        branch: c.branch,
        voltageDropV: Number((c.type === 'capacitor' ? vCap : currentA * Math.max(1, c.resistanceOhm)).toFixed(3)),
        currentA: Number(currentA.toFixed(4)),
        powerW: Number((c.type === 'capacitor' ? 0 : currentA * currentA * Math.max(1, c.resistanceOhm)).toFixed(4)),
        active: currentA > 0.0002,
        stateNote: c.type === 'capacitor' ? `V_C = ${vCap.toFixed(2)} V` : 'Charging/Bleed Load',
      })),
    };
  }

  // Check reverse-biased semiconductor in series path
  const hasReverseBlocked = components.some(
    (c) => (c.type === 'led' || c.type === 'diode') && !c.forwardBiased,
  );
  if (topology === 'series' && hasReverseBlocked) {
    warnings.push('Reverse-biased LED/Diode blocks current completely (I = 0 A).');
    return {
      status: 'reverse-blocked',
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      branchACurrentA: 0,
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: 0,
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings,
      explanation: 'Flip the LED/Diode forward (anode toward + rail) to allow charge carriers across the PN junction.',
      components: components.map((c) => ({
        id: c.id,
        label: c.label,
        type: c.type,
        branch: c.branch,
        voltageDropV: !c.forwardBiased ? supplyVoltageV : 0,
        currentA: 0,
        powerW: 0,
        active: false,
        stateNote: !c.forwardBiased ? 'Reverse Blocked' : 'Waiting',
      })),
    };
  }

  if (topology === 'series') {
    const fixedDrop = components.reduce((acc, c) => acc + effectiveElementDropV(c), 0);
    const totalR = components.reduce((acc, c) => acc + Math.max(0.05, c.resistanceOhm), 0);

    if (totalR < 0.8 && fixedDrop < 0.2) {
      warnings.push('SHORT CIRCUIT DETECTED: Total load resistance < 0.8 Ω! Virtual overcurrent breaker tripped.');
      return {
        status: 'short-circuit',
        totalCurrentA: 0,
        equivalentResistanceOhm: Number(totalR.toFixed(2)),
        totalPowerW: 0,
        branchACurrentA: 0,
        branchBCurrentA: 0,
        kclErrorA: 0,
        kvlSumV: 0,
        capacitorVoltageV: 0,
        tauSeconds: null,
        warnings,
        explanation: 'A zero-resistance path directly shorts the DC power supply. Insert a limiting resistor to restore safe current.',
        components: components.map((c) => ({
          id: c.id,
          label: c.label,
          type: c.type,
          branch: c.branch,
          voltageDropV: 0,
          currentA: 0,
          powerW: 0,
          active: false,
          stateNote: 'Short Fault Tripped',
        })),
      };
    }

    if (supplyVoltageV < fixedDrop) {
      warnings.push(`Supply (${supplyVoltageV} V) is below semiconductor forward threshold (${fixedDrop.toFixed(1)} V).`);
    }

    const netV = Math.max(0, supplyVoltageV - fixedDrop);
    const totalI = netV / Math.max(0.5, totalR);
    const telemetry = components.map((c) => {
      const vDrop = effectiveElementDropV(c) + totalI * Math.max(0.05, c.resistanceOhm);
      const p = vDrop * totalI;
      return {
        id: c.id,
        label: c.label,
        type: c.type,
        branch: c.branch,
        voltageDropV: Number(vDrop.toFixed(3)),
        currentA: Number(totalI.toFixed(4)),
        powerW: Number(p.toFixed(4)),
        active: totalI > 0.0005,
        stateNote: c.type === 'led' || c.type === 'bulb' ? (totalI > 0.002 ? 'Illuminated' : 'Dim') : 'Conducting',
      };
    });

    const sumV = telemetry.reduce((a, b) => a + b.voltageDropV, 0);
    return {
      status: 'conducting',
      totalCurrentA: Number(totalI.toFixed(4)),
      equivalentResistanceOhm: Number(totalR.toFixed(2)),
      totalPowerW: Number((supplyVoltageV * totalI).toFixed(4)),
      branchACurrentA: Number(totalI.toFixed(4)),
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: Number((supplyVoltageV - sumV).toFixed(3)),
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings,
      explanation: `Series loop shares I = ${totalI.toFixed(3)} A; component voltage drops sum to ${sumV.toFixed(2)} V (KVL = 0).`,
      components: telemetry,
    };
  }

  // Parallel or Mixed Series–Parallel Network
  const mainGroup = topology === 'mixed' ? components.filter((c) => c.branch === 'main') : [];
  const branchAGroup = components.filter((c) => c.branch === 'branch-a');
  const branchBGroup = components.filter((c) => c.branch === 'branch-b');

  // If user added parallel components without splitting branches explicitly, assign alternating slots cleanly
  const effectiveA =
    branchAGroup.length > 0
      ? branchAGroup
      : components.filter((c, i) => (topology === 'parallel' || c.branch !== 'main') && i % 2 === 0);
  const effectiveB =
    branchBGroup.length > 0
      ? branchBGroup
      : components.filter((c, i) => (topology === 'parallel' || c.branch !== 'main') && i % 2 === 1);

  const branchResist = (list: WorkbenchComponent[]) => {
    if (list.length === 0) return Infinity;
    if (list.some((c) => (c.type === 'led' || c.type === 'diode') && !c.forwardBiased)) return Infinity;
    return list.reduce((acc, c) => acc + Math.max(0.5, c.resistanceOhm), 0);
  };

  const rMain = mainGroup.reduce((acc, c) => acc + Math.max(0.5, c.resistanceOhm), 0);
  const rA = branchResist(effectiveA);
  const rB = branchResist(effectiveB);
  const rParallel =
    Number.isFinite(rA) && Number.isFinite(rB)
      ? (rA * rB) / (rA + rB)
      : Number.isFinite(rA)
      ? rA
      : Number.isFinite(rB)
      ? rB
      : Infinity;

  if (!Number.isFinite(rParallel) && mainGroup.length === 0) {
    warnings.push('No active parallel branches conducted (open or reverse-biased).');
    return {
      status: 'open-circuit',
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      branchACurrentA: 0,
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: 0,
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings,
      explanation: 'At least one conductive branch must be closed.',
      components: [],
    };
  }

  const rEq = rMain + (Number.isFinite(rParallel) ? rParallel : 0);
  if (rEq < 0.8) {
    warnings.push('SHORT CIRCUIT DETECTED in parallel branch! Overcurrent protection active.');
    return {
      status: 'short-circuit',
      totalCurrentA: 0,
      equivalentResistanceOhm: Number(rEq.toFixed(2)),
      totalPowerW: 0,
      branchACurrentA: 0,
      branchBCurrentA: 0,
      kclErrorA: 0,
      kvlSumV: 0,
      capacitorVoltageV: 0,
      tauSeconds: null,
      warnings,
      explanation: 'Parallel short circuit detected.',
      components: [],
    };
  }

  const totalI = supplyVoltageV / rEq;
  const vMainDrop = totalI * rMain;
  const vParallel = Math.max(0, supplyVoltageV - vMainDrop);
  const iA = Number.isFinite(rA) ? vParallel / rA : 0;
  const iB = Number.isFinite(rB) ? vParallel / rB : 0;

  const telemetry: ComponentTelemetry[] = components.map((c) => {
    const isMain = topology === 'mixed' && c.branch === 'main';
    const isA = effectiveA.some((item) => item.id === c.id);
    const cCurrent = isMain ? totalI : isA ? iA : iB;
    const cDrop = cCurrent * Math.max(0.5, c.resistanceOhm);
    return {
      id: c.id,
      label: c.label,
      type: c.type,
      branch: c.branch,
      voltageDropV: Number(cDrop.toFixed(3)),
      currentA: Number(cCurrent.toFixed(4)),
      powerW: Number((cDrop * cCurrent).toFixed(4)),
      active: cCurrent > 0.0005,
      stateNote: isMain ? 'Main Series Trunk' : isA ? 'Branch A' : 'Branch B',
    };
  });

  return {
    status: 'conducting',
    totalCurrentA: Number(totalI.toFixed(4)),
    equivalentResistanceOhm: Number(rEq.toFixed(2)),
    totalPowerW: Number((supplyVoltageV * totalI).toFixed(4)),
    branchACurrentA: Number(iA.toFixed(4)),
    branchBCurrentA: Number(iB.toFixed(4)),
    kclErrorA: Number(Math.abs(totalI - (iA + iB)).toFixed(5)),
    kvlSumV: Number((supplyVoltageV - vMainDrop - vParallel).toFixed(4)),
    capacitorVoltageV: 0,
    tauSeconds: null,
    warnings,
    explanation: `R_eq = ${rEq.toFixed(2)} Ω | KCL node balance: I_total (${totalI.toFixed(3)} A) = I_A (${iA.toFixed(3)} A) + I_B (${iB.toFixed(3)} A).`,
    components: telemetry,
  };
}
