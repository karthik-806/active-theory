import test from 'node:test';
import assert from 'node:assert/strict';
import { CASE_STUDIES } from '../data/projects';
import {
  computeOrbitTransform,
  cycleIndex,
  filterProjects,
  formatProjectCount,
  getNextEnvironment,
  queryAiAssistant,
  validateInquiryForm,
} from './portfolioLogic';

test('getNextEnvironment cycles 1 -> 2 -> 3 -> 1', () => {
  assert.equal(getNextEnvironment(1), 2);
  assert.equal(getNextEnvironment(2), 3);
  assert.equal(getNextEnvironment(3), 1);
});

test('cycleIndex wraps positively and negatively', () => {
  assert.equal(cycleIndex(0, -1, 8), 7);
  assert.equal(cycleIndex(7, 1, 8), 0);
  assert.equal(cycleIndex(3, 2, 8), 5);
  assert.equal(cycleIndex(0, 1, 0), 0);
});

test('filterProjects filters by category and keyword search', () => {
  const all = filterProjects(CASE_STUDIES, 'All', '');
  assert.equal(all.length, 8);

  const ai = filterProjects(CASE_STUDIES, 'AI & Interactive', '');
  assert.equal(ai.length, 5);
  assert.ok(ai.every((p) => p.categories.includes('AI & Interactive')));

  const installations = filterProjects(CASE_STUDIES, 'Installations', '');
  assert.equal(installations.length, 1);
  assert.equal(installations[0].slug, 'dreamwave-installation');

  const search = filterProjects(CASE_STUDIES, 'All', 'Santioni');
  assert.equal(search.length, 1);
  assert.equal(search[0].slug, 'santioni-spirits');

  const combinedMiss = filterProjects(CASE_STUDIES, 'AR / VR', 'Santioni');
  assert.equal(combinedMiss.length, 0);
});

test('computeOrbitTransform places active index in front with highest depth and zIndex', () => {
  const front = computeOrbitTransform(2, 8, 2, 420, 260);
  const back = computeOrbitTransform(6, 8, 2, 420, 260);

  assert.equal(front.isFront, true);
  assert.equal(back.isFront, false);
  assert.ok(front.zIndex > back.zIndex);
  assert.ok(front.opacity > back.opacity);
  assert.ok(front.scale > back.scale);
  assert.equal(Math.round(front.x), 0);
});

test('queryAiAssistant handles starter prompts and custom queries accurately', () => {
  const sotm = queryAiAssistant('Which projects won Site of the Month?', CASE_STUDIES);
  assert.equal(sotm.matchedProjects[0].slug, 'santioni-spirits');

  const install = queryAiAssistant('Show me physical installations', CASE_STUDIES);
  assert.equal(install.matchedProjects[0].slug, 'dreamwave-installation');
  assert.equal(install.suggestedFilter, 'Installations');

  const fun = queryAiAssistant('Show me a fun project', CASE_STUDIES);
  assert.ok(fun.matchedProjects.some((p) => p.slug === 'spotify-wrapped-party'));

  const ai = queryAiAssistant('Have you done AI or tech projects?', CASE_STUDIES);
  assert.ok(ai.matchedProjects.length >= 2);
  assert.ok(ai.matchedProjects.some((p) => p.slug === 'cyera-ai-guardian'));

  const custom = queryAiAssistant('Tell me about Hogwart castle mist', CASE_STUDIES);
  assert.equal(custom.matchedProjects[0].slug, 'welcome-to-hogwarts');
});

test('validateInquiryForm rejects missing/invalid fields and accepts complete inquiry', () => {
  const emptyErrors = validateInquiryForm({
    name: '',
    email: 'invalid-email',
    company: '',
    scopes: [],
    budget: '$50K–$100K',
    brief: 'too short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.scopes);
  assert.ok(emptyErrors.brief);

  const validErrors = validateInquiryForm({
    name: 'Elena Rostova',
    email: 'elena@lumina.studio',
    company: 'Lumina',
    scopes: ['WebGL Experience', 'AI Integration'],
    budget: '$100K–$250K',
    brief: 'We are launching an interactive 3D flagship experience for Q4.',
  });
  assert.equal(Object.keys(validErrors).length, 0);
});

test('formatProjectCount zero-pads single digits', () => {
  assert.equal(formatProjectCount(8), '08');
  assert.equal(formatProjectCount(12), '12');
});
