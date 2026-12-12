// messages: K4 (match by id), K5 (every call answered, no stray result), K6 (bad JSON args), K7 (id swap), K2 (system first).
// Pure, no DOM. `solve` is a line-by-line port of oracle/families/messages.py (via `scan`, which also keeps the call for each defect).
import { mulberry32, pickInt } from '../rng.js';
import { authoredRules } from '../authored.js';

const validJson = (s) => {
  try {
    JSON.parse(s);
    return true;
  } catch {
    return false;
  }
};

function scan(msgs) {
  const defects = [];
  let open = new Map(); // id -> call, calls of the latest assistant message not yet answered

  const close = (at) => {
    // K5: a non-tool message arrives while calls are unanswered; the result belonged here
    for (const call of open.values()) defects.push({ index: at, defect: 'missing_result', call });
    open = new Map();
  };

  msgs.forEach((m, i) => {
    const role = m.role;
    if (role === 'tool') {
      const call = open.get(m.tool_call_id);
      open.delete(m.tool_call_id);
      if (call === undefined) {
        defects.push({ index: i, defect: 'unknown_call_id', id: m.tool_call_id });
      } else if (m.result_of !== 'error') {
        if (m.result_of !== call.name) defects.push({ index: i, defect: 'id_swap', call, shows: m.content }); // K7
        else if (!validJson(call.arguments)) defects.push({ index: i, defect: 'bad_arguments_not_reported', call }); // K6
      }
      return;
    }
    close(i);
    if (role === 'system' && i !== 0) defects.push({ index: i, defect: 'system_not_first' });
    if (role === 'assistant') for (const c of m.tool_calls ?? []) open.set(c.id, c);
  });
  close(msgs.length);
  defects.sort((a, b) => a.index - b.index); // stable: keeps detection order inside one index
  return defects;
}

export function solve(c) {
  const defects = scan(c.messages).map(({ index, defect }) => ({ index, defect }));
  return { ready: defects.length === 0, defects };
}

// The player's build: {order: original slip indexes in the order sent, wires: {originalIndex: callId}, pins: [positions in `order`; messages.length = the end gap]}.
export function applyBuild(c, build = {}) {
  const order = build.order ?? c.messages.map((_, i) => i);
  const wires = build.wires ?? {};
  return order.map((i) => {
    const m = c.messages[i];
    return m.role === 'tool' && wires[i] != null ? { ...m, tool_call_id: wires[i] } : m;
  });
}

// ok when the pins name exactly the defects the capsule still has when it is sent (a clean capsule with no pins is ready).
export function check(c, build = {}) {
  const left = scan(applyBuild(c, build));
  const pinned = new Set(build.pins ?? []);
  const at = new Set(left.map((d) => d.index));
  const ok = pinned.size === at.size && [...pinned].every((i) => at.has(i));
  return { ok, answer: solve(c), left: left.map(({ index, defect }) => ({ index, defect })) };
}

// What the world does with the capsule as sent: observable effects only, never the verdict.
export function consequence(c, build = {}) {
  return scan(applyBuild(c, build)).map((d) => ({
    index: d.index,
    defect: d.defect,
    call: d.call?.name ?? null,
    id: d.id ?? d.call?.id ?? null,
    shows: d.shows ?? null,
  }));
}

const RULE_OF = {
  system_not_first: ['K2'],
  unknown_call_id: ['K5'],
  missing_result: ['K5'],
  id_swap: ['K7', 'K4'],
  bad_arguments_not_reported: ['K6'],
};

// `rules` maps K id -> {statement, ranges: [[from, to]...]} (greybox: game/data/greybox.json).
export function ruling(c, answer, rules) {
  let ids = authoredRules(c) ? c.rules : [...new Set(answer.defects.flatMap((d) => RULE_OF[d.defect]))];
  if (!ids.length) {
    const badArgs = c.messages.some((m) => (m.tool_calls ?? []).some((t) => !validJson(t.arguments)));
    ids = badArgs ? ['K6'] : ['K4', 'K5'];
  }
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

const TOOLS = [
  { name: 'get_current_time', args: '{"timezone": "America/Vancouver"}', phrase: 'current time', result: '{"datetime": "2025-09-13T05:18:47"}' },
  { name: 'get_weather', args: '{"city": "Vancouver", "unit": "celsius"}', phrase: 'weather', result: '{"temperature": 13.2}' },
  { name: 'get_stock_price', args: '{"symbol": "ACME"}', phrase: 'ACME share price', result: '{"price": 41.7}' },
  { name: 'get_exchange_rate', args: '{"from": "USD", "to": "EUR"}', phrase: 'dollar to euro rate', result: '{"rate": 0.92}' },
];
const PLANTS = ['none', 'system_not_first', 'missing_result', 'unknown_call_id', 'id_swap', 'bad_arguments_not_reported'];
const ASK = 'Is this message list ready to send for the next model call? Name each defect and its index.';

// Same seed, same case. Varies what the family's `replay` names: the planted defect (or none), tool names, call ids, result order.
// Odd seeds are the concept's counter-case (the fix that won the first pass is the wrong move): a capsule that looks faulty and is ready
// (results out of order, arguments not valid JSON but the error already reported). Even seeds are a plain draw.
export function generate(seed, tag, variant, pool = []) {
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const r = mulberry32(seed);
  const authored = pool.filter(authoredRules);
  if (authored.length) return authored[pickInt(r, authored.length)];
  const counter = seed % 2 === 1 && variant !== 'retry';
  const toolsPool = [...TOOLS];
  const [a] = toolsPool.splice(pickInt(r, toolsPool.length), 1);
  const [b] = toolsPool.splice(pickInt(r, toolsPool.length), 1);
  const letters = () => Array.from({ length: 3 }, () => String.fromCharCode(97 + pickInt(r, 26))).join('');
  const ids = [`call_${letters()}${100 + pickInt(r, 900)}`, `call_${letters()}${100 + pickInt(r, 900)}`];
  const drawn = PLANTS[pickInt(r, PLANTS.length)];
  const plant = counter ? 'none' : drawn;
  const calls = [a, b].map((t, i) => ({ id: ids[i], name: t.name, arguments: t.args }));
  const tools = [a, b].map((t, i) => ({ role: 'tool', tool_call_id: ids[i], result_of: t.name, content: t.result }));
  if (counter || r() < 0.5) tools.reverse(); // K4: out-of-order results are fine
  const messages = [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: `What's the ${a.phrase} and the ${b.phrase}?` },
    { role: 'assistant', tool_calls: calls },
    ...tools,
  ];
  if (plant === 'system_not_first') [messages[0], messages[1]] = [messages[1], messages[0]];
  if (plant === 'missing_result') messages.pop();
  if (plant === 'unknown_call_id') messages[messages.length - 1] = { ...messages[messages.length - 1], tool_call_id: `call_xyz${100 + pickInt(r, 900)}` };
  if (plant === 'id_swap') {
    const [x, y] = [messages[3], messages[4]];
    messages[3] = { ...x, tool_call_id: y.tool_call_id };
    messages[4] = { ...y, tool_call_id: x.tool_call_id };
  }
  const broken = plant === 'bad_arguments_not_reported' || (plant === 'none' && (counter || r() < 0.5));
  if (broken) {
    calls[0].arguments = calls[0].arguments.replace(/"/g, ''); // not valid JSON
    if (plant === 'none') {
      const k = messages.findIndex((m) => m.role === 'tool' && m.tool_call_id === calls[0].id);
      messages[k] = { ...messages[k], result_of: 'error', content: '{"error": "Tool arguments must be valid JSON"}' };
    }
  }
  return {
    id: `messages-s${seed}${sfx ? `-${sfx}` : ''}`,
    tag: tag ?? 'messages',
    rules: ['K4', 'K5', 'K6', 'K7'],
    ask: ASK,
    synthetic: true,
    messages,
  };
}
