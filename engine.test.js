// node engine.test.js
const assert = require('assert'), E = require('./engine.js');
const round = (grades, style = 'show', kind = 'palace') => ({ kind, style, grades, score: E.score(grades) });
const g = (ok, bad, type) => [...Array(ok).fill('ok'), ...Array(bad).fill(type)];
const st = (...log) => ({ ...E.fresh(), log });

assert.deepEqual(E.grade(['lemon', 'violin', 'drum', 'snail', 'crown'], ['Lemons', 'voilin', 'snail', '', 'camel'], ['camel']),
  ['ok', 'ok', 'swap', 'blank', 'ghost']);
assert(!E.says('', 'lemon')); assert(!E.says('melon', 'lemon'));
for (const a of E.ITEMS) for (const b of E.ITEMS) if (a !== b) assert(!E.says(a.word, b.word), `${a.word} ~ ${b.word}`);

assert.equal(E.pickStyle(st()).style, 'show');
assert.equal(E.pickStyle(st(round(g(3, 2, 'blank')))).style, 'ask');
assert.equal(E.pickStyle(st(round(g(3, 2, 'swap')))).style, 'walk');
assert.equal(E.pickStyle(st(round(g(5, 0)), round(g(6, 0)))).style, 'solo');
// a style that fails twice is replaced, and all failing falls back to the best one
const bad = s => round(g(2, 3, 'blank'), s);
assert.equal(E.pickStyle(st(bad('ask'), bad('ask'))).style, 'show');
assert.equal(E.pickStyle(st(bad('ask'), bad('ask'), bad('show'), bad('show'), round(g(3, 2, 'blank'), 'replay'), round(g(3, 2, 'blank'), 'replay'))).style, 'replay');
assert.equal(E.pickStyle(st(round(g(5, 0)), round(g(5, 0)), round(g(2, 3, 'blank'), 'ask', 'review'))).style, 'replay');

assert.equal(E.palaceLevel(st(round(g(5, 0)))).n, 6);
assert.equal(E.palaceLevel(st(bad('show'))).n, 4);
assert.equal(E.weakest(st(round(g(3, 2, 'swap')))).id, 'order');

const s = E.fresh(); E.hold(s, 'house', ['lemon'], 0);
assert.equal(s.held[0].due, E.DAY);
E.reviewed(s, 'house', 1, 0); assert.equal(s.held[0].due, 3 * E.DAY);
E.reviewed(s, 'house', .5, 0); assert.equal(s.held[0].step, 1);
E.reviewed(s, 'house', 1, 0); E.reviewed(s, 'house', 1, 0); assert.equal(s.held.length, 0);

assert.equal(E.next(E.fresh(), 0).id, 'start');
const done = st(round(g(5, 0)), round(g(5, 0))); E.LESSON_IDS.forEach(i => done.lessons[i] = 1);
assert.notEqual(E.next(done, 0).kind, 'palace'); // not the same drill three times running
E.hold(done, 'house', ['lemon'], 0); assert.equal(E.next(done, 2 * E.DAY).do, 'review');

const at = (...days) => ({ ...E.fresh(), log: days.map(d => ({ t: new Date(2026, 0, d, 12).getTime(), kind: 'x' })) }), jan5 = new Date(2026, 0, 5, 9).getTime();
assert.equal(E.streak(at(3, 4, 4, 5), jan5), 3); assert.equal(E.streak(at(3, 4), jan5), 2); assert.equal(E.streak(at(2, 3), jan5), 0);
assert.equal(E.recalled(st(round(g(3, 2, 'blank')), round(g(4, 1, 'swap'), 'review', 'review'))), 7);
assert.equal(E.played(st(round(g(5, 0)))), null);
assert.deepEqual(E.played(st({ ...round(g(8, 8, 'blank')), played: [...Array(8).fill(true), ...Array(8).fill(false)] })), { plain: 0, played: 1 });
assert(E.NAMES.every(n => n.pic));

// every picture word must spell its number in the Major system
const code = { dice: '10', cheese: '60', light: '51', phone: '82', hammer: '34', chain: '62', coffee: '78' };
const map = [[/sh|ch|j/g, '6'], [/ph|f|v/g, '8'], [/ck|c|k|g/g, '7'], [/s|z/g, '0'], [/t|d/g, '1'], [/n/g, '2'], [/m/g, '3'], [/r/g, '4'], [/l/g, '5'], [/p|b/g, '9']];
for (const p of E.PEGS) {
  const got = code[p.word] || map.reduce((w, [re, d]) => w.replace(re, d), p.word).replace(/\D/g, '').replace(/(\d)\1/g, (m, d) => ['cake', 'baby'].includes(p.word) ? m : d);
  assert.equal(got, p.num, p.word);
}
console.log('ok');
