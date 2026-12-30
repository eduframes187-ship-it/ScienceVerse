import type { CalculatorDefinition } from '../types.ts';
import { checkFiniteOutput, formatSci, parseNonNegativeNumber, parsePositiveNumber } from '../utils.ts';

const LENGTH_TO_MICROMETERS: Record<string, number> = {
  mm: 1000,
  um: 1,
  nm: 0.001,
};

const GENOTYPE_MAP: Record<string, [string, string]> = {
  AA: ['A', 'A'],
  Aa: ['A', 'a'],
  aa: ['a', 'a'],
};

export const BIOLOGY_CALCULATORS: CalculatorDefinition[] = [
  {
    id: 'bio-bmi',
    name: 'Body Mass Index (BMI)',
    subject: 'biology',
    category: 'Human Physiology',
    description: 'Calculates body mass index from mass in kilograms and height in meters or centimeters.',
    formulaTex: String.raw`\mathrm{BMI} = \frac{m}{h^2}`,
    variables: [
      { symbol: 'm', meaning: 'Body mass', unit: 'kg' },
      { symbol: 'h', meaning: 'Height', unit: 'm (or cm converted to m)' },
    ],
    assumptions: 'Standard WHO adult screening index; does not directly distinguish muscle mass from adipose tissue.',
    fields: [
      { name: 'mass', label: 'Body Mass (m)', type: 'number', unit: 'kg', defaultValue: '68', min: '0.1', step: 'any' },
      { name: 'height', label: 'Height (h)', type: 'number', unit: 'cm', defaultValue: '175', min: '0.1', step: 'any', getUnit: (inputs) => inputs.heightUnit || 'cm' },
      {
        name: 'heightUnit',
        label: 'Height Unit',
        type: 'select',
        defaultValue: 'cm',
        options: [
          { value: 'cm', label: 'Centimeters (cm)' },
          { value: 'm', label: 'Meters (m)' },
        ],
      },
    ],
    presets: [
      { label: '68 kg, 175 cm', values: { mass: '68', height: '175', heightUnit: 'cm' } },
      { label: '55 kg, 1.65 m', values: { mass: '55', height: '1.65', heightUnit: 'm' } },
    ],
    calculate: (inputs) => {
      const mRes = parsePositiveNumber(inputs.mass, 'Body Mass');
      if (!mRes.ok) return mRes;
      const hRes = parsePositiveNumber(inputs.height, 'Height');
      if (!hRes.ok) return hRes;

      const unit = inputs.heightUnit || 'cm';
      const heightM = unit === 'cm' ? hRes.value / 100 : hRes.value;
      if (heightM <= 0) return { ok: false, error: 'Height in meters must be greater than 0.' };

      const bmi = mRes.value / (heightM * heightM);
      const bmiCheck = checkFiniteOutput(bmi, 'BMI');
      if (!bmiCheck.ok) return bmiCheck;
      let category = 'Normal weight (18.5–24.9)';
      if (bmi < 18.5) category = 'Underweight (< 18.5)';
      else if (bmi >= 25 && bmi < 30) category = 'Overweight (25.0–29.9)';
      else if (bmi >= 30) category = 'Obesity (≥ 30.0)';

      return {
        ok: true,
        outputs: [
          { label: 'BMI', value: bmi.toFixed(2), unit: 'kg/m²', highlight: true },
          { label: 'WHO Adult Category', value: category },
        ],
        steps: [
          unit === 'cm'
            ? `Convert height: h = ${hRes.value} cm / 100 = ${heightM.toFixed(3)} m`
            : `Height h = ${heightM.toFixed(3)} m`,
          `Compute h² = (${heightM.toFixed(3)} m)² = ${(heightM * heightM).toFixed(4)} m²`,
          `BMI = ${mRes.value} / ${(heightM * heightM).toFixed(4)} = ${bmi.toFixed(2)} kg/m²`,
        ],
        interpretation: `A BMI of ${bmi.toFixed(2)} kg/m² falls in the adult WHO range: ${category}.`,
      };
    },
  },
  {
    id: 'bio-hardy-weinberg',
    name: 'Hardy-Weinberg Equilibrium',
    subject: 'biology',
    category: 'Genetics',
    description: 'Computes allele frequencies (p, q) and expected genotype frequencies (p², 2pq, q²) in a population.',
    formulaTex: String.raw`p + q = 1, \quad p^2 + 2pq + q^2 = 1`,
    variables: [
      { symbol: 'p', meaning: 'Frequency of dominant allele A', unit: '0 to 1' },
      { symbol: 'q', meaning: 'Frequency of recessive allele a', unit: '0 to 1' },
    ],
    assumptions: 'Idealized diploid population: random mating, large size, no selection, mutation, or migration.',
    fields: [
      {
        name: 'mode',
        label: 'Known Quantity',
        type: 'select',
        defaultValue: 'p',
        options: [
          { value: 'p', label: 'Dominant allele frequency (p)' },
          { value: 'q2', label: 'Homozygous recessive frequency (q²)' },
        ],
      },
      { name: 'value', label: 'Input Frequency', type: 'number', unit: '0–1', defaultValue: '0.7', min: '0', step: 'any', getLabel: (inputs) => (inputs.mode || 'p') === 'q2' ? 'Homozygous Recessive Frequency (q²)' : 'Dominant Allele Frequency (p)' },
    ],
    presets: [
      { label: 'p = 0.70', values: { mode: 'p', value: '0.7' } },
      { label: 'q² = 0.09 (9% recessive)', values: { mode: 'q2', value: '0.09' } },
    ],
    calculate: (inputs) => {
      const valRes = parseNonNegativeNumber(inputs.value, 'Input Frequency');
      if (!valRes.ok) return valRes;
      if (valRes.value > 1) return { ok: false, error: 'Frequency must be between 0 and 1.' };

      const mode = inputs.mode || 'p';
      const p = mode === 'p' ? valRes.value : 1 - Math.sqrt(valRes.value);
      const q = 1 - p;
      const p2 = p * p;
      const twoPq = 2 * p * q;
      const q2 = q * q;

      return {
        ok: true,
        outputs: [
          { label: 'Dominant allele (p)', value: p.toFixed(4) },
          { label: 'Recessive allele (q)', value: q.toFixed(4) },
          { label: 'Homozygous dominant (p²)', value: `${p2.toFixed(4)} (${(p2 * 100).toFixed(2)}%)`, highlight: true },
          { label: 'Heterozygous carriers (2pq)', value: `${twoPq.toFixed(4)} (${(twoPq * 100).toFixed(2)}%)`, highlight: true },
          { label: 'Homozygous recessive (q²)', value: `${q2.toFixed(4)} (${(q2 * 100).toFixed(2)}%)`, highlight: true },
        ],
        steps: [
          mode === 'q2'
            ? `From q² = ${valRes.value}, q = √${valRes.value} = ${q.toFixed(4)} and p = 1 − q = ${p.toFixed(4)}`
            : `Given p = ${p.toFixed(4)}, q = 1 − p = ${q.toFixed(4)}`,
          `p² = (${p.toFixed(4)})² = ${p2.toFixed(4)}`,
          `2pq = 2 × ${p.toFixed(4)} × ${q.toFixed(4)} = ${twoPq.toFixed(4)}`,
          `q² = (${q.toFixed(4)})² = ${q2.toFixed(4)} (Sum = ${(p2 + twoPq + q2).toFixed(4)})`,
        ],
        interpretation: `Under Hardy-Weinberg equilibrium, ${(twoPq * 100).toFixed(1)}% of individuals are expected to be heterozygous carriers.`,
      };
    },
  },
  {
    id: 'bio-genetic-prob',
    name: 'Mendelian Genetic Probability',
    subject: 'biology',
    category: 'Genetics',
    description: 'Calculates exact monohybrid Punnett square genotype and dominant/recessive phenotype probabilities.',
    formulaTex: String.raw`P(\text{offspring}) = \sum P(\text{gamete}_1) \cdot P(\text{gamete}_2)`,
    variables: [
      { symbol: 'P1, P2', meaning: 'Parental diploid genotypes (AA, Aa, aa)', unit: 'alleles' },
    ],
    assumptions: 'Single autosomal locus with complete dominance of A over a and Mendelian segregation.',
    fields: [
      {
        name: 'parent1',
        label: 'Parent 1 Genotype',
        type: 'select',
        defaultValue: 'Aa',
        options: [
          { value: 'AA', label: 'AA (Homozygous Dominant)' },
          { value: 'Aa', label: 'Aa (Heterozygous)' },
          { value: 'aa', label: 'aa (Homozygous Recessive)' },
        ],
      },
      {
        name: 'parent2',
        label: 'Parent 2 Genotype',
        type: 'select',
        defaultValue: 'Aa',
        options: [
          { value: 'AA', label: 'AA (Homozygous Dominant)' },
          { value: 'Aa', label: 'Aa (Heterozygous)' },
          { value: 'aa', label: 'aa (Homozygous Recessive)' },
        ],
      },
    ],
    presets: [
      { label: 'Aa × Aa (Classic 3:1)', values: { parent1: 'Aa', parent2: 'Aa' } },
      { label: 'Aa × aa (Test Cross 1:1)', values: { parent1: 'Aa', parent2: 'aa' } },
    ],
    calculate: (inputs) => {
      const p1 = GENOTYPE_MAP[inputs.parent1 || 'Aa'];
      const p2 = GENOTYPE_MAP[inputs.parent2 || 'Aa'];
      if (!p1 || !p2) return { ok: false, error: 'Invalid parental genotype.' };

      const counts = { AA: 0, Aa: 0, aa: 0 };
      for (const a1 of p1) {
        for (const a2 of p2) {
          if (a1 === 'A' && a2 === 'A') counts.AA += 1;
          else if (a1 === 'a' && a2 === 'a') counts.aa += 1;
          else counts.Aa += 1;
        }
      }

      const domPhenotype = ((counts.AA + counts.Aa) / 4) * 100;
      const recPhenotype = (counts.aa / 4) * 100;

      return {
        ok: true,
        outputs: [
          { label: 'P(AA)', value: `${(counts.AA / 4).toFixed(2)} (${(counts.AA * 25)}%)` },
          { label: 'P(Aa)', value: `${(counts.Aa / 4).toFixed(2)} (${(counts.Aa * 25)}%)` },
          { label: 'P(aa)', value: `${(counts.aa / 4).toFixed(2)} (${(counts.aa * 25)}%)` },
          { label: 'Dominant Phenotype (A_)', value: `${domPhenotype}%`, highlight: true },
          { label: 'Recessive Phenotype (aa)', value: `${recPhenotype}%`, highlight: true },
        ],
        steps: [
          `Parent 1 gametes: ${p1.join(', ')} (50% each); Parent 2 gametes: ${p2.join(', ')} (50% each).`,
          `4-cell Punnett counts: AA = ${counts.AA}/4, Aa = ${counts.Aa}/4, aa = ${counts.aa}/4.`,
          `Dominant phenotype = (${counts.AA} + ${counts.Aa}) / 4 = ${domPhenotype}%.`,
        ],
        interpretation: `Cross ${inputs.parent1 || 'Aa'} × ${inputs.parent2 || 'Aa'} yields a ${domPhenotype}% dominant to ${recPhenotype}% recessive expected phenotype ratio.`,
      };
    },
  },
  {
    id: 'bio-magnification',
    name: 'Microscope Magnification',
    subject: 'biology',
    category: 'Cell Biology',
    description: 'Calculates optical magnification from image size and actual specimen size with automatic unit scaling.',
    formulaTex: String.raw`M = \frac{\text{Image Size}}{\text{Actual Size}}`,
    variables: [
      { symbol: 'I', meaning: 'Measured image size', unit: 'mm or µm' },
      { symbol: 'A', meaning: 'Actual specimen size', unit: 'mm, µm, or nm' },
    ],
    assumptions: 'Geometric optical magnification assuming undistorted flat specimen measurement.',
    fields: [
      { name: 'imageSize', label: 'Image Size', type: 'number', unit: 'mm', defaultValue: '25', min: '0.0001', step: 'any', getUnit: (inputs) => (inputs.imageUnit === 'um' ? 'µm' : 'mm') },
      {
        name: 'imageUnit',
        label: 'Image Unit',
        type: 'select',
        defaultValue: 'mm',
        options: [
          { value: 'mm', label: 'Millimeters (mm)' },
          { value: 'um', label: 'Micrometers (µm)' },
        ],
      },
      { name: 'actualSize', label: 'Actual Specimen Size', type: 'number', unit: 'µm', defaultValue: '50', min: '0.0001', step: 'any', getUnit: (inputs) => (inputs.actualUnit === 'um' ? 'µm' : inputs.actualUnit || 'µm') },
      {
        name: 'actualUnit',
        label: 'Actual Unit',
        type: 'select',
        defaultValue: 'um',
        options: [
          { value: 'mm', label: 'Millimeters (mm)' },
          { value: 'um', label: 'Micrometers (µm)' },
          { value: 'nm', label: 'Nanometers (nm)' },
        ],
      },
    ],
    presets: [
      { label: '25 mm image / 50 µm cell', values: { imageSize: '25', imageUnit: 'mm', actualSize: '50', actualUnit: 'um' } },
      { label: '30 mm EM image / 120 nm virus', values: { imageSize: '30', imageUnit: 'mm', actualSize: '120', actualUnit: 'nm' } },
    ],
    calculate: (inputs) => {
      const imgRes = parsePositiveNumber(inputs.imageSize, 'Image Size');
      if (!imgRes.ok) return imgRes;
      const actRes = parsePositiveNumber(inputs.actualSize, 'Actual Specimen Size');
      if (!actRes.ok) return actRes;

      const imgUm = imgRes.value * (LENGTH_TO_MICROMETERS[inputs.imageUnit || 'mm'] ?? 1000);
      const actUm = actRes.value * (LENGTH_TO_MICROMETERS[inputs.actualUnit || 'um'] ?? 1);
      const mag = imgUm / actUm;
      for (const [label, val] of [
        ['Image Size (µm)', imgUm],
        ['Actual Size (µm)', actUm],
        ['Magnification', mag],
      ] as const) {
        const check = checkFiniteOutput(val, label);
        if (!check.ok) return check;
      }

      return {
        ok: true,
        outputs: [
          { label: 'Magnification (M)', value: `${formatSci(mag)}×`, highlight: true },
          { label: 'Image Size in µm', value: `${formatSci(imgUm)} µm` },
          { label: 'Actual Size in µm', value: `${formatSci(actUm)} µm` },
        ],
        steps: [
          `Convert Image Size to µm: ${imgRes.value} ${inputs.imageUnit || 'mm'} = ${formatSci(imgUm)} µm`,
          `Convert Actual Size to µm: ${actRes.value} ${inputs.actualUnit || 'um'} = ${formatSci(actUm)} µm`,
          `M = ${formatSci(imgUm)} µm / ${formatSci(actUm)} µm = ${formatSci(mag)}×`,
        ],
        interpretation: `The specimen appears ${formatSci(mag)} times larger than its true physical width.`,
      };
    },
  },
  {
    id: 'bio-fov',
    name: 'Microscope Field of View (FOV)',
    subject: 'biology',
    category: 'Cell Biology',
    description: 'Estimates the new field of view diameter when changing total optical magnification.',
    formulaTex: String.raw`\mathrm{FOV}_2 = \mathrm{FOV}_1 \times \frac{M_1}{M_2}`,
    variables: [
      { symbol: 'FOV₁', meaning: 'Known field diameter at magnification M₁', unit: 'mm or µm' },
      { symbol: 'M₁, M₂', meaning: 'Initial and new total magnifications', unit: '×' },
    ],
    assumptions: 'Assumes identical eyepiece field number across objective lenses.',
    fields: [
      { name: 'fov1', label: 'Known Field of View (FOV₁)', type: 'number', unit: 'mm', defaultValue: '1.8', min: '0.001', step: 'any' },
      { name: 'm1', label: 'Initial Magnification (M₁)', type: 'number', unit: '×', defaultValue: '100', min: '1', step: 'any' },
      { name: 'm2', label: 'New Magnification (M₂)', type: 'number', unit: '×', defaultValue: '400', min: '1', step: 'any' },
    ],
    presets: [
      { label: '100× → 400× (1.8 mm FOV)', values: { fov1: '1.8', m1: '100', m2: '400' } },
      { label: '40× → 1000× oil (4.5 mm FOV)', values: { fov1: '4.5', m1: '40', m2: '1000' } },
    ],
    calculate: (inputs) => {
      const fovRes = parsePositiveNumber(inputs.fov1, 'Known FOV₁');
      if (!fovRes.ok) return fovRes;
      const m1Res = parsePositiveNumber(inputs.m1, 'Initial Magnification');
      if (!m1Res.ok) return m1Res;
      const m2Res = parsePositiveNumber(inputs.m2, 'New Magnification');
      if (!m2Res.ok) return m2Res;

      const fov2Mm = fovRes.value * (m1Res.value / m2Res.value);
      const fov2Um = fov2Mm * 1000;
      const fovCheck = checkFiniteOutput(fov2Um, 'New Field of View');
      if (!fovCheck.ok) return fovCheck;

      return {
        ok: true,
        outputs: [
          { label: 'New Field of View (FOV₂)', value: `${formatSci(fov2Mm)} mm`, highlight: true },
          { label: 'In Micrometers', value: `${formatSci(fov2Um)} µm`, highlight: true },
        ],
        steps: [
          `FOV₂ = ${fovRes.value} mm × (${m1Res.value} / ${m2Res.value})`,
          `FOV₂ = ${formatSci(fov2Mm)} mm = ${formatSci(fov2Um)} µm`,
        ],
        interpretation: `Increasing magnification from ${m1Res.value}× to ${m2Res.value}× narrows the field diameter to ${formatSci(fov2Um)} µm.`,
      };
    },
  },
  {
    id: 'bio-cell-division',
    name: 'Cell Division & Population Doubling',
    subject: 'biology',
    category: 'Cell Biology',
    description: 'Models exponential cell proliferation across mitotic or binary fission generation intervals.',
    formulaTex: String.raw`N(t) = N_0 \cdot 2^{t / g}`,
    variables: [
      { symbol: 'N₀', meaning: 'Initial number of cells', unit: 'cells' },
      { symbol: 't', meaning: 'Elapsed time', unit: 'hours' },
      { symbol: 'g', meaning: 'Doubling (generation) time', unit: 'hours' },
    ],
    assumptions: 'Ideal exponential growth phase with no nutrient limitation or cell death.',
    fields: [
      { name: 'n0', label: 'Initial Cell Count (N₀)', type: 'number', unit: 'cells', defaultValue: '100', min: '1', step: '1' },
      { name: 'time', label: 'Elapsed Time (t)', type: 'number', unit: 'hours', defaultValue: '4', min: '0', step: 'any' },
      { name: 'genTime', label: 'Generation Time (g)', type: 'number', unit: 'hours', defaultValue: '0.5', min: '0.01', step: 'any' },
    ],
    presets: [
      { label: 'E. coli (4 h, g = 0.5 h)', values: { n0: '100', time: '4', genTime: '0.5' } },
      { label: 'HeLa cells (72 h, g = 24 h)', values: { n0: '1000', time: '72', genTime: '24' } },
    ],
    calculate: (inputs) => {
      const n0Res = parsePositiveNumber(inputs.n0, 'Initial Cell Count');
      if (!n0Res.ok) return n0Res;
      const tRes = parseNonNegativeNumber(inputs.time, 'Elapsed Time');
      if (!tRes.ok) return tRes;
      const gRes = parsePositiveNumber(inputs.genTime, 'Generation Time');
      if (!gRes.ok) return gRes;

      const generations = tRes.value / gRes.value;
      const genCheck = checkFiniteOutput(generations, 'Number of Doublings');
      if (!genCheck.ok) return genCheck;

      const finalCount = n0Res.value * Math.pow(2, generations);
      const countCheck = checkFiniteOutput(finalCount, 'Final Cell Count N(t)');
      if (!countCheck.ok) {
        return {
          ok: false,
          error:
            'Calculated Final Cell Count exceeds finite numerical range (exponential overflow — more than ~1023 doublings). Reduce elapsed time or increase generation time.',
        };
      }

      return {
        ok: true,
        outputs: [
          { label: 'Number of Doublings (n)', value: formatSci(generations) },
          { label: 'Final Cell Count N(t)', value: formatSci(finalCount), unit: 'cells', highlight: true },
        ],
        steps: [
          `Generations n = t / g = ${tRes.value} / ${gRes.value} = ${formatSci(generations)}`,
          `N(t) = ${n0Res.value} × 2^(${formatSci(generations)}) = ${formatSci(finalCount)} cells`,
        ],
        interpretation: `After ${tRes.value} hours (${formatSci(generations)} doubling cycles), the ideal population reaches ${formatSci(finalCount)} cells.`,
      };
    },
  },
];
