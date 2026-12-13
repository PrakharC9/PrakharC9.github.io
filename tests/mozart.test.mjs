import assert from 'node:assert/strict';
import test from 'node:test';
import { allegro } from '../src/demo/kv525.js';

test('K. 525 keeps the four string parts and the final quarter rest', () => {
  assert.equal(allegro.length, 137);
  const counts = [0, 0, 0, 0];
  const bar = 4 * 384;
  let end = 0;
  for (const [measure, notes] of allegro.entries()) {
    assert.equal(notes.length % 5, 0);
    for (let i = 0; i < notes.length; i += 5) {
      const [start, part, key, duration, velocity] = notes.slice(i, i + 5);
      assert.ok(start >= 0 && start < bar && duration > 0);
      assert.ok(key >= 0 && key <= 127 && velocity > 0 && velocity <= 127);
      counts[part]++;
      end = Math.max(end, measure * bar + start + duration);
    }
  }
  assert.deepEqual(counts, [989, 1215, 942, 598]);
  assert.equal(end, 137 * bar - 384);
});

test('the opening violin chord and dotted rhythm survive MIDI conversion', () => {
  const opening = [];
  for (let i = 0; i < allegro[0].length; i += 5) {
    const [start, part, key, duration] = allegro[0].slice(i, i + 4);
    if (part === 0) opening.push([start / 192, key, duration / 192]);
  }
  assert.deepEqual(opening, [
    [0, 62, 2], [0, 71, 2], [0, 79, 2], [3, 74, 1], [4, 79, 2], [7, 74, 1],
  ]);
});
