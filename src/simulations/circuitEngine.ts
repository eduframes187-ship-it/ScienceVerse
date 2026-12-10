export type CircuitComponentKind = 'resistor' | 'bulb' | 'led' | 'capacitor';

export interface CircuitElementItem {
  id: string;
  kind: CircuitComponentKind;
  label: string;
  resistanceOhm: number; // ignored for capacitor DC steady-state
}

export interface CircuitAnalysisResult {
  totalCurrentA: number;
  equivalentResistanceOhm: number | null;
  totalPowerW: number;
  warnings: string[];
  explanation: string;
  componentReadouts: Array<{
    id: string;
    label: string;
    voltageV: number;
    currentA: number;
    powerW: number;
  }>;
}

const LED_FORWARD_DROP_V = 2.0;

export function analyzeEducationalCircuit(params: {
  batteryV: number;
  switchClosed: boolean;
  topology: 'series' | 'parallel';
  ledForwardBiased: boolean;
  components: CircuitElementItem[];
}): CircuitAnalysisResult {
  const { batteryV, switchClosed, topology, ledForwardBiased, components } = params;
  const warnings: string[] = [];

  if (components.length === 0) {
    return {
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      warnings: ['No load components connected — adding a wire across the battery alone would cause a short circuit!'],
      explanation: 'Add at least one resistor, bulb, or LED to safely complete the educational circuit.',
      componentReadouts: [],
    };
  }

  if (!switchClosed) {
    return {
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      warnings: ['Switch is open: no closed conducting loop exists (I = 0 A).'],
      explanation: 'Close the switch to allow current to flow from the battery.',
      componentReadouts: components.map((c) => ({
        id: c.id,
        label: c.label,
        voltageV: 0,
        currentA: 0,
        powerW: 0,
      })),
    };
  }

  const hasCapacitor = components.some((c) => c.kind === 'capacitor');
  const hasLed = components.some((c) => c.kind === 'led');

  if (topology === 'series' && hasCapacitor) {
    warnings.push(
      'Capacitor in series DC circuit blocks steady-state direct current once fully charged (I_steady = 0 A).',
    );
    return {
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      warnings,
      explanation: 'In DC steady state, a series capacitor charges up to the battery voltage and acts as an open circuit.',
      componentReadouts: components.map((c) => ({
        id: c.id,
        label: c.label,
        voltageV: c.kind === 'capacitor' ? batteryV : 0,
        currentA: 0,
        powerW: 0,
      })),
    };
  }

  if (topology === 'series') {
    let effectiveV = batteryV;
    if (hasLed) {
      if (!ledForwardBiased) {
        warnings.push('LED is reverse-biased: blocks current in this orientation (I ≈ 0 A).');
        return {
          totalCurrentA: 0,
          equivalentResistanceOhm: null,
          totalPowerW: 0,
          warnings,
          explanation: 'Flip the LED to forward bias (anode toward + terminal) to conduct.',
          componentReadouts: components.map((c) => ({ id: c.id, label: c.label, voltageV: 0, currentA: 0, powerW: 0 })),
        };
      }
      const ledCount = components.filter((c) => c.kind === 'led').length;
      effectiveV = batteryV - ledCount * LED_FORWARD_DROP_V;
      if (effectiveV <= 0) {
        warnings.push(`Battery (${batteryV} V) is below required LED forward voltage (${ledCount * LED_FORWARD_DROP_V} V).`);
        return {
          totalCurrentA: 0,
          equivalentResistanceOhm: null,
          totalPowerW: 0,
          warnings,
          explanation: 'Increase battery voltage above the LED threshold voltage (~2.0 V per LED).',
          componentReadouts: components.map((c) => ({ id: c.id, label: c.label, voltageV: 0, currentA: 0, powerW: 0 })),
        };
      }
    }

    const rTotal = components.reduce((sum, c) => sum + Math.max(0, c.resistanceOhm), 0);
    if (rTotal <= 0.1) {
      warnings.push('Dangerously low total resistance: short-circuit / excessive current risk! Add a current-limiting resistor.');
      return {
        totalCurrentA: 0,
        equivalentResistanceOhm: rTotal,
        totalPowerW: 0,
        warnings,
        explanation: 'Real batteries and LEDs overheat without series resistance.',
        componentReadouts: [],
      };
    }

    const currentA = effectiveV / rTotal;
    if (hasLed && currentA > 0.035) {
      warnings.push(`LED current (${(currentA * 1000).toFixed(0)} mA) exceeds typical 20–30 mA rating; increase series resistance.`);
    }

    const readouts = components.map((c) => {
      const vDrop = c.kind === 'led' ? LED_FORWARD_DROP_V + currentA * c.resistanceOhm : currentA * c.resistanceOhm;
      return {
        id: c.id,
        label: c.label,
        voltageV: Number(vDrop.toFixed(2)),
        currentA: Number(currentA.toFixed(4)),
        powerW: Number((vDrop * currentA).toFixed(3)),
      };
    });

    return {
      totalCurrentA: Number(currentA.toFixed(4)),
      equivalentResistanceOhm: Number(rTotal.toFixed(2)),
      totalPowerW: Number((batteryV * currentA).toFixed(3)),
      warnings,
      explanation: `Series circuit: total resistance R_eq = ${rTotal.toFixed(2)} Ω; identical current ${currentA.toFixed(3)} A flows through each element.`,
      componentReadouts: readouts,
    };
  }

  // Parallel topology
  if (hasCapacitor) {
    warnings.push('Parallel capacitor charges to battery V with zero steady DC branch current while resistive branches still conduct.');
  }
  const conductiveBranches = components.filter((c) => c.kind !== 'capacitor');
  if (conductiveBranches.length === 0) {
    return {
      totalCurrentA: 0,
      equivalentResistanceOhm: null,
      totalPowerW: 0,
      warnings,
      explanation: 'Capacitor-only parallel bank holds charge at V with zero steady DC current.',
      componentReadouts: components.map((c) => ({ id: c.id, label: c.label, voltageV: batteryV, currentA: 0, powerW: 0 })),
    };
  }

  if (conductiveBranches.some((c) => c.resistanceOhm <= 0.1)) {
    warnings.push('Short circuit warning: a parallel branch has near-zero resistance!');
    return {
      totalCurrentA: 0,
      equivalentResistanceOhm: 0,
      totalPowerW: 0,
      warnings,
      explanation: 'Every parallel branch must include finite resistance.',
      componentReadouts: [],
    };
  }

  let totalCurrentA = 0;
  const readouts = components.map((c) => {
    if (c.kind === 'capacitor') {
      return { id: c.id, label: c.label, voltageV: batteryV, currentA: 0, powerW: 0 };
    }
    if (c.kind === 'led') {
      if (!ledForwardBiased || batteryV <= LED_FORWARD_DROP_V) {
        return { id: c.id, label: c.label, voltageV: batteryV, currentA: 0, powerW: 0 };
      }
      const iBranch = (batteryV - LED_FORWARD_DROP_V) / c.resistanceOhm;
      totalCurrentA += iBranch;
      if (iBranch > 0.035) {
        warnings.push(`${c.label} branch current (${(iBranch * 1000).toFixed(0)} mA) is high for a standard LED.`);
      }
      return {
        id: c.id,
        label: c.label,
        voltageV: batteryV,
        currentA: Number(iBranch.toFixed(4)),
        powerW: Number((batteryV * iBranch).toFixed(3)),
      };
    }

    const iBranch = batteryV / c.resistanceOhm;
    totalCurrentA += iBranch;
    return {
      id: c.id,
      label: c.label,
      voltageV: batteryV,
      currentA: Number(iBranch.toFixed(4)),
      powerW: Number((batteryV * iBranch).toFixed(3)),
    };
  });

  const rEq = totalCurrentA > 0 ? batteryV / totalCurrentA : null;
  return {
    totalCurrentA: Number(totalCurrentA.toFixed(4)),
    equivalentResistanceOhm: rEq !== null ? Number(rEq.toFixed(2)) : null,
    totalPowerW: Number((batteryV * totalCurrentA).toFixed(3)),
    warnings,
    explanation: `Parallel circuit: each branch shares ${batteryV} V; branch currents sum to ${totalCurrentA.toFixed(3)} A.`,
    componentReadouts: readouts,
  };
}
