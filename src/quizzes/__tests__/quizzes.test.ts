import assert from 'node:assert/strict';
import test from 'node:test';
import { GENERAL_QUIZ_BANK, type GeneralQuizFormat } from '../questionBank.ts';
import { TOPICS } from '../../data/topics.ts';

test('Quiz Centre bank covers all 6 required question types across Bio, Chem, and Physics', () => {
  const expectedFormats: GeneralQuizFormat[] = [
    'mcq',
    'true-false',
    'fill-blank',
    'numerical',
    'match',
    'diagram',
  ];
  const present = new Set(GENERAL_QUIZ_BANK.map((q) => q.format));
  for (const fmt of expectedFormats) {
    assert.equal(present.has(fmt), true, `Missing Quiz Centre format: ${fmt}`);
  }

  const subjects = new Set(GENERAL_QUIZ_BANK.map((q) => q.subject));
  assert.equal(subjects.has('biology'), true);
  assert.equal(subjects.has('chemistry'), true);
  assert.equal(subjects.has('physics'), true);
});

test('All learning topics with checkQuiz have valid correctIndex bounds', () => {
  for (const topic of TOPICS) {
    if (topic.checkQuiz) {
      for (const q of topic.checkQuiz) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid index on ${topic.slug}`);
      }
    }
  }
});
