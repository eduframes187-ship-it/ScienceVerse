import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeMessageText } from '../chatStorage.ts';
import { askScienceVerseAi } from '../engine/askScienceVerseAi.ts';
import {
  createEphemeralImagePreview,
  formatImageFileSize,
  IMAGE_PREVIEW_LIMITATION_NOTE,
  MAX_IMAGE_FILE_BYTES,
  revokeImagePreview,
  validateImageFile,
} from '../image/imageAttachmentUtils.ts';
import {
  collectRecognitionTranscript,
  createSpeechRecognitionController,
  getDefaultVoiceInputLang,
  getSpeechRecognitionConstructor,
  mapSpeechRecognitionError,
  type BrowserSpeechRecognition,
  type SpeechRecognitionErrorEventLike,
  type SpeechRecognitionEventLike,
} from '../voice/speechRecognitionService.ts';
import { formatAiTextForSpeech } from '../voice/speechTextFormatter.ts';
import {
  createSpeechSynthesisController,
  type SpeechSynthesisApiLike,
  type SpeechUtteranceLike,
} from '../voice/speechSynthesisService.ts';

test('speechRecognitionService detects standard/webkit APIs and handles unsupported browsers', () => {
  class FakeRec implements BrowserSpeechRecognition {
    lang = 'en-US';
    continuous = false;
    interimResults = false;
    onstart: (() => void) | null = null;
    onresult: ((e: SpeechRecognitionEventLike) => void) | null = null;
    onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null = null;
    onend: (() => void) | null = null;
    start() {}
    stop() {}
    abort() {}
  }

  assert.equal(getSpeechRecognitionConstructor({}), null);
  assert.equal(getSpeechRecognitionConstructor({ SpeechRecognition: FakeRec }), FakeRec);
  assert.equal(getSpeechRecognitionConstructor({ webkitSpeechRecognition: FakeRec }), FakeRec);
  assert.equal(getDefaultVoiceInputLang('ta-IN'), 'ta-IN');
  assert.equal(getDefaultVoiceInputLang('hi'), 'hi-IN');
  assert.equal(getDefaultVoiceInputLang('xx-ZZ'), 'en-US');

  const statuses: string[] = [];
  const unsupportedCtrl = createSpeechRecognitionController(
    { onStatusChange: (status) => statuses.push(status) },
    null,
  );
  assert.equal(unsupportedCtrl.isSupported, false);
  assert.equal(unsupportedCtrl.start(), false);
  assert.deepEqual(statuses, ['unsupported']);
});

test('speechRecognitionService collects editable transcript without auto-submitting and cleans up errors', () => {
  const createdInstances: MockRec[] = [];

  class MockRec implements BrowserSpeechRecognition {
    lang = '';
    continuous = true;
    interimResults = false;
    maxAlternatives = 0;
    onstart: (() => void) | null = null;
    onresult: ((e: SpeechRecognitionEventLike) => void) | null = null;
    onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null = null;
    onend: (() => void) | null = null;
    stopped = false;
    aborted = false;

    constructor() {
      createdInstances.push(this);
    }
    start() {
      this.onstart?.();
    }
    stop() {
      this.stopped = true;
      this.onend?.();
    }
    abort() {
      this.aborted = true;
    }
  }

  const statuses: Array<{ status: string; err: string | null }> = [];
  const transcripts: Array<{ text: string; isFinal: boolean }> = [];

  const ctrl = createSpeechRecognitionController(
    {
      onStatusChange: (status, err) => statuses.push({ status, err }),
      onTranscript: (text, isFinal) => transcripts.push({ text, isFinal }),
    },
    MockRec,
  );

  assert.equal(ctrl.start('hi-IN'), true);
  const instance = createdInstances[0];
  assert.equal(instance.lang, 'hi-IN');
  assert.equal(instance.continuous, false);
  assert.equal(instance.interimResults, true);

  instance.onresult?.({
    results: [
      {
        isFinal: true,
        length: 1,
        0: { transcript: 'Calculate kinetic energy' },
      },
      {
        isFinal: false,
        length: 1,
        0: { transcript: ' of mass 2 kg' },
      },
    ],
  });

  assert.equal(transcripts.length, 1);
  assert.equal(transcripts[0]?.text, 'Calculate kinetic energy of mass 2 kg');
  assert.equal(transcripts[0]?.isFinal, true);

  // Permission denial error maps cleanly and resets handlers
  instance.onerror?.({ error: 'not-allowed' });
  const lastStatus = statuses[statuses.length - 1];
  assert.equal(lastStatus?.status, 'error');
  assert.match(lastStatus?.err ?? '', /Microphone permission was denied/i);

  assert.equal(mapSpeechRecognitionError('no-speech').code, 'no-speech');
  assert.equal(mapSpeechRecognitionError('aborted').code, 'aborted');

  const combined = collectRecognitionTranscript({
    results: [{ isFinal: false, length: 1, 0: { transcript: '  ohm law ' } }],
  });
  assert.equal(combined.transcript, 'ohm law');
  assert.equal(combined.hasFinal, false);

  ctrl.start('en-US');
  const second = createdInstances[1];
  ctrl.dispose();
  assert.equal(second.aborted, true);
  assert.equal(second.onresult, null);
});

test('voiceHintLang integrates safely into askScienceVerseAi without weakening language detection', () => {
  const shortHindiHint = askScienceVerseAi({
    prompt: 'Photosynthesis formula',
    voiceHintLang: 'hi-IN',
  });
  assert.equal(shortHindiHint.detectedLanguage.code, 'hi');
  assert.equal(shortHindiHint.detectedLanguage.voiceHintUsed, 'hi-IN');
  assert.equal(shortHindiHint.detectedLanguage.translationAvailable, false);

  // Explicit Tamil script always wins even if mic hint differs
  const tamilScript = askScienceVerseAi({
    prompt: 'ஒளிச்சேர்க்கை என்றால் என்ன?',
    voiceHintLang: 'en-US',
  });
  assert.equal(tamilScript.detectedLanguage.code, 'ta');
});

test('speechTextFormatter cleans Markdown/units safely and replaces complex TeX honestly', () => {
  const simple = formatAiTextForSpeech(
    '**Verified Calculation**\n- Reaction: $2H_2 + O_2 \\rightarrow 2H_2O$\n- Resistance: `24 Ω` at `9.8 m/s²`',
  );
  assert.equal(simple.hasOmittedComplexMath, false);
  assert.ok(!simple.text.includes('**'));
  assert.ok(!simple.text.includes('\\rightarrow'));
  assert.match(simple.text, /produces/);
  assert.match(simple.text, /24 ohms/);
  assert.match(simple.text, /9\.8 meters per second squared/);

  const complex = formatAiTextForSpeech(
    'Equation:\n$$v = \\sqrt{\\frac{2KE}{m}}$$\nCompute energy carefully.',
  );
  assert.equal(complex.hasOmittedComplexMath, true);
  assert.ok(!complex.text.includes('\\frac'));
  assert.match(complex.text, /Formula shown on screen/);
});

test('speechSynthesisService enforces single-session playback, pause/resume/stop, and unsupported fallback', () => {
  const unsupported = createSpeechSynthesisController({ synthesis: null });
  assert.equal(unsupported.getSnapshot().isSupported, false);
  assert.equal(unsupported.getSnapshot().status, 'unsupported');
  assert.equal(unsupported.speak('m1', 'Hello physics'), false);

  const spoken: SpeechUtteranceLike[] = [];
  let cancelCalls = 0;
  let pauseCalls = 0;
  let resumeCalls = 0;

  const mockSynth: SpeechSynthesisApiLike = {
    speak: (u) => {
      spoken.push(u);
      u.onstart?.();
    },
    cancel: () => {
      cancelCalls += 1;
    },
    pause: () => {
      pauseCalls += 1;
    },
    resume: () => {
      resumeCalls += 1;
    },
    getVoices: () => [],
  };

  const controller = createSpeechSynthesisController({
    synthesis: mockSynth,
    createUtterance: (text) => ({
      text,
      lang: 'en-US',
      rate: 1,
      pitch: 1,
      onstart: null,
      onpause: null,
      onresume: null,
      onend: null,
      onerror: null,
    }),
  });

  assert.equal(controller.getSnapshot().isSupported, true);
  assert.equal(controller.getSnapshot().supportsPauseResume, true);
  assert.equal(controller.getSnapshot().hasVoices, false);

  assert.equal(controller.speak('msg-1', 'ATP synthase uses protons.'), true);
  assert.equal(controller.getSnapshot().status, 'speaking');
  assert.equal(controller.getSnapshot().activeMessageId, 'msg-1');

  assert.equal(controller.pause(), true);
  assert.equal(pauseCalls, 1);
  assert.equal(controller.getSnapshot().status, 'paused');

  assert.equal(controller.resume(), true);
  assert.equal(resumeCalls, 1);
  assert.equal(controller.getSnapshot().status, 'speaking');

  // Starting a second message cancels the first cleanly without overlapping sessions
  assert.equal(controller.speak('msg-2', 'Equation:\n$$\\frac{1}{2}mv^2$$'), true);
  assert.ok(cancelCalls >= 2);
  assert.equal(controller.getSnapshot().activeMessageId, 'msg-2');
  assert.equal(controller.getSnapshot().omittedMathNotice, true);

  // Stale onend from msg-1 does not clear active msg-2
  spoken[0]?.onend?.();
  assert.equal(controller.getSnapshot().activeMessageId, 'msg-2');

  controller.dispose();
  assert.ok(cancelCalls >= 3);
});

test('imageAttachmentUtils validates format/size, revokes URLs on decode failure, and keeps limitation honest', async () => {
  assert.equal(validateImageFile({ name: 'cell.png', type: 'image/png', size: 1200 }).ok, true);
  assert.equal(validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1200 }).ok, false);
  assert.equal(validateImageFile({ name: 'vector.svg', type: 'image/svg+xml', size: 1200 }).ok, false);
  assert.equal(validateImageFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }).ok, false);
  assert.equal(
    validateImageFile({ name: 'huge.png', type: 'image/png', size: MAX_IMAGE_FILE_BYTES + 1 }).ok,
    false,
  );
  assert.equal(formatImageFileSize(2048), '2.0 KB');
  assert.match(IMAGE_PREVIEW_LIMITATION_NOTE, /cannot read, scan, or analyze image contents yet/i);

  const revoked: string[] = [];
  const fakeFile = new File(['abc'], 'diagram.png', { type: 'image/png' });

  const failDecode = await createEphemeralImagePreview(fakeFile, {
    createObjectUrl: () => 'blob:mock/bad-image',
    revokeObjectUrl: (url) => revoked.push(url),
    decodeImage: async () => {
      throw new Error('Corrupt image bytes.');
    },
  });
  assert.equal(failDecode.ok, false);
  assert.deepEqual(revoked, ['blob:mock/bad-image']);

  const successPreview = await createEphemeralImagePreview(fakeFile, {
    createObjectUrl: () => 'blob:mock/good-image',
    revokeObjectUrl: (url) => revoked.push(url),
    decodeImage: async () => ({ width: 800, height: 600 }),
  });
  assert.equal(successPreview.ok, true);
  if (successPreview.ok) {
    assert.equal(successPreview.preview.objectUrl, 'blob:mock/good-image');
    assert.equal(successPreview.preview.width, 800);
    revokeImagePreview(successPreview.preview, (u) => revoked.push(u));
    assert.ok(revoked.includes('blob:mock/good-image'));
  }

  // IndexedDB persistence guard still strips any accidental inline image URI
  assert.equal(
    sanitizeMessageText('See ![](data:image/png;base64,AAAA) please'),
    'See ![]([attachment omitted]) please',
  );
});
