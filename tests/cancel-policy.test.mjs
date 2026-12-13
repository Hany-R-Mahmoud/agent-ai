import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, solve } from '../agent-book-game/game/src/engine/families/prompt-rules.js';

const facts = (over) => ({ minutesSinceBooking: 3600, anySegmentUsed: false, flightStatus: 'on_time', cabin: 'economy', insured: false, ...over });
const request = (id, f, expected = { cabin: f.cabin ?? 'economy', insured: f.insured ?? false }) => ({ id, expected, facts: facts(f) });
const c = { mode: 'cancel-policy', requests: [
  request('a', { minutesSinceBooking: 1440 }),
  request('b', { minutesSinceBooking: 1441 }),
  request('c', { minutesSinceBooking: 10, anySegmentUsed: true }),
  request('d', { cabin: 'economy', insured: true }, { cabin: 'economy', insured: false }),
  request('e', { cabin: 'business' }),
  request('f', { flightStatus: 'cancelled_by_airline' }),
] };

test('cancel-policy: ordered server rules decide, a mismatch is only logged', () => {
  const a = solve(c);
  assert.deepEqual(a.decisions, { a: 'cancel', b: 'refuse', c: 'refuse', d: 'cancel', e: 'cancel', f: 'cancel' });
  assert.deepEqual(a.logged, ['d']);
  assert.equal(check(c, { decisions: a.decisions, logged: ['d'] }).ok, true);
  assert.equal(check(c, { decisions: { ...a.decisions, b: 'cancel' }, logged: ['d'] }).ok, false);
  assert.equal(check(c, { decisions: a.decisions, logged: [] }).ok, false);
  assert.throws(() => solve({ ...c, requests: [c.requests[0], c.requests[0]] }), /unique/);
});
