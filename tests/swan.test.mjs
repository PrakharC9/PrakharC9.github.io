import test from 'node:test';
import assert from 'node:assert/strict';
import { scene } from '../src/demo/swan-score.js';

test('Scène has 70 playable bars and leaves a breath before the loop', () => {
  assert.equal(scene.length,70);
  for (const {seconds,notes} of scene) {
    assert.ok(seconds>1 && seconds<4 && notes.length);
    for (const {part,beat,key,length,weight} of notes) {
      assert.ok(['reed','horn','pluck','bass','pulse','pedal'].includes(part));
      assert.ok(Number.isInteger(key) && key>0 && key<128);
      assert.ok(beat>=0 && beat<4 && length>0 && weight>0);
      // A pulse can ring into the next measure.
      assert.ok(beat+length<=4+(part==='pulse' ? .13 : 1e-6));
    }
  }
  assert.ok(scene.at(-1).notes.every(n=>n.beat+n.length<1));
});

test('at fifty seconds the opening phrase returns two octaves lower', () => {
  const seconds=scene.slice(0,18).reduce((n,bar)=>n+bar.seconds,0);
  assert.ok(Math.abs(seconds-50)<1e-6);
  const phrase=(start,voice,offset=0)=>scene.slice(start,start+7).map(bar=>
    bar.notes.filter(n=>n.part===voice).map(n=>[n.beat,n.key+offset,n.length]));
  const first=phrase(1,'reed');
  assert.deepEqual(first[0].map(n=>n[1]),[78,71,73,74,76]);
  assert.deepEqual(phrase(18,'horn',24),first);
});
