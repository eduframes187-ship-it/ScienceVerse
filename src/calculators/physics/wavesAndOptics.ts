import type { CalculatorDefinition } from '../types.ts';
import {
  checkFiniteOutput,
  convertFrequencyToHz,
  convertLengthToMeters,
  formatSci,
  parseFiniteNumber,
  parsePositiveNumber,
} from '../utils.ts';

export const physWaveSpeed: CalculatorDefinition = {
  id: 'phys-wave-speed',
  name: 'Wave Speed Calculator',
  subject: 'physics',
  category: 'Waves and Sound',
  description: 'Calculates wave propagation speed from frequency and wavelength.',
  formulaTex: String.raw`v = f \cdot \lambda`,
  variables: [
    { symbol: 'f', meaning: 'Frequency', unit: 'Hz, kHz, MHz, or GHz' },
    { symbol: 'λ', meaning: 'Wavelength', unit: 'm' },
  ],
  assumptions: 'Applies to sinusoidal or periodic waves traveling through a uniform non-dispersive medium.',
  fields: [
    { name: 'freq', label: 'Frequency (f)', type: 'number', unit: 'Hz', defaultValue: '440', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.freqUnit || 'Hz' },
    {
      name: 'freqUnit',
      label: 'Frequency Unit',
      type: 'select',
      defaultValue: 'Hz',
      options: [
        { value: 'Hz', label: 'Hertz (Hz)' },
        { value: 'kHz', label: 'Kilohertz (kHz)' },
        { value: 'MHz', label: 'Megahertz (MHz)' },
        { value: 'GHz', label: 'Gigahertz (GHz)' },
      ],
    },
    { name: 'wavelength', label: 'Wavelength (λ)', type: 'number', unit: 'm', defaultValue: '0.78', min: '0.000001', step: 'any' },
  ],
  presets: [
    { label: 'Concert A₄ in air (440 Hz, 0.78 m)', values: { freq: '440', freqUnit: 'Hz', wavelength: '0.78' } },
    { label: 'Ultrasound in tissue (2 MHz, 0.77 mm)', values: { freq: '2', freqUnit: 'MHz', wavelength: '0.00077' } },
  ],
  calculate: (inputs) => {
    const f = parsePositiveNumber(inputs.freq, 'Frequency');
    if (!f.ok) return f;
    const lam = parsePositiveNumber(inputs.wavelength, 'Wavelength');
    if (!lam.ok) return lam;
    const freqUnit = inputs.freqUnit || 'Hz';
    const freqHz = convertFrequencyToHz(f.value, freqUnit);
    const v = freqHz * lam.value;
    const vCheck = checkFiniteOutput(v, 'Wave Speed');
    if (!vCheck.ok) return vCheck;
    const steps: string[] = [];
    if (freqUnit !== 'Hz') {
      steps.push(`Convert frequency to Hz: ${f.value} ${freqUnit} = ${formatSci(freqHz, 4)} Hz`);
    }
    steps.push(`v = f × λ = ${formatSci(freqHz, 4)} Hz × ${lam.value} m = ${formatSci(v, 4)} m/s`);
    return {
      ok: true,
      outputs: [
        { label: 'Wave Speed (v)', value: formatSci(v, 4), unit: 'm/s', highlight: true },
        { label: 'Period (T = 1/f)', value: formatSci(1 / freqHz, 4), unit: 's' },
      ],
      steps,
      interpretation: `The wave propagates at ${formatSci(v, 4)} m/s with period ${formatSci(1 / freqHz, 4)} s.`,
    };
  },
};

export const physFrequency: CalculatorDefinition = {
  id: 'phys-frequency',
  name: 'Frequency Calculator',
  subject: 'physics',
  category: 'Waves and Sound',
  description: 'Determines wave frequency either from period T (f = 1/T) or from speed and wavelength (f = v/λ).',
  formulaTex: String.raw`f = \frac{1}{T} = \frac{v}{\lambda}`,
  variables: [
    { symbol: 'T', meaning: 'Oscillation period', unit: 's' },
    { symbol: 'v, λ', meaning: 'Wave speed and wavelength', unit: 'm/s, m' },
  ],
  assumptions: 'Steady periodic wave or uniform simple harmonic oscillator.',
  fields: [
    {
      name: 'mode',
      label: 'Calculation Mode',
      type: 'select',
      defaultValue: 'wave',
      options: [
        { value: 'wave', label: 'From Wave Speed & Wavelength (v / λ)' },
        { value: 'period', label: 'From Period (1 / T)' },
      ],
    },
    {
      name: 'a',
      label: 'Wave Speed (v)',
      type: 'number',
      unit: 'm/s',
      defaultValue: '343',
      min: '1e-12',
      step: 'any',
      getLabel: (inputs) => ((inputs.mode || 'wave') === 'period' ? 'Oscillation Period (T)' : 'Wave Speed (v)'),
      getUnit: (inputs) => ((inputs.mode || 'wave') === 'period' ? 's' : 'm/s'),
    },
    {
      name: 'b',
      label: 'Wavelength (λ)',
      type: 'number',
      unit: 'm',
      defaultValue: '0.78',
      min: '1e-12',
      step: 'any',
      visibleWhen: (inputs) => (inputs.mode || 'wave') === 'wave',
    },
  ],
  presets: [
    { label: 'Sound in air (343 m/s, 0.78 m)', values: { mode: 'wave', a: '343', b: '0.78' } },
    { label: '0.02 s pendulum/AC period (50 Hz)', values: { mode: 'period', a: '0.02' } },
  ],
  calculate: (inputs) => {
    const mode = inputs.mode || 'wave';
    const a = parsePositiveNumber(inputs.a, mode === 'period' ? 'Oscillation Period T' : 'Wave Speed v');
    if (!a.ok) return a;
    if (mode === 'period') {
      const f = 1 / a.value;
      const fCheck = checkFiniteOutput(f, 'Frequency');
      if (!fCheck.ok) return fCheck;
      return {
        ok: true,
        outputs: [{ label: 'Frequency (f)', value: formatSci(f, 4), unit: 'Hz', highlight: true }],
        steps: [`f = 1 / T = 1 / ${a.value} s = ${formatSci(f, 4)} Hz`],
        interpretation: `An oscillation period of ${a.value} s corresponds to ${formatSci(f, 4)} cycles per second (Hz).`,
      };
    }
    const b = parsePositiveNumber(inputs.b, 'Wavelength');
    if (!b.ok) return b;
    const f = a.value / b.value;
    const fCheck = checkFiniteOutput(f, 'Frequency');
    if (!fCheck.ok) return fCheck;
    return {
      ok: true,
      outputs: [{ label: 'Frequency (f)', value: formatSci(f, 4), unit: 'Hz', highlight: true }],
      steps: [`f = v / λ = ${a.value} / ${b.value} = ${formatSci(f, 4)} Hz`],
      interpretation: `Wave frequency is ${formatSci(f, 4)} Hz.`,
    };
  },
};

export const physWavelength: CalculatorDefinition = {
  id: 'phys-wavelength',
  name: 'Wavelength Calculator',
  subject: 'physics',
  category: 'Waves and Sound',
  description: 'Computes wavelength λ from propagation speed and wave frequency.',
  formulaTex: String.raw`\lambda = \frac{v}{f}`,
  variables: [
    { symbol: 'v', meaning: 'Wave speed (e.g. 343 m/s sound, 2.998×10⁸ m/s light)', unit: 'm/s' },
    { symbol: 'f', meaning: 'Frequency', unit: 'Hz, kHz, MHz, or GHz' },
  ],
  assumptions: 'Applies to monochromatic periodic waves with known phase speed v.',
  fields: [
    { name: 'speed', label: 'Wave Speed (v)', type: 'number', unit: 'm/s', defaultValue: '343', min: '0.0001', step: 'any' },
    { name: 'freq', label: 'Frequency (f)', type: 'number', unit: 'Hz', defaultValue: '686', min: '0.0001', step: 'any', getUnit: (inputs) => inputs.freqUnit || 'Hz' },
    {
      name: 'freqUnit',
      label: 'Frequency Unit',
      type: 'select',
      defaultValue: 'Hz',
      options: [
        { value: 'Hz', label: 'Hertz (Hz)' },
        { value: 'kHz', label: 'Kilohertz (kHz)' },
        { value: 'MHz', label: 'Megahertz (MHz)' },
        { value: 'GHz', label: 'Gigahertz (GHz)' },
      ],
    },
  ],
  presets: [
    { label: 'Sound 686 Hz in air (0.5 m)', values: { speed: '343', freq: '686', freqUnit: 'Hz' } },
    { label: 'FM Radio 100 MHz (c = 2.998e8)', values: { speed: '2.998e8', freq: '100', freqUnit: 'MHz' } },
    { label: '2.4 GHz Wi-Fi microwave', values: { speed: '2.998e8', freq: '2.4', freqUnit: 'GHz' } },
  ],
  calculate: (inputs) => {
    const v = parsePositiveNumber(inputs.speed, 'Wave Speed');
    if (!v.ok) return v;
    const f = parsePositiveNumber(inputs.freq, 'Frequency');
    if (!f.ok) return f;
    const freqUnit = inputs.freqUnit || 'Hz';
    const freqHz = convertFrequencyToHz(f.value, freqUnit);
    const lam = v.value / freqHz;
    const lamCheck = checkFiniteOutput(lam, 'Wavelength');
    if (!lamCheck.ok) return lamCheck;
    const steps: string[] = [];
    if (freqUnit !== 'Hz') {
      steps.push(`Convert frequency to Hz: ${f.value} ${freqUnit} = ${formatSci(freqHz, 4)} Hz`);
    }
    steps.push(`λ = v / f = ${v.value} / ${formatSci(freqHz, 4)} = ${formatSci(lam, 4)} m`);
    return {
      ok: true,
      outputs: [{ label: 'Wavelength (λ)', value: formatSci(lam, 4), unit: 'm', highlight: true }],
      steps,
      interpretation: `Successive wave crests are separated by ${formatSci(lam, 4)} m.`,
    };
  },
};

export const physLens: CalculatorDefinition = {
  id: 'phys-lens',
  name: 'Thin Lens Formula Calculator',
  subject: 'physics',
  category: 'Optics',
  description: 'Finds image distance, lateral magnification, and image nature using the thin lens equation.',
  formulaTex: String.raw`\frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i}, \quad m = -\frac{d_i}{d_o}`,
  variables: [
    { symbol: 'f', meaning: 'Focal length (+ converging, − diverging)', unit: 'cm, m, or mm' },
    { symbol: 'd_o', meaning: 'Object distance (> 0)', unit: 'cm, m, or mm' },
    { symbol: 'd_i', meaning: 'Image distance (+ real opposite side, − virtual same side)', unit: 'cm, m, or mm' },
  ],
  assumptions: 'Thin lens paraxial approximation using standard Cartesian sign conventions (d_o > 0).',
  fields: [
    { name: 'focal', label: 'Focal Length (f)', type: 'number', unit: 'cm', defaultValue: '15', step: 'any', getUnit: (inputs) => inputs.lengthUnit || 'cm' },
    { name: 'do', label: 'Object Distance (d_o)', type: 'number', unit: 'cm', defaultValue: '30', min: '0.001', step: 'any', getUnit: (inputs) => inputs.lengthUnit || 'cm' },
    {
      name: 'lengthUnit',
      label: 'Length Unit',
      type: 'select',
      defaultValue: 'cm',
      options: [
        { value: 'cm', label: 'Centimeters (cm)' },
        { value: 'm', label: 'Meters (m)' },
        { value: 'mm', label: 'Millimeters (mm)' },
      ],
    },
  ],
  presets: [
    { label: 'Converging lens 2F (f = 15 cm, d_o = 30 cm)', values: { focal: '15', do: '30', lengthUnit: 'cm' } },
    { label: 'Magnifying glass (f = 20 cm, d_o = 10 cm)', values: { focal: '20', do: '10', lengthUnit: 'cm' } },
    { label: 'Diverging lens (f = −15 cm, d_o = 30 cm)', values: { focal: '-15', do: '30', lengthUnit: 'cm' } },
  ],
  calculate: (inputs) => {
    const f = parseFiniteNumber(inputs.focal, 'Focal Length');
    if (!f.ok) return f;
    if (f.value === 0) return { ok: false, error: 'Focal length f cannot be zero.' };
    const dObj = parsePositiveNumber(inputs.do, 'Object Distance');
    if (!dObj.ok) return dObj;

    const unit = inputs.lengthUnit || 'cm';
    const focalMeters = convertLengthToMeters(f.value, unit);
    const powerDiopters = 1 / focalMeters;
    const powCheck = checkFiniteOutput(powerDiopters, 'Optical Power');
    if (!powCheck.ok) return powCheck;

    const invDi = 1 / f.value - 1 / dObj.value;
    if (Math.abs(dObj.value - f.value) <= 1e-12 * Math.max(Math.abs(f.value), dObj.value)) {
      return {
        ok: true,
        outputs: [
          { label: 'Image Distance (d_i)', value: '∞ (at infinity)', highlight: true },
          { label: 'Image Type', value: 'Parallel emerging rays (object at focal point)' },
          { label: 'Optical Power (P = 1/f)', value: formatSci(powerDiopters, 4), unit: 'D (m⁻¹)' },
        ],
        steps: [`1/d_i = 1/${f.value} − 1/${dObj.value} = 0 → d_i → ∞`],
        interpretation: 'When placed exactly at the focal length of a converging lens, rays emerge parallel.',
      };
    }

    const dImg = 1 / invDi;
    const mag = -dImg / dObj.value;
    const diCheck = checkFiniteOutput(dImg, 'Image Distance');
    if (!diCheck.ok) return diCheck;
    const magCheck = checkFiniteOutput(mag, 'Magnification');
    if (!magCheck.ok) return magCheck;
    const nature = dImg > 0 ? 'Real' : 'Virtual';
    const orient = mag < 0 ? 'Inverted' : 'Upright';

    return {
      ok: true,
      outputs: [
        { label: 'Image Distance (d_i)', value: formatSci(dImg, 4), unit, highlight: true },
        { label: 'Magnification (m)', value: formatSci(mag, 4), unit: '×', highlight: true },
        { label: 'Image Nature', value: `${nature}, ${orient}` },
        { label: 'Optical Power (P = 1/f)', value: formatSci(powerDiopters, 4), unit: 'D (m⁻¹)' },
      ],
      steps: [
        `1/d_i = 1/${f.value} − 1/${dObj.value} = ${invDi.toFixed(5)} ${unit}⁻¹`,
        `d_i = ${formatSci(dImg, 4)} ${unit},  m = −d_i / d_o = ${formatSci(mag, 4)}`,
      ],
      interpretation: `Forms a ${nature.toLowerCase()}, ${orient.toLowerCase()} image at d_i = ${formatSci(dImg, 4)} ${unit} with |m| = ${formatSci(Math.abs(mag), 3)}×.`,
    };
  },
};

export const physMirror: CalculatorDefinition = {
  id: 'phys-mirror',
  name: 'Spherical Mirror Formula Calculator',
  subject: 'physics',
  category: 'Optics',
  description: 'Computes image distance, radius of curvature, and magnification for concave (+) and convex (−) mirrors.',
  formulaTex: String.raw`\frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i}, \quad R = 2f`,
  variables: [
    { symbol: 'f', meaning: 'Focal length (+ concave, − convex)', unit: 'cm, m, or mm' },
    { symbol: 'd_o', meaning: 'Object distance (> 0)', unit: 'cm, m, or mm' },
    { symbol: 'd_i', meaning: 'Image distance (+ real in front, − virtual behind)', unit: 'cm, m, or mm' },
  ],
  assumptions: 'Paraxial rays reflecting from a spherical mirror (R = 2f) with negligible spherical aberration.',
  fields: [
    { name: 'focal', label: 'Focal Length (f)', type: 'number', unit: 'cm', defaultValue: '10', step: 'any', getUnit: (inputs) => inputs.lengthUnit || 'cm' },
    { name: 'do', label: 'Object Distance (d_o)', type: 'number', unit: 'cm', defaultValue: '25', min: '0.001', step: 'any', getUnit: (inputs) => inputs.lengthUnit || 'cm' },
    {
      name: 'lengthUnit',
      label: 'Length Unit',
      type: 'select',
      defaultValue: 'cm',
      options: [
        { value: 'cm', label: 'Centimeters (cm)' },
        { value: 'm', label: 'Meters (m)' },
        { value: 'mm', label: 'Millimeters (mm)' },
      ],
    },
  ],
  presets: [
    { label: 'Concave mirror (f = 10 cm, d_o = 25 cm)', values: { focal: '10', do: '25', lengthUnit: 'cm' } },
    { label: 'Convex mirror (f = −15 cm, d_o = 30 cm)', values: { focal: '-15', do: '30', lengthUnit: 'cm' } },
  ],
  calculate: (inputs) => {
    const f = parseFiniteNumber(inputs.focal, 'Focal Length');
    if (!f.ok) return f;
    if (f.value === 0) return { ok: false, error: 'Focal length f cannot be zero.' };
    const dObj = parsePositiveNumber(inputs.do, 'Object Distance');
    if (!dObj.ok) return dObj;

    const unit = inputs.lengthUnit || 'cm';
    const rCurv = 2 * f.value;
    const rCheck = checkFiniteOutput(rCurv, 'Radius of Curvature');
    if (!rCheck.ok) return rCheck;
    const invDi = 1 / f.value - 1 / dObj.value;
    if (Math.abs(dObj.value - f.value) <= 1e-12 * Math.max(Math.abs(f.value), dObj.value)) {
      return {
        ok: true,
        outputs: [
          { label: 'Image Distance (d_i)', value: '∞ (parallel reflected rays)', highlight: true },
          { label: 'Radius of Curvature (R)', value: formatSci(rCurv, 4), unit },
        ],
        steps: [`1/d_i = 1/${f.value} − 1/${dObj.value} = 0`],
        interpretation: 'Object sits at the focal point, producing parallel reflected rays.',
      };
    }
    const dImg = 1 / invDi;
    const mag = -dImg / dObj.value;
    const diCheck = checkFiniteOutput(dImg, 'Image Distance');
    if (!diCheck.ok) return diCheck;
    const magCheck = checkFiniteOutput(mag, 'Magnification');
    if (!magCheck.ok) return magCheck;
    const nature = dImg > 0 ? 'Real (in front of mirror)' : 'Virtual (behind mirror)';
    const orient = mag < 0 ? 'Inverted' : 'Upright';

    return {
      ok: true,
      outputs: [
        { label: 'Image Distance (d_i)', value: formatSci(dImg, 4), unit, highlight: true },
        { label: 'Magnification (m)', value: formatSci(mag, 4), unit: '×' },
        { label: 'Radius of Curvature (R)', value: formatSci(2 * f.value, 4), unit },
        { label: 'Image Nature', value: `${nature}, ${orient}`, highlight: true },
      ],
      steps: [
        `1/d_i = 1/${f.value} − 1/${dObj.value} = ${invDi.toFixed(5)} ${unit}⁻¹`,
        `d_i = ${formatSci(dImg, 4)} ${unit},  m = −(${formatSci(dImg, 4)}) / ${dObj.value} = ${formatSci(mag, 4)}`,
      ],
      interpretation: `The spherical mirror forms a ${orient.toLowerCase()} ${dImg > 0 ? 'real' : 'virtual'} image at d_i = ${formatSci(dImg, 4)} ${unit}.`,
    };
  },
};

export const WAVES_AND_OPTICS_CALCULATORS: CalculatorDefinition[] = [
  physWaveSpeed,
  physFrequency,
  physWavelength,
  physLens,
  physMirror,
];
