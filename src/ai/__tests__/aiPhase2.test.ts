import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createChatStorage, sanitizeConversation } from '../chatStorage.ts';
import { askScienceVerseAi } from '../engine/askScienceVerseAi.ts';
import { isValidScienceVerseRoute, retrieveScienceKnowledge } from '../engine/knowledgeRetriever.ts';
import { detectQuestionLanguage } from '../engine/languageDetector.ts';
import { classifyScienceScope } from '../engine/scienceScopeGuard.ts';
import { runSolverBridge, type SolverBridgeResult } from '../engine/solverBridge.ts';
import {
  extractAccelerationMs2,
  extractLengthMeters,
  extractMassKg,
  extractResistanceOhm,
  extractTimeSeconds,
  extractVoltageV,
  parseSciLiteral,
} from '../engine/solvers/quantityExtractors.ts';
import type { Conversation } from '../types.ts';

function createBackCompatMockIdb(seedConversations: Conversation[]): IDBFactory {
  const backing = new Map<string, Conversation>(seedConversations.map((c) => [c.id, structuredClone(c)]));

  const scheduleMicro = (fn: () => void) => queueMicrotask(fn);

  return {
    open: () => {
      const openReq: Partial<IDBOpenDBRequest> = {};
      queueMicrotask(() => {
        const db: Partial<IDBDatabase> = {
          objectStoreNames: {
            contains: () => true,
            length: 1,
            item: () => 'conversations',
            [Symbol.iterator]: function* () {
              yield 'conversations';
            },
          } as unknown as DOMStringList,
          transaction: () => {
            const tx: Partial<IDBTransaction> = {};
            let pending = 0;
            let commitScheduled = false;
            const scheduleCommit = () => {
              if (commitScheduled) return;
              commitScheduled = true;
              setTimeout(() => {
                if (pending === 0) tx.oncomplete?.(new Event('complete'));
              }, 0);
            };
            const track = <T>(work: () => T) => {
              const req: Partial<IDBRequest<T>> = {};
              pending += 1;
              scheduleMicro(() => {
                const res = work();
                Object.assign(req, { result: res });
                req.onsuccess?.(new Event('success'));
                pending -= 1;
                if (pending === 0) scheduleCommit();
              });
              return req as IDBRequest<T>;
            };
            tx.objectStore = () =>
              ({
                get: (id: IDBValidKey) => track(() => structuredClone(backing.get(String(id)))),
                getAll: () => track(() => Array.from(backing.values()).map((v) => structuredClone(v))),
                put: (val: Conversation) =>
                  track(() => {
                    backing.set(val.id, structuredClone(val));
                    return val.id;
                  }),
                delete: (id: IDBValidKey) =>
                  track(() => {
                    backing.delete(String(id));
                    return undefined;
                  }),
                clear: () =>
                  track(() => {
                    backing.clear();
                    return undefined;
                  }),
              }) as unknown as IDBObjectStore;
            scheduleCommit();
            return tx as IDBTransaction;
          },
          close: () => undefined,
        };
        Object.assign(openReq, { result: db });
        openReq.onsuccess?.(new Event('success'));
      });
      return openReq as IDBOpenDBRequest;
    },
    cmp: () => 0,
    databases: async () => [],
    deleteDatabase: () => ({} as IDBOpenDBRequest),
  } as IDBFactory;
}

test('languageDetector identifies Tamil, Hindi, Spanish, French, German, and falls back honestly to English', () => {
  const en = detectQuestionLanguage('How does photosynthesis produce glucose?');
  assert.equal(en.code, 'en');
  assert.equal(en.isFallback, false);
  assert.equal(en.translationAvailable, false);
  assert.equal(en.responseLanguage, 'en');

  const ta = detectQuestionLanguage('ஒளிச்சேர்க்கை என்றால் என்ன?');
  assert.equal(ta.code, 'ta');
  assert.equal(ta.script, 'tamil');
  assert.ok(ta.confidence >= 0.8);
  assert.equal(ta.translationAvailable, false);
  assert.equal(ta.responseLanguage, 'en');

  const hi = detectQuestionLanguage('प्रकाश संश्लेषण क्या है?');
  assert.equal(hi.code, 'hi');
  assert.equal(hi.script, 'devanagari');
  assert.ok(hi.confidence >= 0.8);
  assert.equal(hi.translationAvailable, false);

  const es = detectQuestionLanguage('¿Qué es la fotosíntesis en la célula?');
  assert.equal(es.code, 'es');

  const fr = detectQuestionLanguage('Comment fonctionne la photosynthèse dans une cellule ?');
  assert.equal(fr.code, 'fr');

  const de = detectQuestionLanguage('Was ist die Molmasse von Wasser?');
  assert.equal(de.code, 'de');

  // Symbolic / uncertain fallback cleanly defaults to English
  const sym = detectQuestionLanguage('H2O + NaCl');
  assert.equal(sym.code, 'en');
  assert.equal(sym.isFallback, true);

  // Unsupported non-Latin script falls back cleanly to English without claiming translation
  const ar = detectQuestionLanguage('ما هي الكيمياء؟');
  assert.equal(ar.code, 'en');
  assert.equal(ar.isFallback, true);
  assert.equal(ar.script, 'other');

  // Non-English prompt returns honest framing notice + verified English ScienceVerse retrieval (no fake translated prose)
  const taReply = askScienceVerseAi({ prompt: 'ஒளிச்சேர்க்கை என்றால் என்ன?' });
  assert.equal(taReply.detectedLanguage.code, 'ta');
  assert.ok(taReply.content.includes('தமிழ் கேள்வி அடையாளம் காணப்பட்டது'));
  assert.ok(taReply.references.some((r) => r.route.includes('photosynthesis') || r.route === '/simulations/pathways'));
});

test('scienceScopeGuard enforces Bio/Chem/Phys scope, allows everyday words in science, and uses context for ambiguity', () => {
  assert.equal(classifyScienceScope('Explain oxidative phosphorylation in mitochondria').subject, 'biology');
  assert.equal(classifyScienceScope('What is the atomic mass of Carbon?').subject, 'chemistry');
  assert.equal(classifyScienceScope("Explain Ohm's law for resistors in series").subject, 'physics');

  // General-purpose words inside real science questions must NOT trigger false rejection
  const carMotion = classifyScienceScope('How fast does a car accelerate from 0 to 24 m/s in 6 s?');
  assert.equal(carMotion.kind === 'in-scope' || carMotion.kind === 'math-in-science', true);
  assert.equal(carMotion.subject, 'physics');

  // Pure standalone math vs science math
  const pureMath = classifyScienceScope('Solve 2x + 5 = 17');
  assert.equal(pureMath.kind, 'pure-math-redirect');

  const bioMath = classifyScienceScope('Calculate Hardy-Weinberg equilibrium for p = 0.7');
  assert.equal(bioMath.kind, 'math-in-science');
  assert.equal(bioMath.subject, 'biology');

  // Unrelated non-science request
  const recipe = classifyScienceScope('Give me a crispy potato biryani recipe');
  assert.equal(recipe.kind, 'out-of-scope');

  // Ambiguous standalone term clarifies without history, resolves with active history
  const ambig = classifyScienceScope('What is a cell?');
  assert.equal(ambig.kind, 'ambiguous');
  assert.ok((ambig.clarificationOptions?.length ?? 0) >= 2);

  const resolvedWithBioContext = classifyScienceScope('What is a cell?', [
    { id: '1', role: 'user', content: 'Explain mitosis and organelles in biology', createdAt: 100, order: 0, subjectScope: 'biology', scopeKind: 'in-scope' },
  ]);
  assert.equal(resolvedWithBioContext.kind, 'in-scope');
  assert.equal(resolvedWithBioContext.subject, 'biology');
  assert.equal(resolvedWithBioContext.usedConversationContext, true);
});

test('knowledgeRetriever matches Biology, Chemistry, and Physics content with strictly valid internal routes and safe fallback', () => {
  const bioHits = retrieveScienceKnowledge('How does ATP synthase generate ATP using H+ gradients?', 'biology');
  assert.ok(bioHits.length > 0);
  assert.ok(bioHits.every((h) => isValidScienceVerseRoute(h.route)));

  const chemHits = retrieveScienceKnowledge('What is the electron configuration of Carbon?', 'chemistry');
  assert.ok(chemHits.some((h) => h.route === '/chemistry/periodic-table'));

  const physHits = retrieveScienceKnowledge('Compare concave and convex lenses', 'physics');
  assert.ok(physHits.length > 0);
  assert.ok(physHits.every((h) => isValidScienceVerseRoute(h.route)));

  // Completely unmatched nonsense science token combo must fall back honestly without fabricated citations
  const noMatch = askScienceVerseAi({ prompt: 'Explain quantum fluxon photosynthesis xylophone in physics' });
  assert.ok(noMatch.references.every((r) => isValidScienceVerseRoute(r.route)));
});

test('solverBridge uses deterministic ScienceVerse calculators/engines and handles missing or invalid inputs safely', () => {
  // 1. Equation balancer (including KaTeX syntax)
  const bal = askScienceVerseAi({ prompt: 'Balance Fe + O2 -> Fe2O3' });
  assert.ok(bal.content.includes('4 Fe + 3 O2 -> 2 Fe2O3'));
  assert.ok(bal.provenance.some((p) => p.kind === 'calculated'));

  const impossibleBal = runSolverBridge('Balance H2O -> CO2');
  assert.equal(impossibleBal.status, 'error');

  // 2. Molar mass formula parser
  const glucoseMass = runSolverBridge('Find the molar mass of C6H12O6');
  assert.equal(glucoseMass.status, 'solved');
  if (glucoseMass.status === 'solved') {
    assert.equal(glucoseMass.outputs[0].value, '180.156');
    assert.equal(glucoseMass.outputs[0].unit, 'g/mol');
  }

  const badFormula = runSolverBridge('Find molar mass of Xyz123');
  assert.equal(badFormula.status, 'error');

  // 3. Physics kinetic energy + missing input handling
  const keSolved = runSolverBridge('Calculate kinetic energy for mass 4 kg and speed 6 m/s');
  assert.equal(keSolved.status, 'solved');
  if (keSolved.status === 'solved') {
    assert.equal(keSolved.outputs[0].value, '72');
    assert.equal(keSolved.outputs[0].unit, 'J');
  }

  const keMissing = runSolverBridge('Calculate kinetic energy for mass 4 kg');
  assert.equal(keMissing.status, 'missing-inputs');
  if (keMissing.status === 'missing-inputs') {
    assert.ok(keMissing.missingFields.some((f) => f.includes('Speed')));
    assert.equal(isValidScienceVerseRoute(keMissing.reference.route), true);
  }

  // 4. Ohm's Law & Projectile & pH & Na + H2O safety disclaimer
  const ohm = runSolverBridge('Calculate current for 12 V across 24 ohm');
  assert.equal(ohm.status, 'solved');
  if (ohm.status === 'solved') {
    assert.equal(ohm.outputs[0].value, '0.5');
    assert.equal(ohm.outputs[0].unit, 'A');
  }

  const proj = runSolverBridge('Simulate projectile range for 20 m/s at 45 degrees');
  assert.equal(proj.status, 'solved');

  const ph = runSolverBridge('Calculate the pH of 0.001 M H+');
  assert.equal(ph.status, 'solved');
  if (ph.status === 'solved') {
    assert.equal(ph.outputs[0].value, '3.000');
  }

  const naWater = runSolverBridge('What happens when metallic sodium reacts with water?');
  assert.equal(naWater.status, 'solved');
  if (naWater.status === 'solved') {
    assert.ok(Boolean(naWater.hazardWarning));
  }
});

test('IndexedDB chatStorage maintains full backwards compatibility with legacy Phase 1 records', { timeout: 5000 }, async () => {
  // Legacy Phase 1 conversation object lacking any Phase 2 metadata fields
  const legacyConv: Conversation = {
    id: 'conv-legacy-1',
    title: 'Newton Forces',
    createdAt: 1000,
    updatedAt: 1001,
    messages: [
      { id: 'm1', role: 'user', content: 'What is Newton second law?', createdAt: 1000, order: 0 },
    ],
  };

  const normalized = sanitizeConversation(legacyConv);
  assert.equal(normalized.messages.length, 1);
  assert.equal(normalized.messages[0].provenance, undefined);

  const storage = createChatStorage(createBackCompatMockIdb([legacyConv]));
  const listed = await storage.listConversations();
  assert.equal(listed.ok, true);
  assert.equal(listed.data.length, 1);

  const reply = askScienceVerseAi({ prompt: 'Calculate force for 10 kg at 3 m/s^2', history: listed.data[0].messages });
  const appended = await storage.appendMessage(legacyConv.id, 'assistant', reply.content, 2000, {
    detectedLanguage: reply.detectedLanguage,
    subjectScope: reply.subjectScope,
    scopeKind: reply.scopeKind,
    provenance: reply.provenance,
    references: reply.references,
  });

  assert.equal(appended.ok, true);
  assert.equal(appended.data?.messages.length, 2);
  assert.equal(appended.data?.messages[1].provenance?.[0].kind, 'calculated');
  assert.ok((appended.data?.messages[1].references?.length ?? 0) >= 1);
});

test('Phase 2 audit regression suite: pH bases, SI conversions, hydrates, wave speed, optics, Hardy-Weinberg & retrieval quality', () => {
  // 1. Strong bases vs strong acids (0.01 M NaOH -> pH 12.000 Basic; 0.001 M HCl -> pH 3.000 Acidic)
  const naohPh = runSolverBridge('What is the pH of 0.01 M NaOH?');
  assert.equal(naohPh.status, 'solved');
  if (naohPh.status === 'solved') {
    assert.equal(naohPh.outputs[0].value, '12.000');
    assert.equal(naohPh.outputs[4].value, 'Basic (Alkaline)');
  }
  const hclPh = runSolverBridge('Calculate the pH of 0.001 M HCl');
  assert.equal(hclPh.status, 'solved');
  if (hclPh.status === 'solved') {
    assert.equal(hclPh.outputs[0].value, '3.000');
    assert.equal(hclPh.outputs[4].value, 'Acidic');
  }

  // 2. SI mass, length, time, speed & electrical conversions
  const gramForce = runSolverBridge('Calculate force for mass 1500 g and acceleration 2 m/s^2');
  assert.equal(gramForce.status, 'solved');
  if (gramForce.status === 'solved') {
    assert.equal(gramForce.outputs[0].value, '3');
    assert.equal(gramForce.outputs[0].unit, 'N');
  }

  const gramKe = runSolverBridge('Calculate kinetic energy for mass 500 g and speed 4 m/s');
  assert.equal(gramKe.status, 'solved');
  if (gramKe.status === 'solved') {
    assert.equal(gramKe.outputs[0].value, '4');
    assert.equal(gramKe.outputs[0].unit, 'J');
  }

  const kmSpeed = runSolverBridge('Calculate speed for 10 km in 2 hours');
  assert.equal(kmSpeed.status, 'solved');
  if (kmSpeed.status === 'solved') {
    assert.equal(kmSpeed.outputs[1].value, '5');
    assert.equal(kmSpeed.outputs[1].unit, 'km/h');
  }

  const kmhProj = runSolverBridge('Simulate projectile range for 72 km/h at 45 degrees');
  assert.equal(kmhProj.status, 'solved');
  if (kmhProj.status === 'solved') {
    assert.ok(Number(kmhProj.outputs[2].value) > 40 && Number(kmhProj.outputs[2].value) < 42);
  }

  const maKohmOhm = runSolverBridge('Calculate voltage for 500 mA and 2 kΩ');
  assert.equal(maKohmOhm.status, 'solved');
  if (maKohmOhm.status === 'solved') {
    assert.equal(maKohmOhm.outputs[0].value, '1000');
    assert.equal(maKohmOhm.outputs[0].unit, 'V');
  }

  // 3. Dimension-aware unit matching (9.8 m/s^2 must not be matched as height h)
  const peDefaultG = runSolverBridge('Calculate potential energy for 5 kg at height 4 m');
  assert.equal(peDefaultG.status, 'solved');
  if (peDefaultG.status === 'solved') {
    assert.equal(peDefaultG.outputs[0].value, '196.1');
    assert.equal(peDefaultG.outputs[0].unit, 'J');
  }
  const peExplicitG = runSolverBridge('What is potential energy of 5 kg at 9.8 m/s^2 height 4 m?');
  assert.equal(peExplicitG.status, 'solved');
  if (peExplicitG.status === 'solved') {
    assert.equal(peExplicitG.outputs[0].value, '196');
    assert.equal(peExplicitG.outputs[0].unit, 'J');
  }

  // 4. Hydrate formula handling (CuSO4·5H2O ≈ 249.68 g/mol; malformed hydrates return explicit error)
  const hydrate = runSolverBridge('Find molar mass of CuSO4·5H2O');
  assert.equal(hydrate.status, 'solved');
  if (hydrate.status === 'solved') {
    const val = Number(hydrate.outputs[0].value);
    assert.ok(Math.abs(val - 249.68) < 0.05, `Expected ~249.68, got ${val}`);
    assert.equal(hydrate.outputs[0].unit, 'g/mol');
  }
  const badHydrate = runSolverBridge('Find molar mass of CuSO4·5Xyz');
  assert.equal(badHydrate.status, 'error');

  // 5. Wave speed routing before generic speed (440 Hz × 0.78 m = 343.2 m/s)
  const waveSpeed = runSolverBridge('Calculate wave speed for f = 440 Hz and wavelength 0.78 m');
  assert.equal(waveSpeed.status, 'solved');
  if (waveSpeed.status === 'solved') {
    assert.equal(waveSpeed.outputs[0].value, '343.2');
    assert.equal(waveSpeed.outputs[0].unit, 'm/s');
  }

  // 6. Optics lens/mirror routing with sign convention & strict unit checks
  const convexLens = runSolverBridge('Calculate image distance for convex lens f = 15 cm, object distance = 30 cm');
  assert.equal(convexLens.status, 'solved');
  if (convexLens.status === 'solved') {
    assert.equal(convexLens.outputs[0].value, '30');
    assert.equal(convexLens.outputs[0].unit, 'cm');
  }
  const concaveLens = runSolverBridge('Calculate image distance for concave lens f = 15 cm, object distance = 30 cm');
  assert.equal(concaveLens.status, 'solved');
  if (concaveLens.status === 'solved') {
    assert.equal(concaveLens.outputs[0].value, '-10');
    assert.equal(concaveLens.outputs[0].unit, 'cm');
  }
  const lensNoUnit = runSolverBridge('Calculate image distance for convex lens f = 15, object distance = 30');
  assert.equal(lensNoUnit.status, 'missing-inputs');

  // 7. Hardy-Weinberg q -> p and negative/out-of-range error propagation
  const hwFromQ = runSolverBridge('Calculate Hardy-Weinberg for q = 0.3');
  assert.equal(hwFromQ.status, 'solved');
  if (hwFromQ.status === 'solved') {
    assert.ok(hwFromQ.steps.some((s) => s.includes('p = 1 − q') && s.includes('0.7')));
  }
  const hwNeg = runSolverBridge('Calculate Hardy-Weinberg for p = -0.2');
  assert.equal(hwNeg.status, 'error');
  const hwGtOne = runSolverBridge('Calculate Hardy-Weinberg for q = 1.4');
  assert.equal(hwGtOne.status, 'error');

  // 8. Retrieval quality: unique routes, no BMI on stoichiometry, Krebs cycle #1, follow-up context
  const balReply = askScienceVerseAi({ prompt: 'Balance Fe + O2 -> Fe2O3' });
  const balRoutes = balReply.references.map((r) => r.route);
  assert.equal(new Set(balRoutes).size, balRoutes.length);

  const molarReply = askScienceVerseAi({ prompt: 'Find molar mass of Fe2(SO4)3' });
  assert.equal(molarReply.references.some((r) => r.route.includes('bio-bmi')), false);

  const krebsHits = retrieveScienceKnowledge('Explain Krebs cycle intermediates and enzymes', 'biology');
  assert.ok(krebsHits.length > 0);
  assert.match(krebsHits[0].title, /Krebs \(Citric Acid/i);

  const turn1 = askScienceVerseAi({ prompt: 'Explain electric circuits and Ohm law' });
  const followUp = askScienceVerseAi({
    prompt: 'What about the formula?',
    history: [
      { id: 'u1', role: 'user', content: 'Explain electric circuits and Ohm law', createdAt: 10, order: 0 },
      {
        id: 'a1',
        role: 'assistant',
        content: turn1.content,
        createdAt: 11,
        order: 1,
        subjectScope: turn1.subjectScope,
        scopeKind: turn1.scopeKind,
      },
    ],
  });
  assert.ok(followUp.references.some((r) => r.route.includes('ohms-law')));
});

test('Phase 2 blocker fixes: weak acids/bases/buffers, unit case retrieval, subject isolation & capability honesty', () => {
  // 1. Weak acid and weak base non-buffer equilibrium refusals (no fabricated strong-electrolyte pH)
  const weakNonBufferPrompts = [
    'What is the pH of 0.1 M acetic acid?',
    'Calculate the pH of 0.1 M CH3COOH',
    'What is the pH of 0.1 M ethanoic acid?',
    'What is the pH of 0.1 M formic acid?',
    'Calculate pH of 0.05 M HF',
    'What is the pH of 0.02 M H2CO3?',
    'Find pH of 0.1 M citric acid',
    'Calculate the pH of 0.1 M NH3',
    'What is the pH of 0.1 M ammonia?',
    'Calculate the pH of 0.1 M NH4OH',
    'What is the pH of a 0.1 M weak acid?',
    'What is the pH of a 0.1 M weak base?',
  ];

  for (const prompt of weakNonBufferPrompts) {
    const res = runSolverBridge(prompt);
    assert.equal(res.status, 'error', `Expected unsupported equilibrium error for: ${prompt}`);
    if (res.status === 'error') {
      assert.match(res.error, /Ka\/Kb|buffer composition|not yet supported/i);
    }
    const aiRes = askScienceVerseAi({ prompt });
    assert.equal(aiRes.provenance.some((p) => p.kind === 'calculated'), false);
    assert.match(aiRes.content, /Ka\/Kb|equilibrium|buffer composition|not yet supported/i);
  }

  // Buffer queries lacking complete Henderson-Hasselbalch parameters request missing inputs or retrieve buffer resources without fabricating pH
  const incompleteBufferPrompt = runSolverBridge('Calculate the pH of an acetate buffer 0.1 M');
  assert.equal(incompleteBufferPrompt.status, 'missing-inputs');
  if (incompleteBufferPrompt.status === 'missing-inputs') {
    assert.equal(incompleteBufferPrompt.reference.route, '/tools/calculators?subject=chemistry&calc=chem-buffer-ph');
  }
  const conceptualBufferAi = askScienceVerseAi({ prompt: 'What is the pH of a buffer solution?' });
  assert.equal(conceptualBufferAi.provenance.some((p) => p.kind === 'calculated'), false);
  assert.ok(conceptualBufferAi.references.some((r) => isValidScienceVerseRoute(r.route)));

  // Preserved strong-electrolyte calculations
  const hcl = runSolverBridge('What is the pH of 0.01 M HCl?');
  assert.equal(hcl.status, 'solved');
  if (hcl.status === 'solved') assert.equal(hcl.outputs[0].value, '2.000');

  const naoh = runSolverBridge('What is the pH of 0.01 M NaOH?');
  assert.equal(naoh.status, 'solved');
  if (naoh.status === 'solved') assert.equal(naoh.outputs[0].value, '12.000');

  const koh = runSolverBridge('What is the pH of 0.01 M KOH?');
  assert.equal(koh.status, 'solved');
  if (koh.status === 'solved') assert.equal(koh.outputs[0].value, '12.000');

  const caoh2 = runSolverBridge('What is the pH of 0.005 M Ca(OH)2?');
  assert.equal(caoh2.status, 'solved');
  if (caoh2.status === 'solved') assert.equal(caoh2.outputs[0].value, '12.000');

  const h2so4 = runSolverBridge('What is the pH of 0.005 M H2SO4?');
  assert.equal(h2so4.status, 'solved');
  if (h2so4.status === 'solved') assert.equal(h2so4.outputs[0].value, '2.000');

  // 2. Unit case preservation: mA + kΩ must match Ohm's Law without Newton's Laws false positive
  const ohmHits = retrieveScienceKnowledge('Calculate voltage for 500 mA and 2 kΩ', 'physics');
  assert.ok(ohmHits.length > 0);
  assert.equal(ohmHits.some((h) => h.route.includes('phys-ohms-law')), true);
  assert.equal(ohmHits.some((h) => h.route.includes('newtons-laws')), false);
  assert.equal(ohmHits.some((h) => h.route.includes('phys-force')), false);

  const ohmFull = askScienceVerseAi({ prompt: 'Calculate voltage for 500 mA and 2 kΩ' });
  assert.equal(ohmFull.references[0]?.route, '/tools/calculators?subject=physics&calc=phys-ohms-law');
  assert.equal(ohmFull.references.some((r) => r.route.includes('newtons-laws')), false);
  assert.match(ohmFull.content, /1000\s*V/);

  // Genuine Newton second law "F = ma" still retrieves Newton's Laws cleanly
  const newtonHits = retrieveScienceKnowledge('What is F = ma in physics?', 'physics');
  assert.equal(newtonHits.some((h) => h.route.includes('newtons-laws')), true);

  // 3. Multi-turn context isolation: Biology -> Physics -> Physics follow-up
  const bioTurn = askScienceVerseAi({ prompt: 'Explain cellular respiration and ATP yield' });
  const physTurn = askScienceVerseAi({
    prompt: 'Calculate force for 10 kg at 3 m/s^2',
    history: [
      { id: 'b-u1', role: 'user', content: 'Explain cellular respiration and ATP yield', createdAt: 100, order: 0 },
      {
        id: 'b-a1',
        role: 'assistant',
        content: bioTurn.content,
        createdAt: 101,
        order: 1,
        subjectScope: bioTurn.subjectScope,
        scopeKind: bioTurn.scopeKind,
      },
    ],
  });
  assert.equal(physTurn.subjectScope, 'physics');
  assert.match(physTurn.content, /30\s*N/);

  const physFollowUp = askScienceVerseAi({
    prompt: 'What about the formula?',
    history: [
      { id: 'b-u1', role: 'user', content: 'Explain cellular respiration and ATP yield', createdAt: 100, order: 0 },
      {
        id: 'b-a1',
        role: 'assistant',
        content: bioTurn.content,
        createdAt: 101,
        order: 1,
        subjectScope: bioTurn.subjectScope,
        scopeKind: bioTurn.scopeKind,
      },
      { id: 'p-u2', role: 'user', content: 'Calculate force for 10 kg at 3 m/s^2', createdAt: 200, order: 2 },
      {
        id: 'p-a2',
        role: 'assistant',
        content: physTurn.content,
        createdAt: 201,
        order: 3,
        subjectScope: physTurn.subjectScope,
        scopeKind: physTurn.scopeKind,
      },
      // Simulate FloatingAiWidget persisting the current user turn before calling askScienceVerseAi
      { id: 'p-u3', role: 'user', content: 'What about the formula?', createdAt: 300, order: 4 },
    ],
  });
  assert.equal(physFollowUp.subjectScope, 'physics');
  assert.equal(physFollowUp.references.every((r) => r.subject === 'physics' || r.subject === 'interdisciplinary'), true);
  assert.equal(physFollowUp.references.some((r) => r.route.includes('phys-force') || r.route.includes('newtons-laws')), true);
  assert.equal(physFollowUp.references.some((r) => /respiration|pathways/i.test(r.route + r.title)), false);

  // Same-subject follow-up retention (Biology -> Biology follow-up)
  const bioFollowUp = askScienceVerseAi({
    prompt: 'Explain more about the stages',
    history: [
      { id: 'b-u1', role: 'user', content: 'Explain cellular respiration and ATP yield', createdAt: 100, order: 0 },
      {
        id: 'b-a1',
        role: 'assistant',
        content: bioTurn.content,
        createdAt: 101,
        order: 1,
        subjectScope: bioTurn.subjectScope,
        scopeKind: bioTurn.scopeKind,
      },
    ],
  });
  assert.equal(bioFollowUp.subjectScope, 'biology');
  assert.ok(bioFollowUp.references.some((r) => /respiration|pathways/i.test(r.route + r.title)));

  // 4. Honest unsupported capability handling for translation and image analysis
  const translateTamil = askScienceVerseAi({ prompt: 'Translate photosynthesis into Tamil' });
  assert.match(translateTamil.content, /translation is not yet supported/i);
  assert.equal(translateTamil.references.length, 0);

  const translateHindi = askScienceVerseAi({ prompt: 'Translate this explanation into Hindi' });
  assert.match(translateHindi.content, /translation is not yet supported/i);
  assert.equal(translateHindi.references.length, 0);

  const analyzeMicroscopeImg = askScienceVerseAi({ prompt: 'Analyze this microscope image' });
  assert.match(analyzeMicroscopeImg.content, /image and diagram analysis is not yet implemented/i);
  assert.match(analyzeMicroscopeImg.content, /type your|describe/i);
  assert.equal(analyzeMicroscopeImg.references.length, 0);

  const shownInImg = askScienceVerseAi({ prompt: 'What is shown in this image?' });
  assert.match(shownInImg.content, /image and diagram analysis is not yet implemented/i);
  assert.equal(shownInImg.references.length, 0);

  const identifyDiagram = askScienceVerseAi({ prompt: 'Identify this diagram' });
  assert.match(identifyDiagram.content, /image and diagram analysis is not yet implemented/i);
  assert.equal(identifyDiagram.references.length, 0);

  // Preserved normal questions (photosynthesis, microscope, magnification, bio translation, optics image distance)
  const photoNormal = askScienceVerseAi({ prompt: 'Explain photosynthesis' });
  assert.equal(photoNormal.subjectScope, 'biology');
  assert.ok(photoNormal.references.length > 0);
  assert.doesNotMatch(photoNormal.content, /not yet supported/i);

  const microNormal = askScienceVerseAi({ prompt: 'What is a microscope?' });
  assert.equal(microNormal.subjectScope, 'biology');
  assert.ok(microNormal.references.length > 0);
  assert.doesNotMatch(microNormal.content, /not yet implemented/i);

  const microMagNormal = askScienceVerseAi({ prompt: 'Explain microscope magnification' });
  assert.ok(microMagNormal.subjectScope === 'biology' || microMagNormal.subjectScope === 'interdisciplinary');
  assert.ok(microMagNormal.references.length > 0);
  assert.doesNotMatch(microMagNormal.content, /not yet implemented/i);

  const bioTranslationNormal = askScienceVerseAi({ prompt: 'How do ribosomes translate mRNA into protein?' });
  assert.equal(bioTranslationNormal.subjectScope, 'biology');
  assert.doesNotMatch(bioTranslationNormal.content, /translation is not yet supported/i);
});

test('Phase 5 Subgroup 1: AI solverBridge integration for all 5 Phase 4 calculators & safeguards', () => {
  // 1. phys-heat-thermal (Sensible Q = mcΔT & Latent Q = mL + SI conversions & mode separation)
  const sensibleSolved = askScienceVerseAi({
    prompt: 'Calculate sensible heat for 2 kg of water with specific heat capacity 4186 J/(kg·K) heated from 20 °C to 30 °C',
  });
  assert.equal(sensibleSolved.subjectScope, 'physics');
  assert.ok(sensibleSolved.provenance.some((p) => p.kind === 'calculated'));
  assert.match(sensibleSolved.content, /83720\s*J/);
  assert.equal(
    sensibleSolved.references.some((r) => r.route === '/tools/calculators?subject=physics&calc=phys-heat-thermal'),
    true,
  );

  const latentSolved = runSolverBridge('Calculate latent heat for 500 g of ice with L = 334 kJ/kg');
  assert.equal(latentSolved.status, 'solved');
  if (latentSolved.status === 'solved') {
    assert.equal(Number(latentSolved.outputs[1].value), 167); // 0.5 kg * 334 kJ/kg = 167 kJ
    assert.equal(
      latentSolved.reference.route,
      '/tools/calculators?subject=physics&calc=phys-heat-thermal&mode=latent',
    );
  }

  const heatMissing = runSolverBridge('Calculate sensible heat for 2 kg water');
  assert.equal(heatMissing.status, 'missing-inputs');
  if (heatMissing.status === 'missing-inputs') {
    assert.equal(heatMissing.reference.route, '/tools/calculators?subject=physics&calc=phys-heat-thermal');
    assert.ok(heatMissing.missingFields.length >= 2);
  }

  const heatMixedMode = runSolverBridge('Calculate latent heat with specific heat 4186 J/(kg·K) from 20 C to 30 C');
  assert.equal(heatMixedMode.status, 'error');

  // 2. chem-buffer-ph (Modes A-D, unit conversion, and weak-acid non-buffer separation)
  const bufferPka = askScienceVerseAi({
    prompt: 'Calculate buffer pH for pKa = 4.76 with conjugate base [A-] = 0.20 M and weak acid [HA] = 0.10 M',
  });
  assert.equal(bufferPka.subjectScope, 'chemistry');
  assert.ok(bufferPka.provenance.some((p) => p.kind === 'calculated'));
  assert.ok(Math.abs(Number(bufferPka.content.match(/`([\d.]+)`/)?.[1]) - (4.76 + Math.log10(2))) < 0.01);
  assert.equal(
    bufferPka.references.some((r) => r.route === '/tools/calculators?subject=chemistry&calc=chem-buffer-ph'),
    true,
  );

  const bufferKa = runSolverBridge('Calculate buffer pH for Ka = 1.8e-5, [A-] = 50 mM, [HA] = 0.10 M');
  assert.equal(bufferKa.status, 'solved');
  if (bufferKa.status === 'solved') {
    const expectedPh = -Math.log10(1.8e-5) + Math.log10(0.05 / 0.1);
    assert.ok(Math.abs(Number(bufferKa.outputs[1].value) - expectedPh) < 0.005);
    assert.equal(bufferKa.reference.route, '/tools/calculators?subject=chemistry&calc=chem-buffer-ph&mode=ka');
  }

  const bufferReqBase = runSolverBridge('Find required conjugate base [A-] for target pH = 5.76, pKa = 4.76, [HA] = 0.10 M');
  assert.equal(bufferReqBase.status, 'solved');
  if (bufferReqBase.status === 'solved') {
    assert.ok(Math.abs(Number(bufferReqBase.outputs[0].value) - 1.0) < 0.005);
    assert.equal(bufferReqBase.reference.route, '/tools/calculators?subject=chemistry&calc=chem-buffer-ph&mode=base');
  }

  const bufferInvalid = runSolverBridge('Calculate buffer pH for pKa = 4.76, [A-] = -0.1 M, [HA] = 0.1 M');
  assert.equal(bufferInvalid.status, 'error');

  // Unbuffered weak acid even WITH Ka must NEVER route to Henderson-Hasselbalch
  const unbufferedWeakAcidWithKa = runSolverBridge('What is the pH of 0.1 M acetic acid with Ka = 1.8e-5?');
  assert.equal(unbufferedWeakAcidWithKa.status, 'error');
  if (unbufferedWeakAcidWithKa.status === 'error') {
    assert.equal(unbufferedWeakAcidWithKa.reference.route, '/tools/calculators?subject=chemistry&calc=chem-ph');
  }

  // 3. chem-equilibrium (Kc, Qc, 1:1 ICE, Gibbs K + balancing safeguard)
  const eqKc = askScienceVerseAi({
    prompt: 'Calculate equilibrium constant Kc for a = 1, b = 2, c = 1, d = 1 with [A] = 0.5 M, [B] = 0.5 M, [C] = 1.0 M, [D] = 0.5 M',
  });
  assert.equal(eqKc.subjectScope, 'chemistry');
  assert.ok(eqKc.provenance.some((p) => p.kind === 'calculated'));
  assert.match(eqKc.content, /`4 dimensionless`/);
  assert.equal(
    eqKc.references.some((r) => r.route === '/tools/calculators?subject=chemistry&calc=chem-equilibrium'),
    true,
  );

  const eqIce = runSolverBridge('Solve ICE table for [A]0 = 1.0 M, [B]0 = 0 M, Kc = 4');
  assert.equal(eqIce.status, 'solved');
  if (eqIce.status === 'solved') {
    assert.equal(Number(eqIce.outputs[0].value), 0.8);
    assert.equal(Number(eqIce.outputs[1].value), 0.2);
    assert.equal(Number(eqIce.outputs[2].value), 0.8);
    assert.equal(eqIce.reference.route, '/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=ice');
  }

  const eqGibbs = runSolverBridge('Find equilibrium constant K from ΔG° = -5.708 kJ/mol at 298.15 K');
  assert.equal(eqGibbs.status, 'solved');
  if (eqGibbs.status === 'solved') {
    assert.ok(Math.abs(Number(eqGibbs.outputs[0].value) - 10) < 0.05);
    assert.equal(eqGibbs.reference.route, '/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=gibbs');
  }

  const eqMissing = runSolverBridge('Calculate equilibrium constant Kc for [A] = 0.5 M');
  assert.equal(eqMissing.status, 'missing-inputs');
  if (eqMissing.status === 'missing-inputs') {
    assert.equal(eqMissing.reference.route, '/tools/calculators?subject=chemistry&calc=chem-equilibrium');
  }

  // 4. chem-electrochemistry (Cell, Gibbs, eq K, Nernst + reduction sign safeguard & no Ohm false positive)
  const ecCell = askScienceVerseAi({
    prompt: 'Calculate standard cell potential for cathode = 0.34 V and anode = -0.76 V',
  });
  assert.equal(ecCell.subjectScope, 'chemistry');
  assert.ok(ecCell.provenance.some((p) => p.kind === 'calculated'));
  assert.match(ecCell.content, /1\.1\s*V/);
  assert.equal(ecCell.references.some((r) => r.route.includes('phys-ohms-law')), false);
  assert.equal(ecCell.references.some((r) => r.route.includes('cell-division') || /bio-cell/i.test(r.route)), false);
  assert.equal(
    ecCell.references.some((r) => r.route === '/tools/calculators?subject=chemistry&calc=chem-electrochemistry'),
    true,
  );

  const ecGibbs = runSolverBridge('Calculate electrochemistry Gibbs free energy for E°cell = 1.10 V and n = 2');
  assert.equal(ecGibbs.status, 'solved');
  if (ecGibbs.status === 'solved') {
    assert.ok(Math.abs(Number(ecGibbs.outputs[0].value) - (-212.27)) < 0.1);
    assert.equal(
      ecGibbs.reference.route,
      '/tools/calculators?subject=chemistry&calc=chem-electrochemistry&mode=gibbs',
    );
  }

  const ecNernst = runSolverBridge('Calculate Nernst potential for E° = 1.10 V, n = 2, T = 298.15 K, Q = 0.01');
  assert.equal(ecNernst.status, 'solved');
  if (ecNernst.status === 'solved') {
    const expectedE = 1.1 - ((8.314462618 * 298.15) / (2 * 96485.33212)) * Math.log(0.01);
    assert.ok(Math.abs(Number(ecNernst.outputs[0].value) - expectedE) < 0.002);
    assert.equal(
      ecNernst.reference.route,
      '/tools/calculators?subject=chemistry&calc=chem-electrochemistry&mode=nernst',
    );
  }

  const ecMissingT = runSolverBridge('Calculate Nernst potential for E° = 1.10 V, n = 2, Q = 0.01');
  assert.equal(ecMissingT.status, 'missing-inputs');
  if (ecMissingT.status === 'missing-inputs') {
    assert.ok(ecMissingT.missingFields.some((f) => f.includes('Temperature')));
    assert.equal(
      ecMissingT.reference.route,
      '/tools/calculators?subject=chemistry&calc=chem-electrochemistry&mode=nernst',
    );
  }

  const ecInvalidOxidation = runSolverBridge('Calculate cell potential using cathode oxidation potential = -0.34 V and anode = -0.76 V');
  assert.equal(ecInvalidOxidation.status, 'error');

  // 5. chem-kinetics (Average rate, rate law, integrated, half-life, Arrhenius + order safeguard)
  const kinHalfLife = askScienceVerseAi({
    prompt: 'Calculate first-order half-life for rate constant k = 0.01 s^-1',
  });
  assert.equal(kinHalfLife.subjectScope, 'chemistry');
  assert.ok(kinHalfLife.provenance.some((p) => p.kind === 'calculated'));
  assert.match(kinHalfLife.content, /69\.315\s*s/);
  assert.equal(
    kinHalfLife.references.some((r) => r.route === '/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=halflife'),
    true,
  );
  // Specific mode link must deduplicate any redundant generic base link for the same calculator
  assert.equal(
    kinHalfLife.references.filter((r) => r.route.includes('calc=chem-kinetics')).length,
    1,
  );

  const kinArrheniusTwoT = runSolverBridge('Calculate Arrhenius k2 for Ea = 50 kJ/mol, k1 = 0.01, T1 = 298.15 K, T2 = 318.15 K');
  assert.equal(kinArrheniusTwoT.status, 'solved');
  if (kinArrheniusTwoT.status === 'solved') {
    const expectedK2 = 0.01 * Math.exp(-(50000 / 8.314462618) * (1 / 318.15 - 1 / 298.15));
    assert.ok(Math.abs(Number(kinArrheniusTwoT.outputs[0].value) - expectedK2) / expectedK2 < 1e-3);
    assert.equal(
      kinArrheniusTwoT.reference.route,
      '/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=arrhenius',
    );
  }

  const kinIntegrated = runSolverBridge('Calculate second-order integrated rate remaining concentration for [A]0 = 1.0 M, k = 0.2, t = 10 s');
  assert.equal(kinIntegrated.status, 'solved');
  if (kinIntegrated.status === 'solved') {
    // 1/[A]t = 1/1 + 0.2*10 = 3 -> [A]t = 1/3 ≈ 0.33333 M
    assert.ok(Math.abs(Number(kinIntegrated.outputs[0].value) - 1 / 3) < 0.001);
    assert.equal(
      kinIntegrated.reference.route,
      '/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=integrated',
    );
  }

  const kinMissingOrder = runSolverBridge('Calculate chemical kinetics half-life for k = 0.05 s^-1');
  assert.equal(kinMissingOrder.status, 'missing-inputs');
  if (kinMissingOrder.status === 'missing-inputs') {
    assert.ok(kinMissingOrder.missingFields.some((f) => /order/i.test(f)));
    assert.equal(kinMissingOrder.reference.route, '/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=halflife');
  }

  const kinUnsupportedOrder = runSolverBridge('Calculate third-order kinetics half-life for k = 0.05');
  assert.equal(kinUnsupportedOrder.status, 'error');

  // Verify every new route generated by the AI passes isValidScienceVerseRoute strictly
  for (const reply of [sensibleSolved, bufferPka, eqKc, ecCell, kinHalfLife]) {
    assert.ok(reply.references.every((r) => isValidScienceVerseRoute(r.route)));
  }

  // Representative regression checks on existing AI solver routes
  assert.equal(runSolverBridge('What is the pH of 0.01 M NaOH?').status, 'solved');
  assert.equal(runSolverBridge('Find molar mass of CuSO4·5H2O').status, 'solved');
  assert.equal(runSolverBridge('Calculate voltage for 500 mA and 2 kΩ').status, 'solved');
  assert.equal(runSolverBridge('Calculate Hardy-Weinberg for q = 0.3').status, 'solved');
});

test('Phase 5 Subgroup 2A: AI route validation with modes & electrochemical vs biological cell retrieval', () => {
  // 1. Strict calculator route validation including ?mode= and ?solveFor=
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=ice'),
    true,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-electrochemistry&mode=nernst'),
    true,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=arrhenius'),
    true,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=physics&calc=phys-heat-thermal&mode=latent'),
    true,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-buffer-ph&mode=base'),
    true,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=physics&calc=phys-ohms-law&solveFor=V'),
    true,
  );

  // Reject invalid calculator IDs, wrong subjects, unsupported modes, and extra arbitrary params
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=unknown&mode=ice'),
    false,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=physics&calc=chem-equilibrium&mode=ice'),
    false,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=not-a-mode'),
    false,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=chemistry&calc=chem-equilibrium&mode=ice&inject=foo'),
    false,
  );
  assert.equal(
    isValidScienceVerseRoute('/tools/calculators?subject=biology&calc=bio-bmi&mode=ice'),
    false,
  );

  // 2. Electrochemical queries must not retrieve irrelevant Biology Cell Division / cell topics
  const electroHits = retrieveScienceKnowledge(
    'Calculate standard cell potential for cathode = 0.34 V and anode = -0.76 V',
    'chemistry',
    6,
  );
  assert.equal(electroHits.some((h) => /cell-division|prokaryotic-and-eukaryotic/i.test(h.route)), false);
  assert.equal(electroHits.some((h) => h.id === 'calc-bio-cell-division'), false);
  assert.equal(electroHits.some((h) => h.route.includes('electrochemistry')), true);

  const nernstHits = retrieveScienceKnowledge(
    'Explain Nernst equation for an electrochemical cell with Q = 0.01',
    'chemistry',
    6,
  );
  assert.equal(nernstHits.some((h) => h.id.startsWith('bio-cell-')), false);

  // 3. Genuine Biology cell queries must still retrieve Cell Division and Cell Structure intact
  const bioCellDiv = retrieveScienceKnowledge('Explain cell division, mitosis, and meiosis', 'biology', 4);
  assert.equal(bioCellDiv[0]?.route, '/topic/biology/cell-division-mitosis-and-meiosis');

  const bioCells = retrieveScienceKnowledge('Compare prokaryotic and eukaryotic cells', 'biology', 4);
  assert.equal(bioCells[0]?.route, '/topic/biology/prokaryotic-and-eukaryotic-cells');

  const bioSimpleCell = askScienceVerseAi({ prompt: 'Explain mitosis and cell division' });
  assert.equal(bioSimpleCell.subjectScope, 'biology');
  assert.equal(
    bioSimpleCell.references.some((r) => r.route === '/topic/biology/cell-division-mitosis-and-meiosis'),
    true,
  );

  // Ambiguous single word "cell" must still trigger clarification rather than getting suppressed
  const ambigCell = classifyScienceScope('What is a cell?');
  assert.equal(ambigCell.kind, 'ambiguous');
  const whatIsCellHits = retrieveScienceKnowledge('What is a cell?', 'biology', 4);
  assert.equal(whatIsCellHits.some((h) => h.id.startsWith('bio-cell-')), true);
});

test('Phase 5 Subgroup 2B: AI pathway references, Explorer & Lab route validation', () => {
  // Valid and invalid Explorer, Lab, and Pathway routes
  assert.equal(isValidScienceVerseRoute('/explorer-3d?model=mol-benzene'), true);
  assert.equal(isValidScienceVerseRoute('/explorer-3d?model=nonexistent'), false);
  assert.equal(isValidScienceVerseRoute('/labs?lab=chemistry'), true);
  assert.equal(isValidScienceVerseRoute('/labs?lab=nonexistent'), false);
  assert.equal(isValidScienceVerseRoute('/simulations/pathways?pathway=krebs-3d'), true);
  assert.equal(isValidScienceVerseRoute('/simulations/pathways?pathway=nonexistent'), false);

  // Specific AI pathway links returned cleanly when query targets a known pathway
  const krebsAi = askScienceVerseAi({ prompt: 'Explain the Krebs cycle reactions in mitochondria' });
  assert.equal(krebsAi.subjectScope, 'biology');
  assert.equal(
    krebsAi.references.some((r) => r.route === '/simulations/pathways?pathway=krebs-3d'),
    true,
  );

  // Unmatched / non-existent biology phrase must not invent fake pathway deep links
  const bogusBio = askScienceVerseAi({ prompt: 'Explain quantum flubber synthesis pathway in biology' });
  assert.equal(bogusBio.references.every((r) => isValidScienceVerseRoute(r.route)), true);
  assert.equal(bogusBio.references.some((r) => r.route.includes('flubber')), false);
});

test('Phase 5 Subgroup 3C-2: AI Scope Guard recognizes supported 3D Explorer models while rejecting unrelated 3D & upload prompts', () => {
  // Supported Chemistry 3D Explorer models
  const benzeneScope = classifyScienceScope('Inspect benzene 3D model');
  assert.equal(benzeneScope.kind, 'in-scope');
  assert.equal(benzeneScope.subject, 'chemistry');
  const benzeneAi = askScienceVerseAi({ prompt: 'Inspect benzene 3D model' });
  assert.equal(benzeneAi.subjectScope, 'chemistry');
  assert.ok(benzeneAi.references.some((r) => r.route === '/explorer-3d?model=mol-benzene'));

  const ethanolScope = classifyScienceScope('Show ethanol 3D model');
  assert.equal(ethanolScope.kind, 'in-scope');
  assert.equal(ethanolScope.subject, 'chemistry');
  const ethanolAi = askScienceVerseAi({ prompt: 'Show ethanol 3D model' });
  assert.ok(ethanolAi.references.some((r) => r.route === '/explorer-3d?model=mol-ethanol'));

  const ammoniaScope = classifyScienceScope('Show ammonia molecule');
  assert.equal(ammoniaScope.kind, 'in-scope');
  assert.equal(ammoniaScope.subject, 'chemistry');
  const ammoniaAi = askScienceVerseAi({ prompt: 'Show ammonia molecule' });
  assert.ok(ammoniaAi.references.some((r) => r.route === '/explorer-3d?model=mol-ammonia'));

  const molecularExplore = classifyScienceScope('Explore a supported molecular structure');
  assert.equal(molecularExplore.kind, 'in-scope');
  assert.equal(molecularExplore.subject, 'chemistry');

  // Supported Biology and Physics 3D Explorer models preserve their respective subjects
  const bioModelScope = classifyScienceScope('Inspect animal cell 3D model');
  assert.equal(bioModelScope.kind, 'in-scope');
  assert.equal(bioModelScope.subject, 'biology');
  const bioModelAi = askScienceVerseAi({ prompt: 'Inspect animal cell 3D model' });
  assert.ok(bioModelAi.references.some((r) => r.route === '/explorer-3d?model=bio-cell-3d'));

  const physModelScope = classifyScienceScope('Show EM wave 3D model');
  assert.equal(physModelScope.kind, 'in-scope');
  assert.equal(physModelScope.subject, 'physics');
  const physModelAi = askScienceVerseAi({ prompt: 'Show EM wave 3D model' });
  assert.ok(physModelAi.references.some((r) => r.route === '/explorer-3d?model=phys-em-wave-3d'));

  // Generic/unrelated "3D model" requests must NOT be misclassified as chemistry or science
  assert.equal(classifyScienceScope('Show a car 3D model').kind, 'out-of-scope');
  assert.equal(classifyScienceScope('Inspect toaster 3D model').kind, 'out-of-scope');

  // Uploaded-image vision refusal boundary must remain strictly intact even when compound names appear
  const uploadedBenzene = classifyScienceScope('Analyze this uploaded benzene diagram');
  assert.equal(uploadedBenzene.kind, 'out-of-scope');
  assert.equal(uploadedBenzene.unsupportedCapability, 'image-analysis');
  const uploadedBenzeneAi = askScienceVerseAi({ prompt: 'Analyze this uploaded benzene diagram' });
  assert.ok(uploadedBenzeneAi.provenance.some((p) => p.label.includes('Image Analysis')));

  // Existing out-of-scope and ambiguous refusal behavior remains intact
  assert.equal(classifyScienceScope('Give me a crispy potato biryani recipe').kind, 'out-of-scope');
  assert.equal(classifyScienceScope('What is a cell?').kind, 'ambiguous');
});

test('Phase 5 Subgroup 3C-4: AI solverBridge modular boundaries, extractors, 17 calculators & 4 standalone simulations', () => {
  // 1. Representative quantity extraction & unit conversion disambiguation
  const massAccelPrompt = '100 g mass at 9.8 m/s²';
  const extractedMass = extractMassKg(massAccelPrompt);
  assert.equal(extractedMass?.value, 0.1);
  assert.match(extractedMass?.conversionNote ?? '', /100 g = 0\.1 kg/);
  assert.equal(extractLengthMeters(massAccelPrompt), null); // Must NOT match 9.8 m/s² as distance
  assert.equal(extractAccelerationMs2(massAccelPrompt), 9.8);

  const forceSmallMass = runSolverBridge('Calculate net force for 100 g mass at 9.8 m/s²');
  assert.equal(forceSmallMass.status, 'solved');
  if (forceSmallMass.status === 'solved') {
    assert.ok(Math.abs(Number(forceSmallMass.outputs[0].value) - 0.98) < 1e-4);
    assert.equal(forceSmallMass.reference.route, '/tools/calculators?subject=physics&calc=phys-force');
  }

  // Compound rate units s^-1 must never be misread as elapsed time
  assert.equal(extractTimeSeconds('k = 0.045 s^-1'), null);
  const kinRateConst = runSolverBridge('Calculate first-order half-life for k = 0.045 s^-1');
  assert.equal(kinRateConst.status, 'solved');
  if (kinRateConst.status === 'solved') {
    assert.ok(Math.abs(Number(kinRateConst.outputs[0].value) - Math.LN2 / 0.045) < 0.05);
    assert.equal(kinRateConst.reference.route, '/tools/calculators?subject=chemistry&calc=chem-kinetics&mode=halflife');
  }

  // Millivolt + kiloohm electrical unit normalization
  const ohmMvPrompt = 'V = 500 mV, R = 2 kΩ';
  assert.equal(extractVoltageV(ohmMvPrompt)?.value, 0.5);
  assert.equal(extractResistanceOhm(ohmMvPrompt)?.value, 2000);
  const ohmMvSolved = runSolverBridge(`Calculate current for ${ohmMvPrompt}`);
  assert.equal(ohmMvSolved.status, 'solved');
  if (ohmMvSolved.status === 'solved') {
    assert.ok(Math.abs(Number(ohmMvSolved.outputs[0].value) - 0.00025) < 1e-7);
    assert.equal(ohmMvSolved.outputs[0].unit, 'A');
    assert.equal(ohmMvSolved.reference.route, '/tools/calculators?subject=physics&calc=phys-ohms-law');
  }

  // Scientific notation literals
  assert.equal(parseSciLiteral('1.8 × 10^-5'), 1.8e-5);
  assert.equal(parseSciLiteral('2.5e-4'), 2.5e-4);

  // 2. Remaining integrated calculator IDs & edge boundaries
  // chem-molarity (L & mL + zero/negative guard)
  const molarityMl = runSolverBridge('Calculate molarity for 0.5 mol solute in 250 mL solution');
  assert.equal(molarityMl.status, 'solved');
  if (molarityMl.status === 'solved') {
    assert.equal(molarityMl.outputs[0].value, '2');
    assert.equal(molarityMl.reference.route, '/tools/calculators?subject=chemistry&calc=chem-molarity');
  }
  const molarityZeroVol = runSolverBridge('Calculate molarity for 0.5 mol in 0 L');
  assert.equal(molarityZeroVol.status, 'error');

  // phys-mirror (concave & convex mirrors + missing unit rejection)
  const concaveMirror = runSolverBridge('Calculate image distance for concave mirror f = 10 cm, object distance = 25 cm');
  assert.equal(concaveMirror.status, 'solved');
  if (concaveMirror.status === 'solved') {
    assert.ok(Math.abs(Number(concaveMirror.outputs[0].value) - 50 / 3) < 0.02);
    assert.equal(concaveMirror.reference.route, '/tools/calculators?subject=physics&calc=phys-mirror');
  }
  const convexMirror = runSolverBridge('Calculate image distance for convex mirror f = 15 cm, object distance = 30 cm');
  assert.equal(convexMirror.status, 'solved');
  if (convexMirror.status === 'solved') {
    assert.equal(convexMirror.outputs[0].value, '-10');
  }

  // phys-speed & zero/negative boundaries
  const speedMs = runSolverBridge('Calculate speed for 150 m in 30 s');
  assert.equal(speedMs.status, 'solved');
  if (speedMs.status === 'solved') {
    assert.equal(speedMs.outputs[0].value, '5');
    assert.equal(speedMs.reference.route, '/tools/calculators?subject=physics&calc=phys-speed');
  }
  const speedZeroT = runSolverBridge('Calculate speed for 150 m in 0 s');
  assert.equal(speedZeroT.status, 'error');

  // 4. All 4 standalone simulations + error/boundary propagation
  // Simulation 1: Chemical Equation Balancer
  const balMissing = runSolverBridge('Balance equation for iron rusting');
  assert.equal(balMissing.status, 'missing-inputs');
  // Simulation 2: Validated Mixture Lookup
  const mixCaco3Hcl = runSolverBridge('What happens when CaCO3 reacts with HCl?');
  assert.equal(mixCaco3Hcl.status, 'solved');
  if (mixCaco3Hcl.status === 'solved') {
    assert.equal(mixCaco3Hcl.reference.route, '/simulations/reactions');
  }
  // Simulation 3: Projectile Motion error bounds
  const projBadAngle = runSolverBridge('Simulate projectile for 20 m/s at 95 degrees');
  assert.equal(projBadAngle.status, 'error');
  // Simulation 4: Snell's Law Refraction & Total Internal Reflection
  const snellSolved = runSolverBridge('Calculate Snell refraction for n1 = 1.0, n2 = 1.5, 30°');
  assert.equal(snellSolved.status, 'solved');
  if (snellSolved.status === 'solved') {
    assert.ok(Math.abs(Number(snellSolved.outputs[0].value) - 19.47) < 0.1);
    assert.equal(snellSolved.reference.route, '/simulations/physics');
  }
  const snellTir = runSolverBridge('Calculate Snell refraction for n1 = 1.5, n2 = 1.0, 60°');
  assert.equal(snellTir.status, 'solved');
  if (snellTir.status === 'solved') {
    assert.match(snellTir.outputs[0].value, /Total Internal Reflection/i);
  }
  const snellBadAngle = runSolverBridge('Calculate Snell refraction for n1 = 1.5, n2 = 1.0, 90°');
  assert.equal(snellBadAngle.status, 'error');

  // Overflow / non-finite numerical result protection
  const overflowEquilibrium = runSolverBridge(
    'Find equilibrium constant K from ΔG° = -500000 kJ/mol at 298.15 K',
  );
  assert.equal(overflowEquilibrium.status, 'error');

  // Complete 17-calculator route coverage & valid internal routes check
  const representativePrompts: Array<{ expectedCalcId: string; prompt: string }> = [
    { expectedCalcId: 'bio-hardy-weinberg', prompt: 'Calculate Hardy-Weinberg for p = 0.6' },
    { expectedCalcId: 'chem-molecular-mass', prompt: 'Find molar mass of H2O' },
    { expectedCalcId: 'chem-electrochemistry', prompt: 'Calculate cell potential for cathode = 0.34 V and anode = -0.76 V' },
    { expectedCalcId: 'chem-buffer-ph', prompt: 'Calculate buffer pH for pKa = 4.76, [A-] = 0.2 M, [HA] = 0.2 M' },
    { expectedCalcId: 'chem-equilibrium', prompt: 'Solve ICE table for [A]0 = 1.0 M, [B]0 = 0 M, Kc = 4' },
    { expectedCalcId: 'chem-kinetics', prompt: 'Calculate first-order half-life for k = 0.045 s^-1' },
    { expectedCalcId: 'chem-ph', prompt: 'What is the pH of 0.01 M HCl?' },
    { expectedCalcId: 'chem-molarity', prompt: 'Calculate molarity for 2 mol in 1 L' },
    { expectedCalcId: 'phys-heat-thermal', prompt: 'Calculate latent heat for 1 kg with L = 334 kJ/kg' },
    { expectedCalcId: 'phys-wave-speed', prompt: 'Calculate wave speed for 500 Hz and wavelength 0.5 m' },
    { expectedCalcId: 'phys-lens', prompt: 'Calculate image distance for convex lens f = 15 cm, object distance = 30 cm' },
    { expectedCalcId: 'phys-mirror', prompt: 'Calculate image distance for concave mirror f = 10 cm, object distance = 25 cm' },
    { expectedCalcId: 'phys-ohms-law', prompt: 'Calculate current for V = 500 mV, R = 2 kΩ' },
    { expectedCalcId: 'phys-kinetic-energy', prompt: 'Calculate kinetic energy for mass 2 kg and speed 3 m/s' },
    { expectedCalcId: 'phys-potential-energy', prompt: 'Calculate potential energy for 100 g mass at 9.8 m/s² height 2 m' },
    { expectedCalcId: 'phys-force', prompt: 'Calculate force for 100 g mass at 9.8 m/s²' },
    { expectedCalcId: 'phys-speed', prompt: 'Calculate speed for 100 m in 10 s' },
  ];

  const coveredCalcIds = new Set<string>();
  for (const item of representativePrompts) {
    const res: SolverBridgeResult = runSolverBridge(item.prompt);
    assert.equal(res.status, 'solved', `Expected solved for ${item.expectedCalcId}: ${item.prompt}`);
    if (res.status === 'solved') {
      assert.ok(isValidScienceVerseRoute(res.reference.route));
      assert.ok(res.reference.route.includes(`calc=${item.expectedCalcId}`));
      coveredCalcIds.add(item.expectedCalcId);
    }
  }
  assert.equal(coveredCalcIds.size, 17);

  // One-way dependency direction check inside src/ai/engine/solvers/
  const solversDir = path.resolve(process.cwd(), 'src', 'ai', 'engine', 'solvers');
  const solverFiles = fs.readdirSync(solversDir).filter((f) => f.endsWith('.ts'));
  assert.deepEqual(
    solverFiles.sort(),
    ['biologySolvers.ts', 'chemistrySolvers.ts', 'physicsSolvers.ts', 'quantityExtractors.ts', 'solverFormatters.ts'],
  );
  for (const file of solverFiles) {
    const src = fs.readFileSync(path.join(solversDir, file), 'utf8');
    assert.equal(/solverBridge/.test(src), false, `${file} must not import solverBridge.ts`);
    assert.equal(/await\s+import\s*\(/.test(src), false, `${file} must remain strictly synchronous`);
  }
});
