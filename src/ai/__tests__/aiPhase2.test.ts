import assert from 'node:assert/strict';
import test from 'node:test';
import { createChatStorage, sanitizeConversation } from '../chatStorage.ts';
import { askScienceVerseAi } from '../engine/askScienceVerseAi.ts';
import { isValidScienceVerseRoute, retrieveScienceKnowledge } from '../engine/knowledgeRetriever.ts';
import { detectQuestionLanguage } from '../engine/languageDetector.ts';
import { classifyScienceScope } from '../engine/scienceScopeGuard.ts';
import { runSolverBridge } from '../engine/solverBridge.ts';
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
  // 1. Weak acid, weak base, and buffer pH refusals (no fabricated strong-electrolyte pH)
  const weakOrBufferPrompts = [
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
    'Calculate the pH of an acetate buffer 0.1 M',
    'What is the pH of a buffer solution?',
  ];

  for (const prompt of weakOrBufferPrompts) {
    const res = runSolverBridge(prompt);
    assert.equal(res.status, 'error', `Expected unsupported equilibrium error for: ${prompt}`);
    if (res.status === 'error') {
      assert.match(res.error, /Ka\/Kb|buffer composition|not yet supported/i);
    }
    const aiRes = askScienceVerseAi({ prompt });
    assert.equal(aiRes.provenance.some((p) => p.kind === 'calculated'), false);
    assert.match(aiRes.content, /Ka\/Kb|equilibrium|buffer composition|not yet supported/i);
  }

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
