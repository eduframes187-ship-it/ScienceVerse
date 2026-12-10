export type FreeComponentType =
  | 'battery'
  | 'dc-supply'
  | 'resistor'
  | 'potentiometer'
  | 'led'
  | 'bulb'
  | 'switch'
  | 'capacitor'
  | 'diode'
  | 'transistor'
  | 'ammeter'
  | 'voltmeter'
  | 'multimeter'
  | 'ground'
  | 'junction'
  | 'fuse';

export interface PlacedCircuitComponent {
  id: string;
  type: FreeComponentType;
  label: string;
  x: number; // workspace coords 40..860
  y: number; // workspace coords 40..440
  rotationDeg: 0 | 90 | 180 | 270;
  voltageV: number; // for battery / dc-supply
  resistanceOhm: number; // for resistor, potentiometer total, bulb, fuse intact
  wiperFraction?: number; // 0.05..0.95 for potentiometer / variable resistor
  capacitanceUf?: number; // for capacitor
  initialCapVoltageV?: number; // initial voltage when discharging
  discharging?: boolean; // when true, capacitor discharges stored charge into attached loop
  closed?: boolean; // for switch
  fuseRatingA?: number; // for fuse
  multimeterMode?: 'V' | 'A' | 'Ω';
}

export interface CircuitWire {
  id: string;
  fromCompId: string;
  fromTerm: number; // 0, 1, or 2
  toCompId: string;
  toTerm: number; // 0, 1, or 2
}

export interface TerminalPoint {
  compId: string;
  termIndex: number;
  name: string;
  x: number;
  y: number;
}

export interface ComponentSolveTelemetry {
  id: string;
  label: string;
  type: FreeComponentType;
  nodeV0: number;
  nodeV1: number;
  nodeV2?: number;
  voltageDropV: number;
  currentA: number; // positive = from terminal 0 -> terminal 1 (or collector current for BJT)
  powerW: number;
  energyJ: number;
  active: boolean;
  fuseBlown?: boolean;
  stateSummary: string;
}

export interface WireTelemetry {
  id: string;
  netRoot: string;
  netVoltageV: number;
  currentA: number;
  active: boolean;
}

export interface FreeCircuitSolveResult {
  status: 'solved' | 'open-circuit' | 'short-circuit' | 'fuse-blown' | 'empty';
  totalSourceCurrentA: number;
  totalSourcePowerW: number;
  totalEnergyJ: number;
  equivalentResistanceOhm: number | null;
  kclMaxErrorA: number;
  kvlSampleResidualV: number;
  hasGroundRef: boolean;
  warnings: string[];
  explanation: string;
  netVoltages: Record<string, number>; // key = `${compId}:${termIndex}` -> Volts
  terminalNets: Record<string, string>; // key = `${compId}:${termIndex}` -> canonical union-find net root
  componentResults: Record<string, ComponentSolveTelemetry>;
  wireResults: Record<string, WireTelemetry>;
}

/**
 * Computes exact terminal world coordinates accounting for component rotation.
 * Supports 1-pin (ground/junction), 2-pin, and true 3-pin (potentiometer & NPN transistor) parts.
 */
export function getComponentTerminals(comp: PlacedCircuitComponent): TerminalPoint[] {
  const rad = (comp.rotationDeg * Math.PI) / 180;
  const rot = (dx: number, dy: number): [number, number] => [
    Math.round(comp.x + dx * Math.cos(rad) - dy * Math.sin(rad)),
    Math.round(comp.y + dx * Math.sin(rad) + dy * Math.cos(rad)),
  ];

  if (comp.type === 'ground') {
    const [gx, gy] = rot(0, -18);
    return [{ compId: comp.id, termIndex: 0, name: 'GND', x: gx, y: gy }];
  }
  if (comp.type === 'junction') {
    return [{ compId: comp.id, termIndex: 0, name: 'Node', x: comp.x, y: comp.y }];
  }
  if (comp.type === 'potentiometer') {
    const [x0, y0] = rot(-36, 0);
    const [x1, y1] = rot(36, 0);
    const [xw, yw] = rot(0, -24);
    return [
      { compId: comp.id, termIndex: 0, name: 'T1', x: x0, y: y0 },
      { compId: comp.id, termIndex: 1, name: 'T2', x: x1, y: y1 },
      { compId: comp.id, termIndex: 2, name: 'W (Wiper)', x: xw, y: yw },
    ];
  }
  if (comp.type === 'transistor') {
    const [xc, yc] = rot(26, -24);
    const [xe, ye] = rot(26, 24);
    const [xb, yb] = rot(-34, 0);
    return [
      { compId: comp.id, termIndex: 0, name: 'C (Collector)', x: xc, y: yc },
      { compId: comp.id, termIndex: 1, name: 'E (Emitter)', x: xe, y: ye },
      { compId: comp.id, termIndex: 2, name: 'B (Base)', x: xb, y: yb },
    ];
  }

  const [x0, y0] = rot(-36, 0);
  const [x1, y1] = rot(36, 0);
  const t0Name =
    comp.type === 'battery' || comp.type === 'dc-supply'
      ? '+'
      : comp.type === 'led' || comp.type === 'diode'
        ? 'A (+)'
        : 'T1';
  const t1Name =
    comp.type === 'battery' || comp.type === 'dc-supply'
      ? '-'
      : comp.type === 'led' || comp.type === 'diode'
        ? 'K (-)'
        : 'T2';

  return [
    { compId: comp.id, termIndex: 0, name: t0Name, x: x0, y: y0 },
    { compId: comp.id, termIndex: 1, name: t1Name, x: x1, y: y1 },
  ];
}

/**
 * Standard partial-pivoted Gaussian Elimination for dense Ax = z systems.
 */
function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  if (n === 0) return [];
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-12) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const piv = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / piv;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    x[i] = sum / M[i][i];
  }
  return x;
}

/**
 * Full Modified Nodal Analysis (MNA) Matrix Solver for arbitrary user-constructed circuits.
 * Supports arbitrary Series, Parallel, Bridges, Mixed topologies, Multiple Sources, Grounding,
 * 3-Pin Potentiometers (Rheostat + Voltage Divider), 3-Pin NPN BJT Active Switching,
 * Non-linear LEDs/Diodes, Capacitors (RC Charging & Discharging), Fuses, Ammeters & Voltmeters.
 */
export function solveFreePlacementCircuit(params: {
  components: PlacedCircuitComponent[];
  wires: CircuitWire[];
  elapsedSeconds: number;
  durationForEnergySec?: number;
}): FreeCircuitSolveResult {
  const { components, wires, elapsedSeconds, durationForEnergySec = 10 } = params;
  const warnings: string[] = [];

  if (components.length === 0) {
    return {
      status: 'empty',
      totalSourceCurrentA: 0,
      totalSourcePowerW: 0,
      totalEnergyJ: 0,
      equivalentResistanceOhm: null,
      kclMaxErrorA: 0,
      kvlSampleResidualV: 0,
      hasGroundRef: false,
      warnings: ['Workspace is empty. Drag a Battery / DC Supply, Load, and Wires onto the canvas.'],
      explanation: 'Add components from the Toolbox and wire their terminals.',
      netVoltages: {},
      terminalNets: {},
      componentResults: {},
      wireResults: {},
    };
  }

  // Track which terminal keys actually have an external wire attached (useful for 3-pin potentiometer rheostat vs divider)
  const wiredKeys = new Set<string>();
  const keyOf = (cid: string, tidx: number) => `${cid}:${tidx}`;
  for (const w of wires) {
    wiredKeys.add(keyOf(w.fromCompId, w.fromTerm));
    wiredKeys.add(keyOf(w.toCompId, w.toTerm));
  }

  // 1. Disjoint-Set (Union-Find) over all `(compId:termIndex)` keys
  const parent = new Map<string, string>();
  for (const c of components) {
    for (const t of getComponentTerminals(c)) {
      const k = keyOf(c.id, t.termIndex);
      parent.set(k, k);
    }
  }

  const find = (k: string): string => {
    let cur = k;
    let guard = 0;
    while (parent.has(cur) && parent.get(cur) !== cur && guard++ < 500) {
      cur = parent.get(cur)!;
    }
    return cur;
  };
  const union = (a: string, b: string) => {
    if (!parent.has(a) || !parent.has(b)) return;
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  for (const w of wires) {
    union(keyOf(w.fromCompId, w.fromTerm), keyOf(w.toCompId, w.toTerm));
  }

  const groundComps = components.filter((c) => c.type === 'ground');
  const sources = components.filter((c) => c.type === 'battery' || c.type === 'dc-supply');
  const dischargingCaps = components.filter((c) => c.type === 'capacitor' && c.discharging);

  let groundRoot: string | null = null;
  if (groundComps.length > 0) {
    groundRoot = find(keyOf(groundComps[0].id, 0));
  } else if (sources.length > 0) {
    groundRoot = find(keyOf(sources[0].id, 1));
    warnings.push('No explicit Ground component placed — using first power source (-) terminal as 0 V reference.');
  } else if (dischargingCaps.length > 0) {
    groundRoot = find(keyOf(dischargingCaps[0].id, 1));
  }

  if (!groundRoot || (sources.length === 0 && dischargingCaps.length === 0)) {
    const emptyComps: Record<string, ComponentSolveTelemetry> = {};
    for (const c of components) {
      emptyComps[c.id] = {
        id: c.id,
        label: c.label,
        type: c.type,
        nodeV0: 0,
        nodeV1: 0,
        voltageDropV: 0,
        currentA: 0,
        powerW: 0,
        energyJ: 0,
        active: false,
        stateSummary: sources.length === 0 ? 'No Power Source' : 'Unreferenced',
      };
    }
    return {
      status: 'open-circuit',
      totalSourceCurrentA: 0,
      totalSourcePowerW: 0,
      totalEnergyJ: 0,
      equivalentResistanceOhm: null,
      kclMaxErrorA: 0,
      kvlSampleResidualV: 0,
      hasGroundRef: groundComps.length > 0,
      warnings: ['Add a Battery, Adjustable DC Supply, or charged Discharging Capacitor to energize the circuit.'],
      explanation: 'Circuit lacks an active voltage source.',
      netVoltages: {},
      terminalNets: {},
      componentResults: emptyComps,
      wireResults: {},
    };
  }

  for (const gc of groundComps.slice(1)) {
    union(keyOf(gc.id, 0), groundRoot);
  }

  const finalNets = new Set<string>();
  for (const k of parent.keys()) {
    const r = find(k);
    if (r !== find(groundRoot)) finalNets.add(r);
  }
  const activeNets = Array.from(finalNets);
  const activeNetIndex = new Map<string, number>();
  activeNets.forEach((r, i) => activeNetIndex.set(r, i));

  const rootOf = (cid: string, term: number) => find(keyOf(cid, term));
  const idxOf = (cid: string, term: number) => {
    const r = rootOf(cid, term);
    if (r === find(groundRoot)) return -1;
    return activeNetIndex.get(r) ?? -1;
  };

  // Iterative MNA Solver (non-linear diodes/LEDs, NPN transistors, and fuse overcurrent)
  const N = activeNets.length;
  const blockedDiodes = new Set<string>();
  const blownFuses = new Set<string>();
  const activeTransistors = new Map<string, number>(); // compId -> effective collector conductance G_ce

  const solvePass = (
    forcedOpen: Set<string>,
    forcedBlown: Set<string>,
    bjtConductances: Map<string, number>,
  ) => {
    const M = sources.length;
    const dim = N + M;
    const A: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0));
    const z: number[] = new Array<number>(dim).fill(0);

    const stampG = (n0: number, n1: number, g: number) => {
      if (n0 >= 0) A[n0][n0] += g;
      if (n1 >= 0) A[n1][n1] += g;
      if (n0 >= 0 && n1 >= 0) {
        A[n0][n1] -= g;
        A[n1][n0] -= g;
      }
    };

    for (let i = 0; i < N; i++) {
      A[i][i] += 1e-9; // tiny bleed conductance prevents floating-island singularities
    }

    // Stamp ideal voltage sources (+50 mOhm internal resistance prevents short singularity)
    sources.forEach((src, sIdx) => {
      const nPos = idxOf(src.id, 0);
      const nNeg = idxOf(src.id, 1);
      const row = N + sIdx;
      if (nPos >= 0) {
        A[nPos][row] += 1;
        A[row][nPos] += 1;
      }
      if (nNeg >= 0) {
        A[nNeg][row] -= 1;
        A[row][nNeg] -= 1;
      }
      A[row][row] -= 0.05;
      z[row] = src.voltageV;
    });

    for (const c of components) {
      if (c.type === 'battery' || c.type === 'dc-supply' || c.type === 'ground' || c.type === 'junction') {
        continue;
      }
      const n0 = idxOf(c.id, 0);
      const n1 = idxOf(c.id, 1);

      if (c.type === 'potentiometer') {
        const wWired = wiredKeys.has(keyOf(c.id, 2));
        const t1Wired = wiredKeys.has(keyOf(c.id, 1));
        const alpha = Math.max(0.05, Math.min(0.95, c.wiperFraction ?? 0.5));
        const rTotal = Math.max(5, c.resistanceOhm || 500);
        if (wWired && t1Wired) {
          // 3-terminal voltage divider: R_top (T1->W) and R_bot (W->T2)
          const nW = idxOf(c.id, 2);
          stampG(n0, nW, 1 / (rTotal * alpha));
          stampG(nW, n1, 1 / (rTotal * (1 - alpha)));
        } else if (wWired) {
          const nW = idxOf(c.id, 2);
          stampG(n0, nW, 1 / (rTotal * alpha));
        } else if (n0 !== n1) {
          stampG(n0, n1, 1 / (rTotal * alpha));
        }
        continue;
      }

      if (c.type === 'transistor') {
        const nC = n0;
        const nE = n1;
        const nB = idxOf(c.id, 2);
        // Base-Emitter diode junction (~1.2kOhm forward resistance above 0.65V)
        if (nB !== nE) {
          if (forcedOpen.has(c.id)) {
            stampG(nB, nE, 1e-9);
          } else {
            const gBe = 1 / 250;
            stampG(nB, nE, gBe);
            if (nB >= 0) z[nB] += 0.65 * gBe;
            if (nE >= 0) z[nE] -= 0.65 * gBe;
          }
        }
        // Collector-Emitter controlled conductance from prior pass base current (or cutoff 1e-8)
        if (nC !== nE) {
          stampG(nC, nE, bjtConductances.get(c.id) ?? 1e-7);
        }
        continue;
      }

      if (n0 === n1) continue;

      if (c.type === 'switch') {
        stampG(n0, n1, c.closed ? 200 : 1e-9);
      } else if (c.type === 'fuse') {
        stampG(n0, n1, forcedBlown.has(c.id) ? 1e-9 : 20);
      } else if (c.type === 'ammeter' || (c.type === 'multimeter' && c.multimeterMode === 'A')) {
        stampG(n0, n1, 100); // 10 mOhm current shunt
      } else if (c.type === 'voltmeter' || (c.type === 'multimeter' && c.multimeterMode === 'V')) {
        stampG(n0, n1, 1e-7); // 10 MOhm voltmeter input impedance
      } else if (c.type === 'capacitor') {
        const C_F = (c.capacitanceUf ?? 1000) * 1e-6;
        const tau = Math.max(0.25, C_F * 1000);
        const t = Math.max(0.01, elapsedSeconds);
        if (c.discharging) {
          // Discharging stored capacitor modeled as decaying Norton voltage source V_stored * e^(-t/tau) with ESR 15 Ohm
          const v0Init = c.initialCapVoltageV ?? 9;
          const vCNow = v0Init * Math.exp(-t / tau);
          const gEsr = 1 / 15;
          stampG(n0, n1, gEsr);
          if (n0 >= 0) z[n0] += vCNow * gEsr;
          if (n1 >= 0) z[n1] -= vCNow * gEsr;
        } else {
          // Charging RC transient conductance: initially high conduction at t=0, decays exponentially toward open DC steady-state
          const gCap = Math.max(1e-8, 0.25 * Math.exp(-t / tau));
          stampG(n0, n1, gCap);
        }
      } else if (c.type === 'led' || c.type === 'diode') {
        if (forcedOpen.has(c.id)) {
          stampG(n0, n1, 1e-9);
        } else {
          const vf = c.type === 'led' ? 2.0 : 0.7;
          const gOn = 1 / Math.max(2, c.resistanceOhm || 10);
          stampG(n0, n1, gOn);
          if (n0 >= 0) z[n0] += vf * gOn;
          if (n1 >= 0) z[n1] -= vf * gOn;
        }
      } else {
        stampG(n0, n1, 1 / Math.max(0.1, c.resistanceOhm || 100));
      }
    }

    const sol = solveLinearSystem(A, z);
    return { A, z, sol };
  };

  let finalA: number[][] = [];
  let finalZ: number[] = [];
  let xSol: number[] | null = null;

  for (let pass = 0; pass < 5; pass++) {
    const { A, z, sol } = solvePass(blockedDiodes, blownFuses, activeTransistors);
    if (!sol) break;
    finalA = A;
    finalZ = z;
    xSol = sol;
    let changed = false;

    const vAt = (n: number) => (n < 0 ? 0 : sol[n]);
    for (const c of components) {
      if (c.type === 'led' || c.type === 'diode') {
        if (!blockedDiodes.has(c.id)) {
          const vDrop = vAt(idxOf(c.id, 0)) - vAt(idxOf(c.id, 1));
          const vf = c.type === 'led' ? 2.0 : 0.7;
          if (vDrop < vf - 0.05) {
            blockedDiodes.add(c.id);
            changed = true;
          }
        }
      } else if (c.type === 'transistor') {
        const vBe = vAt(idxOf(c.id, 2)) - vAt(idxOf(c.id, 1));
        if (vBe < 0.6 && !blockedDiodes.has(c.id)) {
          blockedDiodes.add(c.id);
          activeTransistors.set(c.id, 1e-7);
          changed = true;
        } else if (!blockedDiodes.has(c.id)) {
          const iB = Math.max(0, (vBe - 0.65) / 250);
          const vCe = Math.max(0.05, vAt(idxOf(c.id, 0)) - vAt(idxOf(c.id, 1)));
          const iC = Math.min(vCe / 2, 50 * iB);
          const gNew = Math.max(1e-7, Math.min(0.5, iC / vCe));
          if (Math.abs((activeTransistors.get(c.id) ?? 1e-7) - gNew) > 0.002) {
            activeTransistors.set(c.id, gNew);
            changed = true;
          }
        }
      } else if (c.type === 'fuse' && !blownFuses.has(c.id)) {
        const iFuse = Math.abs((vAt(idxOf(c.id, 0)) - vAt(idxOf(c.id, 1))) * 20);
        if (iFuse > (c.fuseRatingA ?? 1.0)) {
          blownFuses.add(c.id);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  // Real numerical MNA residual check across all KCL equations (rows 0..N-1) & KVL source equations (rows N..N+M-1)
  let kclMaxErrorA = 0;
  let kvlSampleResidualV = 0;
  if (xSol && finalA.length === xSol.length) {
    for (let r = 0; r < finalA.length; r++) {
      let lhs = 0;
      for (let col = 0; col < finalA[r].length; col++) {
        lhs += finalA[r][col] * xSol[col];
      }
      const residual = Math.abs(lhs - finalZ[r]);
      if (r < N) {
        if (residual > kclMaxErrorA) kclMaxErrorA = residual;
      } else {
        if (residual > kvlSampleResidualV) kvlSampleResidualV = residual;
      }
    }
  }

  const netVoltages: Record<string, number> = {};
  const terminalNets: Record<string, string> = {};
  const vOfNode = (n: number) => (!xSol || n < 0 ? 0 : xSol[n]);
  for (const c of components) {
    for (const t of getComponentTerminals(c)) {
      const k = keyOf(c.id, t.termIndex);
      netVoltages[k] = Number(vOfNode(idxOf(c.id, t.termIndex)).toFixed(3));
      terminalNets[k] = rootOf(c.id, t.termIndex);
    }
  }

  let totalSourceCurrentA = 0;
  let totalSourcePowerW = 0;
  let shortFaultDetected = false;
  const componentResults: Record<string, ComponentSolveTelemetry> = {};

  sources.forEach((src, sIdx) => {
    const iSrc = xSol ? -xSol[N + sIdx] : 0;
    const v0 = vOfNode(idxOf(src.id, 0));
    const v1 = vOfNode(idxOf(src.id, 1));
    const absI = Math.abs(iSrc);
    totalSourceCurrentA += absI;
    totalSourcePowerW += absI * src.voltageV;
    if (absI > 12) shortFaultDetected = true;

    componentResults[src.id] = {
      id: src.id,
      label: src.label,
      type: src.type,
      nodeV0: Number(v0.toFixed(2)),
      nodeV1: Number(v1.toFixed(2)),
      voltageDropV: Number((v0 - v1).toFixed(2)),
      currentA: Number(absI.toFixed(4)),
      powerW: Number((absI * src.voltageV).toFixed(3)),
      energyJ: Number((absI * src.voltageV * durationForEnergySec).toFixed(2)),
      active: absI > 0.0005,
      stateSummary: absI > 12 ? 'SHORT CIRCUIT OVERLOAD' : `Delivering ${absI.toFixed(3)} A`,
    };
  });

  if (shortFaultDetected) {
    warnings.push(
      'SHORT CIRCUIT DETECTED: Excess current (>12 A) flowing through negligible-resistance path! Add a load resistor or Fuse.',
    );
  }
  if (blownFuses.size > 0) {
    warnings.push(
      `FUSE BLOWN (${blownFuses.size}): Overcurrent melted the fuse link cleanly, opening the faulty branch.`,
    );
  }

  for (const c of components) {
    if (c.type === 'battery' || c.type === 'dc-supply') continue;
    const n0 = idxOf(c.id, 0);
    const n1 = idxOf(c.id, 1);
    const v0 = vOfNode(n0);
    const v1 = vOfNode(n1);
    const v2 = c.type === 'potentiometer' || c.type === 'transistor' ? vOfNode(idxOf(c.id, 2)) : undefined;
    const dv = v0 - v1;

    let currentA = 0;
    let stateSummary = 'Connected';
    let fuseBlown = false;

    if (c.type === 'ground' || c.type === 'junction') {
      stateSummary = c.type === 'ground' ? '0.00 V Ref' : `Node ${v0.toFixed(2)} V`;
    } else if (c.type === 'switch') {
      currentA = c.closed ? dv * 200 : 0;
      stateSummary = c.closed ? 'Closed' : 'Open (I = 0)';
    } else if (c.type === 'fuse') {
      fuseBlown = blownFuses.has(c.id);
      currentA = fuseBlown ? 0 : dv * 20;
      stateSummary = fuseBlown ? 'MELTED (Open)' : `Intact (≤${c.fuseRatingA ?? 1}A)`;
    } else if (c.type === 'ammeter' || (c.type === 'multimeter' && c.multimeterMode === 'A')) {
      currentA = dv * 100;
      if (Math.abs(currentA) > 5.0) {
        warnings.push(
          `Ammeter "${c.label}" carries ${Math.abs(currentA).toFixed(1)} A — wire Ammeters IN SERIES with a load, not directly across the source!`,
        );
      }
      stateSummary = `Reading: ${Math.abs(currentA).toFixed(3)} A`;
    } else if (c.type === 'voltmeter' || (c.type === 'multimeter' && c.multimeterMode === 'V')) {
      currentA = dv * 1e-7;
      if (Math.abs(dv) > 0.5 && sources.some((s) => Math.abs(componentResults[s.id]?.currentA ?? 0) < 0.001)) {
        warnings.push(
          `Voltmeter "${c.label}" reads ${Math.abs(dv).toFixed(2)} V while main loop current is ~0 A — wire Voltmeters IN PARALLEL across a load!`,
        );
      }
      stateSummary = `Reading: ${Math.abs(dv).toFixed(2)} V`;
    } else if (c.type === 'potentiometer') {
      const wWired = wiredKeys.has(keyOf(c.id, 2));
      const t1Wired = wiredKeys.has(keyOf(c.id, 1));
      const alpha = Math.max(0.05, Math.min(0.95, c.wiperFraction ?? 0.5));
      const rTotal = Math.max(5, c.resistanceOhm || 500);
      if (wWired && t1Wired && v2 !== undefined) {
        const iTop = (v0 - v2) / (rTotal * alpha);
        currentA = iTop;
        stateSummary = `Divider W=${v2.toFixed(2)}V (${Math.round(alpha * 100)}%)`;
      } else if (wWired && v2 !== undefined) {
        currentA = (v0 - v2) / (rTotal * alpha);
        stateSummary = `${(rTotal * alpha).toFixed(0)} Ω Wiper`;
      } else {
        currentA = dv / (rTotal * alpha);
        stateSummary = `${(rTotal * alpha).toFixed(0)} Ω Wiper`;
      }
    } else if (c.type === 'transistor') {
      const gCe = activeTransistors.get(c.id) ?? 1e-7;
      currentA = Math.max(0, dv * gCe);
      const vBe = (v2 ?? v1) - v1;
      stateSummary =
        vBe >= 0.65 && !blockedDiodes.has(c.id)
          ? `ON (Vbe=${vBe.toFixed(2)}V, Ic=${currentA.toFixed(3)}A)`
          : `Cutoff (Vbe=${vBe.toFixed(2)}V < 0.65V)`;
    } else if (c.type === 'capacitor') {
      const C_F = (c.capacitanceUf ?? 1000) * 1e-6;
      const tau = Math.max(0.25, C_F * 1000);
      const t = Math.max(0.01, elapsedSeconds);
      if (c.discharging) {
        const vInit = c.initialCapVoltageV ?? 9;
        const vCNow = vInit * Math.exp(-t / tau);
        currentA = (vCNow - dv) / 15;
        stateSummary =
          Math.abs(currentA) < 0.002
            ? 'Discharged (~0 V)'
            : `Discharging (${vCNow.toFixed(1)}V, I=${Math.abs(currentA).toFixed(3)}A)`;
        totalSourceCurrentA += Math.abs(currentA);
        totalSourcePowerW += Math.abs(currentA * dv);
      } else {
        const gCap = Math.max(1e-8, 0.25 * Math.exp(-t / tau));
        currentA = dv * gCap;
        stateSummary =
          Math.abs(currentA) < 0.002
            ? `Charged (${Math.abs(dv).toFixed(2)} V)`
            : `Charging I=${Math.abs(currentA).toFixed(3)} A`;
      }
    } else if (c.type === 'led' || c.type === 'diode') {
      if (blockedDiodes.has(c.id)) {
        currentA = 0;
        stateSummary = dv < 0 ? 'Reverse-Biased (Blocked)' : 'Below Threshold';
      } else {
        const vf = c.type === 'led' ? 2.0 : 0.7;
        currentA = Math.max(0, (dv - vf) / Math.max(2, c.resistanceOhm || 10));
        stateSummary = currentA > 0.001 ? (c.type === 'led' ? 'Forward Illuminated' : 'Forward Conducting') : 'Off';
      }
    } else {
      currentA = dv / Math.max(0.1, c.resistanceOhm || 100);
      stateSummary = Math.abs(currentA) > 0.0005 ? (c.type === 'bulb' ? 'Glowing' : 'Conducting') : 'Zero Current';
    }

    const absI = Math.abs(currentA);
    const pW = Math.abs(dv * currentA);
    componentResults[c.id] = {
      id: c.id,
      label: c.label,
      type: c.type,
      nodeV0: Number(v0.toFixed(2)),
      nodeV1: Number(v1.toFixed(2)),
      nodeV2: v2 !== undefined ? Number(v2.toFixed(2)) : undefined,
      voltageDropV: Number(Math.abs(dv).toFixed(2)),
      currentA: Number(absI.toFixed(4)),
      powerW: Number(pW.toFixed(4)),
      energyJ: Number((pW * durationForEnergySec).toFixed(2)),
      active: absI > 0.0005,
      fuseBlown,
      stateSummary,
    };
  }

  const hasLoad = components.some(
    (c) =>
      c.type === 'resistor' ||
      c.type === 'bulb' ||
      c.type === 'led' ||
      c.type === 'potentiometer' ||
      c.type === 'capacitor' ||
      c.type === 'transistor',
  );
  if (totalSourceCurrentA < 0.0002 && blownFuses.size === 0) {
    warnings.push(
      hasLoad
        ? 'Open or Blocked Loop (I ≈ 0.000 A): Verify switches are closed, wires form a complete closed path from + to -, and diodes/LEDs face forward.'
        : 'No resistive/load components connected in closed path.',
    );
  }

  const wireResults: Record<string, WireTelemetry> = {};
  for (const w of wires) {
    const netRoot = rootOf(w.fromCompId, w.fromTerm);
    const nv = vOfNode(idxOf(w.fromCompId, w.fromTerm));
    const cFrom = componentResults[w.fromCompId];
    const cTo = componentResults[w.toCompId];
    const estI = Math.max(cFrom?.currentA ?? 0, cTo?.currentA ?? 0);
    wireResults[w.id] = {
      id: w.id,
      netRoot,
      netVoltageV: Number(nv.toFixed(2)),
      currentA: Number(estI.toFixed(4)),
      active: estI > 0.0005 && !shortFaultDetected,
    };
  }

  const eqR =
    totalSourceCurrentA > 0.0002 && sources[0]
      ? Number((sources[0].voltageV / totalSourceCurrentA).toFixed(2))
      : null;

  return {
    status: shortFaultDetected
      ? 'short-circuit'
      : blownFuses.size > 0
        ? 'fuse-blown'
        : totalSourceCurrentA > 0.0002
          ? 'solved'
          : 'open-circuit',
    totalSourceCurrentA: Number(totalSourceCurrentA.toFixed(4)),
    totalSourcePowerW: Number(totalSourcePowerW.toFixed(3)),
    totalEnergyJ: Number((totalSourcePowerW * durationForEnergySec).toFixed(2)),
    equivalentResistanceOhm: eqR,
    kclMaxErrorA: Number(kclMaxErrorA.toExponential(2)),
    kvlSampleResidualV: Number(kvlSampleResidualV.toExponential(2)),
    hasGroundRef: groundComps.length > 0,
    warnings,
    explanation: shortFaultDetected
      ? 'Fault condition: Negligible loop resistance caused current overload.'
      : totalSourceCurrentA > 0.0002
        ? `Solved via Modified Nodal Analysis: I_total = ${totalSourceCurrentA.toFixed(3)} A, R_eq = ${eqR ?? 'N/A'} Ω, P = ${totalSourcePowerW.toFixed(2)} W.`
        : 'Open circuit or blocked semiconductor path: Current = 0.000 A.',
    netVoltages,
    terminalNets,
    componentResults,
    wireResults,
  };
}

export interface CircuitChallengePreset {
  id: string;
  mode: 'guided' | 'challenge';
  title: string;
  goalSummary: string;
  instructions: string[];
  components: PlacedCircuitComponent[];
  wires: CircuitWire[];
  checkPass?: (res: FreeCircuitSolveResult, comps: PlacedCircuitComponent[]) => boolean;
}

export const FREE_LAB_EXPERIMENTS: CircuitChallengePreset[] = [
  {
    id: 'guided-ohm',
    mode: 'guided',
    title: "1. Ohm's Law & Series Resistance",
    goalSummary: 'Observe V = IR and voltage division across two free-wired series resistors.',
    instructions: [
      'Drag any component or rotate it; reconnect wires by clicking two terminals.',
      'Adjust Battery V or R1/R2 values to watch MNA telemetry update instantaneously.',
    ],
    components: [
      { id: 'bat1', type: 'battery', label: '9V Battery', x: 160, y: 260, rotationDeg: 270, voltageV: 9, resistanceOhm: 0 },
      { id: 'gnd1', type: 'ground', label: 'GND Ref', x: 160, y: 365, rotationDeg: 0, voltageV: 0, resistanceOhm: 0 },
      { id: 'sw1', type: 'switch', label: 'Main Switch', x: 320, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0, closed: true },
      { id: 'amm1', type: 'ammeter', label: 'Series Ammeter', x: 480, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0.01 },
      { id: 'r1', type: 'resistor', label: 'Resistor R1 (100Ω)', x: 640, y: 190, rotationDeg: 90, voltageV: 0, resistanceOhm: 100 },
      { id: 'r2', type: 'resistor', label: 'Resistor R2 (200Ω)', x: 640, y: 310, rotationDeg: 90, voltageV: 0, resistanceOhm: 200 },
      { id: 'vmet1', type: 'voltmeter', label: 'R2 Voltmeter', x: 770, y: 310, rotationDeg: 90, voltageV: 0, resistanceOhm: 1e7 },
    ],
    wires: [
      { id: 'w1', fromCompId: 'bat1', fromTerm: 0, toCompId: 'sw1', toTerm: 0 },
      { id: 'w2', fromCompId: 'sw1', fromTerm: 1, toCompId: 'amm1', toTerm: 0 },
      { id: 'w3', fromCompId: 'amm1', fromTerm: 1, toCompId: 'r1', toTerm: 0 },
      { id: 'w4', fromCompId: 'r1', fromTerm: 1, toCompId: 'r2', toTerm: 0 },
      { id: 'w5', fromCompId: 'r2', fromTerm: 1, toCompId: 'bat1', toTerm: 1 },
      { id: 'w6', fromCompId: 'bat1', fromTerm: 1, toCompId: 'gnd1', toTerm: 0 },
      { id: 'w7', fromCompId: 'vmet1', fromTerm: 0, toCompId: 'r2', toTerm: 0 },
      { id: 'w8', fromCompId: 'vmet1', fromTerm: 1, toCompId: 'r2', toTerm: 1 },
    ],
  },
  {
    id: 'guided-parallel-kcl',
    mode: 'guided',
    title: "2. Parallel Branches & Kirchhoff's KCL",
    goalSummary: 'Split current cleanly across parallel Junction branches and verify KCL.',
    instructions: [
      'Notice the two Junction nodes splitting current cleanly between Bulb and Resistor.',
      'Drag a 3rd component onto the canvas and wire it across the Junctions to watch R_eq drop!',
    ],
    components: [
      { id: 'ps1', type: 'dc-supply', label: '12V DC Supply', x: 150, y: 240, rotationDeg: 270, voltageV: 12, resistanceOhm: 0 },
      { id: 'jtop', type: 'junction', label: 'Node A (+12V)', x: 420, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0 },
      { id: 'jbot', type: 'junction', label: 'Node B (0V)', x: 420, y: 360, rotationDeg: 0, voltageV: 0, resistanceOhm: 0 },
      { id: 'b1', type: 'bulb', label: 'Lamp Bulb (60Ω)', x: 350, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 60 },
      { id: 'rp1', type: 'resistor', label: 'Shunt R (120Ω)', x: 560, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 120 },
    ],
    wires: [
      { id: 'pw1', fromCompId: 'ps1', fromTerm: 0, toCompId: 'jtop', toTerm: 0 },
      { id: 'pw2', fromCompId: 'jtop', fromTerm: 0, toCompId: 'b1', toTerm: 0 },
      { id: 'pw3', fromCompId: 'jtop', fromTerm: 0, toCompId: 'rp1', toTerm: 0 },
      { id: 'pw4', fromCompId: 'b1', fromTerm: 1, toCompId: 'jbot', toTerm: 0 },
      { id: 'pw5', fromCompId: 'rp1', fromTerm: 1, toCompId: 'jbot', toTerm: 0 },
      { id: 'pw6', fromCompId: 'jbot', fromTerm: 0, toCompId: 'ps1', toTerm: 1 },
    ],
  },
  {
    id: 'guided-divider',
    mode: 'guided',
    title: '3. 3-Pin Voltage Divider',
    goalSummary: 'Use a 3-terminal Potentiometer to tap continuously adjustable output voltage onto a Voltmeter.',
    instructions: [
      'Select the Variable Resistor (Potentiometer) and drag Wiper Position from 10% to 90%.',
      'Watch V_out on the Voltmeter scale proportionally with the bottom resistance arm.',
    ],
    components: [
      { id: 'vd-src', type: 'dc-supply', label: '10V Supply', x: 160, y: 240, rotationDeg: 270, voltageV: 10, resistanceOhm: 0 },
      { id: 'vd-pot', type: 'potentiometer', label: '3-Pin Divider (1kΩ)', x: 420, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 1000, wiperFraction: 0.4 },
      { id: 'vd-vm', type: 'voltmeter', label: 'V_out Probe', x: 640, y: 280, rotationDeg: 90, voltageV: 0, resistanceOhm: 1e7 },
    ],
    wires: [
      { id: 'dw1', fromCompId: 'vd-src', fromTerm: 0, toCompId: 'vd-pot', toTerm: 0 },
      { id: 'dw2', fromCompId: 'vd-pot', fromTerm: 1, toCompId: 'vd-src', toTerm: 1 },
      { id: 'dw3', fromCompId: 'vd-vm', fromTerm: 0, toCompId: 'vd-pot', toTerm: 2 },
      { id: 'dw4', fromCompId: 'vd-vm', fromTerm: 1, toCompId: 'vd-src', toTerm: 1 },
    ],
  },
  {
    id: 'guided-kvl-mixed',
    mode: 'guided',
    title: "4. Kirchhoff's Voltage Law (Mixed Bridge)",
    goalSummary: 'Verify ΣV = 0 around both series and parallel branches simultaneously.',
    instructions: [
      'Trace the closed loop voltage drops: ΔV_R1 + ΔV_parallel = V_source.',
      'Click any Multimeter or Resistor to inspect node potentials directly on terminals.',
    ],
    components: [
      { id: 'kv-bat', type: 'battery', label: '12V Source', x: 140, y: 240, rotationDeg: 270, voltageV: 12, resistanceOhm: 0 },
      { id: 'kv-r1', type: 'resistor', label: 'Series R1 (100Ω)', x: 320, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 100 },
      { id: 'kv-ja', type: 'junction', label: 'Split Node', x: 500, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0 },
      { id: 'kv-r2', type: 'resistor', label: 'Branch R2 (200Ω)', x: 460, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 200 },
      { id: 'kv-r3', type: 'resistor', label: 'Branch R3 (200Ω)', x: 620, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 200 },
      { id: 'kv-jb', type: 'junction', label: 'Return Node', x: 500, y: 360, rotationDeg: 0, voltageV: 0, resistanceOhm: 0 },
    ],
    wires: [
      { id: 'kw1', fromCompId: 'kv-bat', fromTerm: 0, toCompId: 'kv-r1', toTerm: 0 },
      { id: 'kw2', fromCompId: 'kv-r1', fromTerm: 1, toCompId: 'kv-ja', toTerm: 0 },
      { id: 'kw3', fromCompId: 'kv-ja', fromTerm: 0, toCompId: 'kv-r2', toTerm: 0 },
      { id: 'kw4', fromCompId: 'kv-ja', fromTerm: 0, toCompId: 'kv-r3', toTerm: 0 },
      { id: 'kw5', fromCompId: 'kv-r2', fromTerm: 1, toCompId: 'kv-jb', toTerm: 0 },
      { id: 'kw6', fromCompId: 'kv-r3', fromTerm: 1, toCompId: 'kv-jb', toTerm: 0 },
      { id: 'kw7', fromCompId: 'kv-jb', fromTerm: 0, toCompId: 'kv-bat', toTerm: 1 },
    ],
  },
  {
    id: 'guided-rc',
    mode: 'guided',
    title: '5. Capacitor Charge & Discharge',
    goalSummary: 'Watch RC transient current decay toward zero while charging, or toggle Capacitor to Discharge mode!',
    instructions: [
      'Click the Capacitor component and toggle "Discharge Stored Charge" to watch stored energy power the Resistor.',
      'Use Replay (t=0s) to re-run the exponential transient curve.',
    ],
    components: [
      { id: 'rc-src', type: 'dc-supply', label: '9V Supply', x: 150, y: 240, rotationDeg: 270, voltageV: 9, resistanceOhm: 0 },
      { id: 'rc-sw', type: 'switch', label: 'Charge Switch', x: 310, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0, closed: true },
      { id: 'rc-r', type: 'resistor', label: 'Limit R (470Ω)', x: 480, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 470 },
      { id: 'rc-cap', type: 'capacitor', label: 'Electrolytic (1500µF)', x: 640, y: 240, rotationDeg: 90, voltageV: 0, resistanceOhm: 0, capacitanceUf: 1500, initialCapVoltageV: 9, discharging: false },
    ],
    wires: [
      { id: 'rw1', fromCompId: 'rc-src', fromTerm: 0, toCompId: 'rc-sw', toTerm: 0 },
      { id: 'rw2', fromCompId: 'rc-sw', fromTerm: 1, toCompId: 'rc-r', toTerm: 0 },
      { id: 'rw3', fromCompId: 'rc-r', fromTerm: 1, toCompId: 'rc-cap', toTerm: 0 },
      { id: 'rw4', fromCompId: 'rc-cap', fromTerm: 1, toCompId: 'rc-src', toTerm: 1 },
    ],
  },
  {
    id: 'guided-bjt',
    mode: 'guided',
    title: '6. NPN Transistor Switching Stage',
    goalSummary: 'Use a small Base current through a Switch to turn ON a higher-current LED Collector load.',
    instructions: [
      'Click the Base Switch to toggle the NPN Transistor between Cutoff (I=0) and Active ON state.',
      'Observe all 3 terminals (Base, Collector, Emitter) solved simultaneously in the MNA matrix.',
    ],
    components: [
      { id: 'bj-bat', type: 'battery', label: '9V Battery', x: 140, y: 240, rotationDeg: 270, voltageV: 9, resistanceOhm: 0 },
      { id: 'bj-sw', type: 'switch', label: 'Base Switch', x: 280, y: 240, rotationDeg: 0, voltageV: 0, resistanceOhm: 0, closed: true },
      { id: 'bj-rb', type: 'resistor', label: 'Base R (2.2kΩ)', x: 410, y: 240, rotationDeg: 0, voltageV: 0, resistanceOhm: 2200 },
      { id: 'bj-q', type: 'transistor', label: 'NPN Transistor', x: 560, y: 240, rotationDeg: 0, voltageV: 0, resistanceOhm: 30 },
      { id: 'bj-led', type: 'led', label: 'Indicator LED', x: 586, y: 120, rotationDeg: 90, voltageV: 0, resistanceOhm: 20 },
      { id: 'bj-rc', type: 'resistor', label: 'Collector R (220Ω)', x: 380, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 220 },
    ],
    wires: [
      { id: 'bw1', fromCompId: 'bj-bat', fromTerm: 0, toCompId: 'bj-rc', toTerm: 0 },
      { id: 'bw2', fromCompId: 'bj-rc', fromTerm: 1, toCompId: 'bj-led', toTerm: 0 },
      { id: 'bw3', fromCompId: 'bj-led', fromTerm: 1, toCompId: 'bj-q', toTerm: 0 },
      { id: 'bw4', fromCompId: 'bj-bat', fromTerm: 0, toCompId: 'bj-sw', toTerm: 0 },
      { id: 'bw5', fromCompId: 'bj-sw', fromTerm: 1, toCompId: 'bj-rb', toTerm: 0 },
      { id: 'bw6', fromCompId: 'bj-rb', fromTerm: 1, toCompId: 'bj-q', toTerm: 2 },
      { id: 'bw7', fromCompId: 'bj-q', fromTerm: 1, toCompId: 'bj-bat', toTerm: 1 },
    ],
  },
  {
    id: 'challenge-led-fuse',
    mode: 'challenge',
    title: 'Challenge: Protect LED With Fuse & Resistor',
    goalSummary: 'Keep LED current strictly between 5 mA and 35 mA with an intact Fuse & glowing LED!',
    instructions: [
      'Tune Variable Resistor (1kΩ) wiper position so the LED glows safely under the 50 mA Fuse rating!',
      'Challenge status flips to PASSED automatically when safe LED current flows.',
    ],
    components: [
      { id: 'ch-bat', type: 'battery', label: '9V Battery', x: 160, y: 250, rotationDeg: 270, voltageV: 9, resistanceOhm: 0 },
      { id: 'ch-fuse', type: 'fuse', label: 'Fast Fuse (50mA)', x: 330, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 0.05, fuseRatingA: 0.05 },
      { id: 'ch-pot', type: 'potentiometer', label: 'Variable R (1kΩ)', x: 530, y: 120, rotationDeg: 0, voltageV: 0, resistanceOhm: 1000, wiperFraction: 0.33 },
      { id: 'ch-led', type: 'led', label: 'Amber LED', x: 640, y: 250, rotationDeg: 90, voltageV: 0, resistanceOhm: 10 },
    ],
    wires: [
      { id: 'cw1', fromCompId: 'ch-bat', fromTerm: 0, toCompId: 'ch-fuse', toTerm: 0 },
      { id: 'cw2', fromCompId: 'ch-fuse', fromTerm: 1, toCompId: 'ch-pot', toTerm: 0 },
      { id: 'cw3', fromCompId: 'ch-pot', fromTerm: 1, toCompId: 'ch-led', toTerm: 0 },
      { id: 'cw4', fromCompId: 'ch-led', fromTerm: 1, toCompId: 'ch-bat', toTerm: 1 },
    ],
    checkPass: (res, comps) => {
      const led = comps.find((c) => c.type === 'led');
      const ledTel = led ? res.componentResults[led.id] : undefined;
      return Boolean(ledTel && ledTel.currentA >= 0.005 && ledTel.currentA <= 0.035 && res.status === 'solved');
    },
  },
];
