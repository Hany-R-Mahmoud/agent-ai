// Drag descriptors (ui/drag.js + the `drags` table in ui/benches/index.js): every bench family has one, a pick source is recognised,
// and compression's pair() maps a drag of a control without pick state to the same action id a tap plays.
// Written, not run (the play check in docs/worker-notes/drag-kit.md covers the browser side).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drags, plugins } from '../agent-book-game/game/src/ui/benches/index.js';
import { isPick, sourcesOf } from '../agent-book-game/game/src/ui/drag.js';

// A fake element: `cls` are the classes it matches, `inside` the classes of the ancestors it sits in.
const el = (cls, { action, pressed, inside = [], group } = {}) => ({
  dataset: { gaAction: action },
  group,
  getAttribute: (n) => (n === 'aria-pressed' ? pressed ?? null : null),
  matches(sel) {
    return sel.split(',').some((part) => {
      const [base, not] = part.trim().split(':not(');
      const names = base.split('.').filter(Boolean);
      return names.every((c) => cls.includes(c)) && !(not && cls.includes(not.slice(1, -1)));
    });
  },
  closest(sel) {
    if (sel === '.cp-handle') return this.group ?? null;
    return inside.some((c) => sel === `.${c}`) ? {} : null;
  },
});

test('every family has a descriptor with targets', () => {
  for (const f of Object.keys(plugins)) assert.ok(drags[f]?.targets, `${f} has no drag descriptor`);
  assert.deepEqual(Object.keys(drags).sort(), Object.keys(plugins).sort());
});

test('a pick source is one that can be picked up or is already in hand', () => {
  assert.ok(isPick(el(['x'], { action: 'pick:slip:0' })));
  assert.ok(isPick(el(['x'], { action: 'cancel' })));
  assert.ok(!isPick(el(['x'], { action: 'handle:press:hold' })));
  assert.ok(sourcesOf({ targets: 'a' }).includes('pick:'));
  assert.ok(sourcesOf({ targets: 'a', sources: '.cp-tile' }).includes('.cp-tile'));
});

test('compression pair: handle stop, tile, jar, fact tile, layer card', () => {
  const { pair } = drags.compression;
  const g = {};
  assert.deepEqual(pair(el(['cp-stop'], { action: 'handle:press:pull', group: g }), el(['cp-stop'], { action: 'handle:press:hold', group: g })), ['handle:press:hold']);
  assert.equal(pair(el(['cp-stop'], { action: 'handle:press:pull', group: g }), el(['cp-stop'], { action: 'handle:total:hold', group: {} })), null);
  assert.deepEqual(pair(el(['cp-tile'], { action: 'tile:2' }), el(['cp-dial'])), ['tile:2']);
  assert.deepEqual(pair(el(['cp-step'], { action: 'dial:5' }), el(['cp-dial'])), ['dial:5']);
  assert.deepEqual(pair(el(['cp-jar'], { action: 'jar:r1' }), el(['cp-block', 'cp-pressbox'])), ['jar:r1']);
  assert.equal(pair(el(['cp-jar'], { action: 'jar:r1', inside: ['cp-pressbox'] }), el(['cp-block', 'cp-pressbox'])), null);
  assert.deepEqual(pair(el(['cp-jar'], { action: 'jar:r1', inside: ['cp-pressbox'] }), el(['cp-block'])), ['jar:r1']);
  assert.deepEqual(pair(el(['ck-tile'], { action: 'join:time', pressed: 'false' }), el(['ck-frag'])), ['join:time']);
  assert.equal(pair(el(['ck-tile'], { action: 'join:time', pressed: 'true' }), el(['ck-frag'])), null);
  assert.deepEqual(pair(el(['ck-tile'], { action: 'join:time', pressed: 'true' }), el(['ck-trayfact'])), ['join:time']);
  assert.deepEqual(pair(el(['ck-card']), el(['ck-slot'], { action: 'slot:2' })), ['slot:2']);
  assert.equal(pair(el(['ck-card']), el(['cp-dial'])), null);
});
