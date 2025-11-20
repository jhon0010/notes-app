import test from 'node:test';
import assert from 'node:assert/strict';
import { noteStatus } from '../build-tests/types/note.js';

test('noteStatus returns active when note is not archived', () => {
  const result = noteStatus({ archived: false });
  assert.equal(result, 'active');
});

test('noteStatus returns archived when note is archived', () => {
  const result = noteStatus({ archived: true });
  assert.equal(result, 'archived');
});
