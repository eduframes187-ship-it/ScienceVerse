import type {
  AiProvenanceTag,
  AiReferenceLink,
  LanguageDetectionResult,
  ScienceSubjectScope,
} from '../types.ts';
import { CALCULATOR_COUNTS } from '../../calculators/counts.ts';
import { isValidScienceVerseRoute, type RetrievedKnowledgeItem } from './knowledgeRetriever.ts';
import type { ScopeClassification } from './scienceScopeGuard.ts';
import type { SolverBridgeResult } from './solverBridge.ts';

export interface ComposedAiResponse {
  content: string;
  detectedLanguage: LanguageDetectionResult;
  subjectScope: ScienceSubjectScope;
  scopeKind: ScopeClassification['kind'];
  provenance: AiProvenanceTag[];
  references: AiReferenceLink[];
}

function getHonestLanguageNotice(lang: LanguageDetectionResult): string | null {
  if (lang.code === 'ta') {
    return 'தமிழ் கேள்வி அடையாளம் காணப்பட்டது — இந்த ஆஃப்லைன் கட்டத்தில் SCIENCEVERSE தரவுத்தளம் மற்றும் கணிப்பான்கள் ஆங்கிலத்திலும் நிலையான IUPAC/SI குறியீடுகளிலும் பதிலளிக்கின்றன.';
  }
  if (lang.code === 'hi') {
    return 'हिन्दी प्रश्न की पहचान हुई — इस ऑफ़लाइन चरण में SCIENCEVERSE का सत्यापित ज्ञान आधार और सॉल्वर अंग्रेज़ी व मानक IUPAC/SI संकेतन में उत्तर देते हैं।';
  }
  if (lang.code === 'es') {
    return 'Pregunta detectada en español — en esta fase sin conexión, la base científica y calculadoras de SCIENCEVERSE responden en inglés con notación estándar IUPAC/SI.';
  }
  if (lang.code === 'fr') {
    return 'Question détectée en français — dans cette phase hors ligne, la base scientifique et les solveurs SCIENCEVERSE répondent en anglais avec notation IUPAC/SI.';
  }
  if (lang.code === 'de') {
    return 'Frage auf Deutsch erkannt — in dieser Offline-Phase antworten die verifizierten SCIENCEVERSE-Inhalte und Rechner auf Englisch mit IUPAC/SI-Notation.';
  }
  if (lang.isFallback && lang.script === 'other') {
    return 'Detected non-Latin script — falling back to English with standard IUPAC and SI scientific notation.';
  }
  return null;
}

function getRefDedupeKey(route: string): string {
  if (route.startsWith('/tools/calculators?')) {
    const q = new URLSearchParams(route.slice('/tools/calculators?'.length));
    const calcId = q.get('calc');
    if (calcId) return `calc:${calcId}`;
  }
  return route;
}

function addVerifiedRef(list: AiReferenceLink[], candidate: AiReferenceLink): void {
  if (!isValidScienceVerseRoute(candidate.route)) return;
  const candidateKey = getRefDedupeKey(candidate.route);
  if (list.some((item) => getRefDedupeKey(item.route) === candidateKey)) return;
  list.push(candidate);
}

/**
 * Combines language detection metadata, scope classification, deterministic solver outputs,
 * and retrieved SCIENCEVERSE resources into a structured, honest educational reply.
 */
export function composeScienceResponse(params: {
  language: LanguageDetectionResult;
  scope: ScopeClassification;
  solver: SolverBridgeResult;
  retrieved: RetrievedKnowledgeItem[];
}): ComposedAiResponse {
  const { language, scope, solver, retrieved } = params;
  const sections: string[] = [];
  const provenance: AiProvenanceTag[] = [];
  const references: AiReferenceLink[] = [];

  const langNotice = getHonestLanguageNotice(language);
  if (langNotice) {
    sections.push(langNotice);
  }

  // 0. Honest capability boundaries for translation and image/vision analysis
  if (scope.unsupportedCapability === 'translation') {
    provenance.push({ kind: 'fallback', label: 'Translation Not Supported' });
    sections.push(
      'Full language translation is not yet supported in the current offline Phase 2 release of ScienceVerse AI.',
    );
    sections.push(
      'While I can automatically detect languages such as Tamil, Hindi, Spanish, French, and German, verified explanations, equations, and calculator results are currently generated only in English with standard IUPAC and SI notation.',
    );
    return {
      content: sections.join('\n\n'),
      detectedLanguage: language,
      subjectScope: scope.subject,
      scopeKind: scope.kind,
      provenance,
      references,
    };
  }

  if (scope.unsupportedCapability === 'image-analysis') {
    provenance.push({ kind: 'fallback', label: 'Image Analysis Not Yet Implemented' });
    sections.push(
      'Image and diagram analysis is not yet implemented in this release of ScienceVerse AI, so I cannot inspect uploaded photos, microscope slides, or visual diagrams directly.',
    );
    sections.push(
      'Please type your Biology, Chemistry, or Physics question in text or describe the labels, structures, or numerical values shown in the image so I can assist using verified SCIENCEVERSE lessons and calculators.',
    );
    return {
      content: sections.join('\n\n'),
      detectedLanguage: language,
      subjectScope: scope.subject,
      scopeKind: scope.kind,
      provenance,
      references,
    };
  }

  // 1. Out-of-scope or Pure-math redirect
  if (scope.kind === 'out-of-scope' || scope.kind === 'pure-math-redirect') {
    provenance.push({
      kind: 'redirect',
      label: scope.kind === 'pure-math-redirect' ? 'Math Needs Science Context' : 'Bio / Chem / Phys Only',
    });

    if (scope.kind === 'pure-math-redirect') {
      sections.push(
        'I can apply mathematics directly to **Biology, Chemistry, and Physics** problems (such as kinematics, Ohm’s law, pH, gas laws, Hardy-Weinberg ratios, or chemical stoichiometry).',
      );
      sections.push(
        'Please include the scientific context or physical quantities alongside your equation — for example: *"Calculate kinetic energy for mass 4 kg and speed 6 m/s"* or *"Solve V = I·R when V = 12 V and R = 24 Ω"*.',
      );
      addVerifiedRef(references, {
        title: `Scientific Calculators (${CALCULATOR_COUNTS.total})`,
        route: '/tools/calculators',
        kind: 'Calculator',
        subject: 'interdisciplinary',
      });
    } else {
      sections.push(
        'ScienceVerse AI only assists with **Biology, Chemistry, and Physics** (using mathematics only to solve scientific problems). I cannot answer general non-science topics.',
      );
      sections.push(
        'Try asking about cells, DNA, metabolic pathways, molar mass, chemical equations, pH, kinematics, optics, or DC circuits.',
      );
      addVerifiedRef(references, { title: 'Biology Learning Centre', route: '/biology', kind: 'Resource', subject: 'biology' });
      addVerifiedRef(references, { title: 'Chemistry Learning Centre', route: '/chemistry', kind: 'Resource', subject: 'chemistry' });
      addVerifiedRef(references, { title: 'Physics Learning Centre', route: '/physics', kind: 'Resource', subject: 'physics' });
    }

    return {
      content: sections.join('\n\n'),
      detectedLanguage: language,
      subjectScope: scope.subject,
      scopeKind: scope.kind,
      provenance,
      references,
    };
  }

  // 2. Ambiguous query clarification
  if (scope.kind === 'ambiguous') {
    provenance.push({ kind: 'clarification', label: 'Clarification Needed' });
    sections.push(scope.reason);
    if (scope.clarificationOptions && scope.clarificationOptions.length > 0) {
      sections.push(
        `Which scientific meaning or subject would you like to explore?\n${scope.clarificationOptions
          .map((opt) => `- ${opt}`)
          .join('\n')}`,
      );
    }
    return {
      content: sections.join('\n\n'),
      detectedLanguage: language,
      subjectScope: scope.subject,
      scopeKind: scope.kind,
      provenance,
      references,
    };
  }

  // 3. In-Scope: Deterministic Solver Output / Error / Missing Inputs
  if (solver.status === 'solved') {
    provenance.push({ kind: 'calculated', label: `Verified Solver: ${solver.solverName}` });
    const outputLines = solver.outputs.map(
      (o) => `- **${o.label}:** \`${o.value}${o.unit ? ` ${o.unit}` : ''}\``,
    );
    const stepLines = solver.steps.map((s, idx) => `${idx + 1}. ${s}`);
    sections.push(
      `**Verified Calculation (${solver.solverName})**\n${outputLines.join('\n')}`,
    );
    if (stepLines.length > 0) {
      sections.push(`**Calculation Steps**\n${stepLines.join('\n')}`);
    }
    sections.push(solver.summary);
    if (solver.hazardWarning) {
      sections.push(`**Virtual Laboratory Safety Note:** ${solver.hazardWarning}`);
    }
    if (solver.assumptions) {
      sections.push(`**Model Scope:** ${solver.assumptions}`);
    }
    addVerifiedRef(references, solver.reference);
  } else if (solver.status === 'missing-inputs') {
    provenance.push({ kind: 'clarification', label: 'Missing Solver Inputs' });
    sections.push(
      `**More Values Needed (${solver.solverName})**\n${solver.message}\n${solver.missingFields
        .map((m) => `- Required: ${m}`)
        .join('\n')}`,
    );
    addVerifiedRef(references, solver.reference);
  } else if (solver.status === 'error') {
    provenance.push({ kind: 'fallback', label: `Solver Validation: ${solver.solverName}` });
    sections.push(
      `**Calculation Could Not Be Completed (${solver.solverName})**\n${solver.error}`,
    );
    addVerifiedRef(references, solver.reference);
  }

  // 4. Retrieved Verified SCIENCEVERSE Content
  if (retrieved.length > 0) {
    provenance.push({
      kind: 'retrieved',
      label: `ScienceVerse Library (${retrieved.length})`,
    });

    const primary = retrieved[0];
    const eqBlock =
      primary.equations && primary.equations.length > 0
        ? `\n${primary.equations.map((eq) => `- ${eq}`).join('\n')}`
        : '';
    const noteBlock = primary.modelNote ? `\n**Note:** ${primary.modelNote}` : '';

    sections.push(
      `**From ScienceVerse Library — ${primary.title}**\n${primary.excerpt}${eqBlock}${noteBlock}`,
    );

    if (retrieved.length > 1) {
      const secondaryLines = retrieved
        .slice(1, 3)
        .map((item) => `- **${item.title}** (${item.kind}): ${item.excerpt.slice(0, 140)}${item.excerpt.length > 140 ? '…' : ''}`);
      sections.push(`**Related Verified Resources**\n${secondaryLines.join('\n')}`);
    }

    for (const item of retrieved) {
      addVerifiedRef(references, {
        title: item.title,
        route: item.route,
        kind: item.kind,
        subject: item.subject,
      });
    }
  }

  // 5. Safe Fallback when neither solver nor local retrieval matched cleanly
  if (solver.status === 'none' && retrieved.length === 0) {
    provenance.push({ kind: 'fallback', label: 'No Exact Local Match' });
    sections.push(
      `Your question appears related to **${scope.subject}**, but SCIENCEVERSE’s offline Phase 2 index does not contain a verified matching lesson or formula entry for this specific phrasing.`,
    );
    sections.push(
      'I avoid guessing unverified scientific claims. You can try simpler keywords (e.g., `"cellular respiration"`, `"Ohm’s law"`, `"C6H12O6 molar mass"`), or browse the verified hubs below.',
    );

    if (scope.subject === 'biology' || scope.subject === 'interdisciplinary') {
      addVerifiedRef(references, { title: 'Biology Learning Centre', route: '/biology', kind: 'Resource', subject: 'biology' });
    }
    if (scope.subject === 'chemistry' || scope.subject === 'interdisciplinary') {
      addVerifiedRef(references, { title: 'Chemistry Learning Centre', route: '/chemistry', kind: 'Resource', subject: 'chemistry' });
    }
    if (scope.subject === 'physics' || scope.subject === 'interdisciplinary') {
      addVerifiedRef(references, { title: 'Physics Learning Centre', route: '/physics', kind: 'Resource', subject: 'physics' });
    }
    addVerifiedRef(references, { title: 'Advanced Platform Search', route: '/search', kind: 'Resource', subject: 'interdisciplinary' });
  }

  return {
    content: sections.join('\n\n'),
    detectedLanguage: language,
    subjectScope: solver.status !== 'none' ? solver.subject : scope.subject,
    scopeKind: scope.kind,
    provenance,
    references,
  };
}
