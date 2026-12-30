// Course content plus the logic that grades answers and adapts the teaching. No DOM in here.
(function (root) {
  const DAY = 864e5;

  // word, picture, worked-example scene, other accepted answers
  const ITEMS = [
    ['lemon', '🍋', 'A lemon as big as a car squirts juice. It stings your eyes and you can taste it.'],
    ['violin', '🎻', 'A violin plays itself, horribly out of tune, sawing so hard that smoke rises.', ['fiddle']],
    ['octopus', '🐙', 'An octopus slaps you with eight cold, wet arms, one after another.'],
    ['candle', '🕯️', 'A candle taller than you drips hot wax down onto your shoes.'],
    ['cheese', '🧀', 'A wall of cheese sweats in the heat. The smell makes you gag.'],
    ['umbrella', '☂️', 'An umbrella snaps open and shut like a jaw, trying to bite you.'],
    ['drum', '🥁', 'A drum booms so loudly that your ribs shake.', ['drums']],
    ['snail', '🐌', 'A snail the size of a sofa leaves a trail of glue, and you are stuck in it.'],
    ['ladder', '🪜', 'A ladder walks about on its two legs, clattering and complaining.'],
    ['banana', '🍌', 'A banana peels itself slowly, like a dancer, and winks.'],
    ['anchor', '⚓', 'A rusty anchor crashes through from above and shakes the ground.'],
    ['penguin', '🐧', 'A penguin in a real dinner jacket throws ice cubes at your head.'],
    ['trumpet', '🎺', 'A trumpet sneezes, and a gallon of slime comes out.'],
    ['cactus', '🌵', 'A cactus runs up and insists on a long hug.'],
    ['pizza', '🍕', 'A sizzling pizza lands on your face. Hot cheese slides down your neck.'],
    ['crown', '👑', 'A crown far too heavy for you squashes your head into your shoulders.'],
    ['balloon', '🎈', 'A balloon swells and squeaks until it fills all the space. It is about to burst.'],
    ['spider', '🕷️', 'A spider wearing eight tap shoes dances, very loudly.'],
    ['coffee', '☕', 'Boiling coffee pours out in a wave, and you surf on it.', ['tea', 'mug', 'cup']],
    ['sock', '🧦', 'A mouldy sock the size of a sleeping bag swallows you whole.', ['socks']],
    ['rocket', '🚀', 'A rocket lifts off beside you and burns off your eyebrows.'],
    ['mirror', '🪞', 'A mirror shows you as a baby, and the baby yells insults.'],
    ['garlic', '🧄', 'Garlic bulbs rain down and burst. You will stink for a week.'],
    ['camel', '🐫', 'A camel chews your hair and then spits, right on target.'],
    ['scissors', '✂️', 'Scissors as tall as a door snip your clothes to ribbons.'],
    ['tractor', '🚜', 'A tractor ploughs straight through, spraying mud up the walls.'],
    ['pumpkin', '🎃', 'A pumpkin screams with laughter and spits out its seeds.'],
    ['telescope', '🔭', 'A telescope looks back at you with one enormous wet eye.'],
    ['popcorn', '🍿', 'Popcorn explodes everywhere until you are buried up to your chin.'],
    ['guitar', '🎸', 'A guitar is smashed on the ground, and every string whips past your ear.'],
    ['turtle', '🐢', 'A turtle zooms by on a jet engine, scorching the floor.', ['tortoise']],
    ['suitcase', '🧳', 'A suitcase bursts open, and somebody else’s underwear flies out.', ['luggage', 'case']],
    ['honey', '🍯', 'Honey pours down over you, warm and sticky, and the bees have noticed.'],
    ['robot', '🤖', 'A robot tries to kiss you. Its lips are cold metal.'],
    ['broom', '🧹', 'A furious broom chases you and sweeps your feet from under you.', ['brush']],
    ['whale', '🐳', 'A whale is wedged in tight, singing, and its breath is pure fish.'],
    ['toothbrush', '🪥', 'A giant toothbrush scrubs your whole body with icy mint foam.'],
    ['parrot', '🦜', 'A parrot repeats your worst secret at the top of its voice.'],
    ['dinosaur', '🦖', 'A dinosaur with tiny arms begs you to tie its shoelaces.'],
    ['snowman', '⛄', 'A snowman sweats and panics, melting into your socks.'],
  ].map(([word, pic, scene, alt = []]) => ({ word, pic, scene, alt }));

  // Major system: digit -> consonant sounds, with a reason to remember each
  const SOUNDS = [
    ['s', 'z', 'Zero starts with z.'], ['t', 'd', 'A t has one downstroke.'], ['n', '', 'An n has two legs.'],
    ['m', '', 'An m has three legs.'], ['r', '', 'Four ends in r.'], ['l', '', 'L is 50 in Roman numerals.'],
    ['sh', 'ch', 'A curly J looks like a backwards 6. Soft j counts too.'], ['k', 'g', 'Two 7s back to back make a K.'],
    ['f', 'v', 'A handwritten f has two loops, like 8.'], ['p', 'b', 'A 9 is a flipped p.'],
  ].map(([a, b, why]) => ({ label: b ? `${a} / ${b}` : a, why }));
  const PEGS = Object.entries({
    10: 'dice 🎲', 14: 'deer 🦌', 15: 'doll 🪆', 17: 'duck 🦆', 18: 'dove 🕊️', 20: 'nose 👃', 21: 'net 🥅',
    30: 'mouse 🐭', 31: 'meat 🥩', 32: 'moon 🌙', 34: 'hammer 🔨', 35: 'mail ✉️', 37: 'mic 🎤', 39: 'map 🗺️',
    40: 'rose 🌹', 41: 'rat 🐀', 42: 'rain 🌧️', 47: 'rock 🪨', 51: 'light 💡', 52: 'lion 🦁', 57: 'lock 🔒',
    58: 'leaf 🍃', 59: 'lip 👄', 60: 'cheese 🧀', 61: 'jet ✈️', 62: 'chain ⛓️', 64: 'cherry 🍒', 67: 'chick 🐥',
    68: 'chef 🧑‍🍳', 69: 'ship 🚢', 71: 'cat 🐈', 72: 'coin 🪙', 74: 'car 🚗', 77: 'cake 🎂', 78: 'coffee ☕',
    79: 'cap 🧢', 80: 'vase 🏺', 81: 'foot 🦶', 82: 'phone 📱', 84: 'fire 🔥', 86: 'fish 🐟', 90: 'bus 🚌',
    91: 'bat 🦇', 92: 'bone 🦴', 94: 'bear 🐻', 95: 'bell 🔔', 96: 'peach 🍑', 97: 'bike 🚲', 99: 'baby 👶',
  }).map(([num, s]) => ({ num, word: s.split(' ')[0], pic: s.split(' ')[1] }));

  const NAMES = [
    ['Rose', 'a thorny rose', '🌹'], ['Mike', 'a microphone', '🎤'], ['Frank', 'a hot frankfurter', '🌭'], ['Daisy', 'a chain of daisies', '🌼'],
    ['Jack', 'a car jack', '🔧'], ['Olive', 'a slippery olive', '🫒'], ['Art', 'a framed painting', '🖼️'], ['Penny', 'a shower of pennies', '🪙'],
    ['Robin', 'a robin tugging a worm', '🐦'], ['Sandy', 'a bucket of sand', '🏖️'], ['Cliff', 'a tiny climber on a cliff', '🧗'],
    ['Bella', 'a clanging bell', '🔔'], ['Pat', 'a pat of melting butter', '🧈'], ['Ray', 'a blinding ray of sun', '☀️'], ['Bill', 'a duck’s bill', '🦆'],
  ].map(([name, hook, pic]) => ({ name, hook, pic }));
  const FEATURES = [
    ['glasses', 'round glasses'], ['freckles', 'freckles'], ['brows', 'huge eyebrows'], ['ears', 'big ears'],
    ['gap', 'gap in the teeth'], ['tall', 'towering hair'], ['nose', 'long nose'], ['mole', 'mole on the cheek'],
  ].map(([id, label]) => ({ id, label }));

  const fresh = () => ({ v: 1, lessons: {}, log: [], held: [], palaces: [], past: {}, digits: {} });

  // ---------- grading ----------
  const norm = s => String(s).toLowerCase().replace(/^\s*(a|an|the)\s+/, '').replace(/[^a-z]/g, '').replace(/s$/, '');
  function near(a, b) { // equal, or one typo in words of five letters or more
    if (a === b) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) ||
      (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  const says = (answer, word) => {
    const item = ITEMS.find(i => i.word === word), a = norm(answer);
    return !!a && [word, ...(item ? item.alt : [])].some(w => near(a, norm(w)));
  };
  // ok | swap (right item, wrong stop) | ghost (from an older list here) | blank | wrong
  const grade = (target, answers, past = []) => target.map((word, i) => {
    const a = answers[i] || '';
    if (says(a, word)) return 'ok';
    if (!norm(a)) return 'blank';
    if (target.some(w => says(a, w))) return 'swap';
    return past.some(w => says(a, w)) ? 'ghost' : 'wrong';
  });
  const score = grades => grades.filter(g => g === 'ok').length / grades.length;

  // ---------- adapting ----------
  const of = (s, kind) => s.log.filter(e => e.kind === kind);
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

  // Difficulty is replayed from the log. Aim: right at the edge, about 80-90% correct.
  function palaceLevel(s) {
    let n = 5, secs = 12;
    for (const e of of(s, 'palace')) {
      if (e.score >= .9) { if (n < 10) n++; else if (e.style === 'solo') secs = Math.max(3, secs * .85); }
      else if (e.score < .6) { if (e.style === 'solo') secs = Math.min(20, secs * 1.2); n = Math.max(4, n - 1); }
    }
    return { n, secs: Math.round(secs) };
  }
  const ladder = (s, kind, start, min, max) => of(s, kind).reduce((l, e) =>
    e.score >= .9 ? Math.min(max, l + 1) : e.score < .6 ? Math.max(min, l - 1) : l, start);
  const numberLevel = s => ladder(s, 'numbers', 1, 1, 6); // 1 sounds, 2 pictures, 3+ long numbers
  const nameLevel = s => ladder(s, 'names', 3, 3, 8);     // how many faces

  function faults(s) {
    const f = { image: 0, order: 0, ghost: 0, fade: 0, n: 0 };
    for (const e of of(s, 'palace').slice(-3)) for (const g of e.grades) {
      f.n++;
      if (g === 'blank' || g === 'wrong') f.image++;
      if (g === 'swap') f.order++;
      if (g === 'ghost') f.ghost++;
    }
    for (const e of of(s, 'review').slice(-2)) f.fade += e.grades.filter(g => g !== 'ok').length;
    return f;
  }

  function skills(s) { // 0..1, or null until there is something to measure
    const f = faults(s), last = (k, n) => { const l = of(s, k).slice(-n); return l.length ? mean(l.map(e => e.score)) : null; };
    const rate = x => f.n ? 1 - x / f.n : null;
    return [
      { id: 'image', kind: 'palace', name: 'Vivid images', value: rate(f.image), tip: 'Blanks mean the image was too tame. Add movement, a smell, or something rude.' },
      { id: 'order', kind: 'palace', name: 'Right stop', value: rate(f.order), tip: 'You remember the thing but not where. Make it touch, break or stain the stop itself.' },
      { id: 'ghost', kind: 'palace', name: 'Clean places', value: rate(f.ghost), tip: 'Old images are leaking in. Rest a place for a few days, or build another.' },
      { id: 'fade', kind: 'palace', name: 'Lasting overnight', value: last('review', 2), tip: 'Lists fade between days. Walk them again the same evening.' },
      { id: 'numbers', kind: 'numbers', name: 'Numbers', value: last('numbers', 3), tip: 'Go back to the sounds until they are instant.' },
      { id: 'names', kind: 'names', name: 'Names and faces', value: last('names', 3), tip: 'Tie the name to one feature of the face, not to the person in general.' },
    ];
  }
  const weakest = s => skills(s).filter(k => k.value !== null && k.value < .85).sort((a, b) => a.value - b.value)[0] || null;

  const STYLES = {
    show: { name: 'Worked examples', does: 'A finished scene at every stop, for you to picture.' },
    ask: { name: 'Your own images', does: 'Questions at every stop. You write the scene.' },
    walk: { name: 'Route first', does: 'You prove you know the route before placing anything.' },
    replay: { name: 'Look back', does: 'A quick check after every three stops.' },
    solo: { name: 'No help, on the clock', does: 'Only the word and a timer.' },
  };
  // Choose a teaching style from the kind of mistake, and drop a style that has failed twice running.
  function pickStyle(s) {
    const rounds = of(s, 'palace');
    if (!rounds.length) return { style: 'show', why: 'You are just starting, so you get finished scenes to picture.' };
    const f = faults(s), top = ['image', 'order', 'ghost', 'fade'].sort((a, b) => f[b] - f[a])[0];
    const two = rounds.slice(-2);
    if (two.length === 2 && two.every(e => e.score >= .9) && f.fade < 2)
      return { style: 'solo', why: 'Two strong rounds in a row, so the help comes off.' };
    if (!f[top]) return { style: 'ask', why: 'No mistakes yet. Images you invent yourself last longer than mine.' };
    const [order, why] = {
      image: [['ask', 'show', 'replay'], 'Your misses are mostly blanks, so this round works on the images.'],
      order: [['walk', 'replay', 'ask'], 'You recall things at the wrong stops, so this round starts with the route.'],
      ghost: [['walk', 'ask', 'replay'], 'Things from old lists are creeping in, so you will clear the route first.'],
      fade: [['replay', 'ask', 'walk'], 'Your lists fade between days, so this round has you recall as you go.'],
    }[top];
    const runs = st => rounds.filter(e => e.style === st).slice(-2).map(e => e.score);
    const failing = st => runs(st).length === 2 && runs(st).every(x => x < .7);
    const style = order.find(st => !failing(st));
    if (style === order[0]) return { style, why };
    if (style) return { style, why: `“${STYLES[order[0]].name}” has not worked for you twice running, so I am teaching this another way.` };
    return { style: order.sort((a, b) => mean(runs(b)) - mean(runs(a)))[0], why: 'This is the style that has worked best for you so far.' };
  }

  // ---------- keeping lists ----------
  const gaps = s => { const r = of(s, 'review').slice(-2); return r.length && mean(r.map(e => e.score)) < .8 ? [.4, 1, 3] : [1, 3, 7]; };
  function hold(s, palace, words, now) {
    s.held = s.held.filter(h => h.palace !== palace);
    s.held.push({ palace, words, step: 0, due: now + gaps(s)[0] * DAY });
    s.past[palace] = [...new Set([...words, ...(s.past[palace] || [])])].slice(0, 30);
  }
  function reviewed(s, palace, sc, now) {
    const h = s.held.find(x => x.palace === palace); if (!h) return;
    if (sc >= .8) h.step++;
    if (h.step > 2) s.held = s.held.filter(x => x !== h); else h.due = now + gaps(s)[h.step] * DAY;
  }

  const LESSON_IDS = ['start', 'pictures', 'palace', 'strange', 'own', 'numbers', 'pao', 'names', 'plateau'];
  function next(s, now) {
    const lesson = LESSON_IDS.find(id => !s.lessons[id]);
    if (lesson === 'start') return { do: 'lesson', id: lesson };
    const due = s.held.filter(h => h.due <= now).sort((a, b) => a.due - b.due)[0];
    if (due) return { do: 'review', palace: due.palace };
    const lp = of(s, 'palace').slice(-1)[0];
    if (lesson && !(lp && lp.score < .6)) return { do: 'lesson', id: lesson };
    if (lesson) return { do: 'practice', kind: 'palace' };
    const drills = s.log.filter(e => ['palace', 'numbers', 'names'].includes(e.kind)).slice(-2).map(e => e.kind);
    const tired = drills.length === 2 && drills[0] === drills[1] ? drills[0] : null;
    const worst = {};
    for (const k of skills(s)) if (k.id !== 'fade') worst[k.kind] = Math.min(worst[k.kind] ?? 1, k.value ?? 0);
    const kind = Object.keys(worst).filter(k => k !== tired).sort((a, b) => worst[a] - worst[b])[0];
    return { do: 'practice', kind };
  }

  const recalled = s => s.log.filter(e => e.kind === 'palace' || e.kind === 'review').reduce((n, e) => n + e.grades.filter(g => g === 'ok').length, 0);
  function streak(s, now) { // days in a row, up to today or yesterday
    const day = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
    const days = new Set(s.log.map(e => day(e.t))); let d = day(now), n = 0;
    if (!days.has(d)) d--;
    while (days.has(d--)) n++;
    return n;
  }
  function played(s) { // does changing the picture by hand help this learner? null until there is enough to compare
    const c = [[0, 0], [0, 0]];
    for (const e of of(s, 'palace')) (e.played || []).forEach((p, i) => { const x = c[p ? 1 : 0]; x[1]++; if (e.grades[i] === 'ok') x[0]++; });
    return c.every(x => x[1] >= 8) ? { plain: c[0][0] / c[0][1], played: c[1][0] / c[1][1] } : null;
  }

  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function drawItems(s, n) { // avoid anything still held or used lately
    const recent = new Set([...s.held.flatMap(h => h.words), ...s.log.slice(-2).flatMap(e => e.words || [])]);
    const pool = shuffle(ITEMS);
    return [...pool.filter(i => !recent.has(i.word)), ...pool.filter(i => recent.has(i.word))].slice(0, n);
  }
  const drawDigit = s => { // missed digits come up more often
    const w = SOUNDS.map((_, d) => 1 + 3 * (s.digits[d] || 0)); let r = Math.random() * w.reduce((a, b) => a + b);
    return w.findIndex(x => (r -= x) < 0);
  };
  const noteDigit = (s, d, ok) => { s.digits[d] = Math.max(0, Math.min(4, (s.digits[d] || 0) + (ok ? -1 : 2))); };

  const api = { ITEMS, SOUNDS, PEGS, NAMES, FEATURES, STYLES, LESSON_IDS, DAY, fresh, says, grade, score, palaceLevel, numberLevel,
    nameLevel, faults, skills, weakest, pickStyle, hold, reviewed, next, shuffle, drawItems, drawDigit, noteDigit, of, recalled, streak, played };
  if (typeof module !== 'undefined') module.exports = api; else root.E = api;
})(this);
