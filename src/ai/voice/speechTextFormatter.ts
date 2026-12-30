export interface SpeechFormattedResult {
  text: string;
  hasOmittedComplexMath: boolean;
}

const COMPLEX_TEX_COMMAND_REGEX =
  /\\(?:frac|dfrac|tfrac|sqrt|sum|int|iint|prod|lim|begin|end|matrix|bmatrix|pmatrix|left|right|over|partial|nabla|infty|vec|hat|bar|overline|underline)\b/;

const SIMPLE_TEX_COMMANDS: Array<[RegExp, string]> = [
  [/\\rightleftharpoons\b/g, ' is in equilibrium with '],
  [/\\leftrightarrow\b/g, ' is in equilibrium with '],
  [/\\rightarrow\b/g, ' produces '],
  [/\\to\b/g, ' produces '],
  [/\\times\b/g, ' times '],
  [/\\cdot\b/g, ' times '],
  [/\\approx\b/g, ' is approximately '],
  [/\\leq\b/g, ' is less than or equal to '],
  [/\\geq\b/g, ' is greater than or equal to '],
  [/\\neq\b/g, ' is not equal to '],
  [/\\Delta\b/g, 'delta '],
  [/\\lambda\b/g, 'lambda '],
  [/\\omega\b/g, 'omega '],
  [/\\alpha\b/g, 'alpha '],
  [/\\beta\b/g, 'beta '],
  [/\\gamma\b/g, 'gamma '],
  [/\\theta\b/g, 'theta '],
  [/\\pi\b/g, 'pi '],
  [/\\mu\b/g, 'micro '],
  [/\\Omega\b/g, 'ohms '],
  [/\\text\{([^}]*)\}/g, '$1'],
  [/\\mathrm\{([^}]*)\}/g, '$1'],
];

const SUPERSCRIPT_SUBSCRIPT_UNICODE: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁰': ' to the 0', '¹': ' to the 1', '²': ' squared', '³': ' cubed',
  '⁺': ' plus', '⁻': ' minus',
};

function convertSimpleTexExpression(rawTex: string): { spoken: string; omitted: boolean } {
  const tex = rawTex.trim();
  if (!tex) return { spoken: '', omitted: false };

  // Avoid mis-speaking nested braces, fractions, integrals, matrices, or unknown LaTeX commands
  if (COMPLEX_TEX_COMMAND_REGEX.test(tex)) {
    return { spoken: 'mathematical expression shown on screen', omitted: true };
  }

  let out = tex;
  for (const [pattern, replacement] of SIMPLE_TEX_COMMANDS) {
    out = out.replace(pattern, replacement);
  }

  // Remaining unknown LaTeX commands: fall back cleanly rather than reading raw TeX names aloud
  if (/\\[a-zA-Z]+/.test(out)) {
    return { spoken: 'mathematical expression shown on screen', omitted: true };
  }

  // Expand simple subscripts/superscripts cleanly (e.g. H_2O -> H 2 O, H^+ -> H plus)
  out = out
    .replace(/\^\{?\s*2\s*\}?/g, ' squared')
    .replace(/\^\{?\s*3\s*\}?/g, ' cubed')
    .replace(/\^\{?\s*\+\s*\}?/g, ' plus')
    .replace(/\^\{?\s*-\s*\}?/g, ' minus')
    .replace(/\^\{?([^}\s]+)\}?/g, ' to the power of $1')
    .replace(/_\{?([A-Za-z0-9+-]+)\}?/g, ' $1')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return { spoken: out, omitted: false };
}

/**
 * Converts Markdown and KaTeX ScienceVerse AI responses into safe, readable speech text
 * without altering the displayed message content or inventing spoken readings for complex math.
 */
export function formatAiTextForSpeech(rawContent: string): SpeechFormattedResult {
  const normalized = rawContent.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { text: '', hasOmittedComplexMath: false };
  }

  let hasOmittedComplexMath = false;

  // 1. Display math blocks ($$...$$ and \[...\])
  let text = normalized.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (_, a?: string, b?: string) => {
    const inner = (a ?? b ?? '').trim();
    const converted = convertSimpleTexExpression(inner);
    if (converted.omitted) {
      hasOmittedComplexMath = true;
      return ' Formula shown on screen. ';
    }
    return converted.spoken ? ` ${converted.spoken}. ` : ' ';
  });

  // 2. Inline math ($...$ and \(...\))
  text = text.replace(/\$([^$\n]+?)\$|\\\((.+?)\\\)/g, (_, a?: string, b?: string) => {
    const inner = (a ?? b ?? '').trim();
    const converted = convertSimpleTexExpression(inner);
    if (converted.omitted) {
      hasOmittedComplexMath = true;
      return ' expression shown on screen ';
    }
    return ` ${converted.spoken} `;
  });

  // 3. Common chemical reaction arrows, Markdown wrappers, and scientific units in plain text
  text = text
    .replace(/[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁺⁻]/g, (ch) => {
      const rep = SUPERSCRIPT_SUBSCRIPT_UNICODE[ch] ?? ch;
      return /^\d$/.test(rep) ? ` ${rep}` : rep;
    })
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<->|<=>|⇌|↔/g, ' is in equilibrium with ')
    .replace(/->|→|=>/g, ' produces ')
    .replace(/°C\b/g, ' degrees Celsius')
    .replace(/°F\b/g, ' degrees Fahrenheit')
    .replace(/(\d+(?:\.\d+)?)\s*(?:Ω|Ω)\b/g, '$1 ohms')
    .replace(/(?:Ω|Ω)/g, 'ohms')
    .replace(/m\/s\^2|m\/s²/g, 'meters per second squared')
    .replace(/m\/s\b/g, 'meters per second')
    .replace(/g\/mol\b/g, 'grams per mole')
    .replace(/µ/g, 'micro')
    .replace(/·/g, ' dot ');

  // 4. Flatten list bullets into cleanly punctuated sentences
  const lines = text
    .split('\n')
    .map((line) => line.replace(/^[-*]\s+/, '').replace(/^\d+[.)]\s+/, '').trim())
    .filter(Boolean)
    .map((line) => (/[.!?…:]$/.test(line) ? line : `${line}.`));

  const finalSpeech = lines.join(' ').replace(/\s+/g, ' ').trim();
  return {
    text: finalSpeech,
    hasOmittedComplexMath,
  };
}
