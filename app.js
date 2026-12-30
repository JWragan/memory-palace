const $ = q => document.querySelector(q), panel = $('#panel'), stage = $('#stage'), main = $('main');
const KEY = 'memory-palace', esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const pct = x => Math.round(x * 100) + '%', cap = s => s[0].toUpperCase() + s.slice(1), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), rnd = (a, b) => a + Math.random() * (b - a + 1) | 0;
let S = E.fresh(), storageBroken = false;
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { storageBroken = true; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { storageBroken = true; } };
const log = e => { e = { t: Date.now(), ...e }; S.log.push(e); save(); return e; };

// ---------- panel ----------
let timer, raf;
const clicks = (el, on) => { el.onclick = ev => { const b = ev.target.closest('[data-a]'); if (b && on[b.dataset.a]) on[b.dataset.a](b.dataset.v, b); }; };
function show(html, on = {}, wide = false) { // `on` maps data-a names to click handlers
  clearTimeout(timer);
  main.className = wide ? 'wide' : '';
  panel.innerHTML = (storageBroken ? '<p class="miss">This browser is blocking storage, so progress will be lost when you close the page.</p>' : '') + html;
  clicks(panel, on);
  const f = panel.querySelector('form'); if (f) f.onsubmit = ev => { ev.preventDefault(); on.submit(new FormData(f), f); };
  const t = panel.querySelector('[autofocus]') || panel.querySelector('h1'); if (t) { if (t.tagName === 'H1') t.tabIndex = -1; t.focus({ preventScroll: true }); }
  scrollTo(0, 0);
}
const btn = (a, label, go, v = '') => `<button type="button" class="btn ${go ? 'go' : ''}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const steps = (n, done, now = -1) => `<div class="steps" role="img" aria-label="${done} of ${n}">${range(0, n - 1).map(i => `<i class="${i === now ? 'c' : i < done ? 'd' : ''}"></i>`).join('')}</div>`;
const flip = (_, b) => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
// Multiple choice, marked in place. Number keys work too.
const choices = opts => `<div class="row">${opts.map(([v, t]) => `<button type="button" class="btn choice" data-a="o" data-v="${esc(v)}">${t}</button>`).join('')}</div><div id="after"></div>`;
function mark(v, right, html, next) {
  panel.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (b.dataset.v === String(right)) b.classList.add('yes'); else if (b.dataset.v === String(v)) b.classList.add('no'); });
  $('#after').innerHTML = `<div class="why"><p><strong>${String(v) === String(right) ? 'Yes.' : 'Not quite.'}</strong> ${html}</p></div>${btn('next', 'Next', 1)}`;
  const b = $('#after .btn'); b.onclick = next; b.focus({ preventScroll: true });
}
document.onkeydown = e => { if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest('input,textarea,select')) { const b = panel.querySelectorAll('.choice')[e.key - 1]; if (b && !b.disabled) b.click(); } };

// ---------- stage ----------
const places = () => [PALACE, STREET, ...S.palaces.map(ownPlace)], placeOf = id => places().find(x => x.id === id) || PALACE;
let current = null; // the lesson whose exercise is running; finishing the exercise completes it
let view = null, here = null;
function board(html, on = {}) { cancelAnimationFrame(raf); here = view = null; stage.onpointerdown = null; stage.innerHTML = `<div class="board">${html}</div>`; clicks(stage, on); }
let thumbs = 0;
const thumb = p => { const id = 't' + thumbs++; // own ids: clips and gradients break when they point into the hidden stage
  return `<svg viewBox="0 0 ${p.w} ${p.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.svg.replace(/(id="|url\(#)(sky|vault)/g, `$1${id}$2`)}</svg>`; };
// One image, as the learner has dressed it: {dx, dy, big, many, flip, fx}
function sprite(pic, k = {}) {
  const s = k.big ? 135 : 62, spots = k.many ? [[0, 0], [-62, -34], [60, -40], [-74, 34], [70, 30], [-14, -74], [8, 60]] : [[0, 0]], z = k.many ? s * .62 : s;
  return spots.map(([x, y], i) => `<g transform="translate(${x * (k.big ? 1.4 : 1)} ${y * (k.big ? 1.4 : 1)})${k.flip ? ' rotate(180)' : ''}"><text class="${k.fx ? 'fx-' + k.fx : ''}" y="${z * .35}" font-size="${z}" style="animation-delay:-${i * .13}s">${pic}</text></g>`).join('');
}
// at: zoom to a stop. pick(i): stops can be clicked. move: the image at `at` can be dragged. away: button back to the overview.
function scene(place, { at = null, pics = {}, looks = {}, missed = [], names = true, pick, move, note, away, extra = '', pop } = {}) {
  const marks = place.loci.map((l, i) => {
    if (at !== null && at !== i && !pics[i]) return '';
    const L = looks[i] || {}, bad = missed.includes(i);
    const pic = pics[i] ? `<g ${move && at === i ? 'class="mover"' : ''} transform="translate(${l.x + (L.dx || 0)} ${l.y + (L.dy || 0)})"><g class="${pop ? 'pop' : ''}" style="animation-delay:${i * .13}s">${bad ? '<circle r="44" fill="#fff" stroke="#B3264A" stroke-width="7"/>' : ''}${sprite(pics[i], bad ? {} : at === null ? { ...L, big: 0, many: 0 } : L)}</g></g>` : '';
    const k = at === null && place.w > 1000 ? 1.45 : 1, w = (l.name.length * 8.6 + 40) * k; // wide places need bigger labels in the overview
    const y = at === null && l.tag || Math.min(l.tag || place.h - 24, l.y + (place.own ? 92 : 105));
    const tag = names ? `<rect class="tag" x="${l.x - w / 2}" y="${y - 17 * k}" width="${w}" height="${26 * k}" rx="${13 * k}" fill="#35125C"/><text x="${l.x}" y="${y + 2 * k}" font-size="${16 * k}" fill="#fff" pointer-events="none">${i + 1}. ${esc(l.name)}</text>` : '';
    return pick && at === null ? `<g data-i="${i}" role="button" tabindex="0" aria-label="Go to ${esc(l.name)}"><rect class="hit" x="${l.x - 55 * k}" y="${l.y - 70}" width="${110 * k}" height="${y - l.y + 85}"/>${pic}${tag}</g>` : pic + tag;
  }).join('') + extra;
  if (here !== place.id) { stage.innerHTML = `<svg class="map" role="group" aria-label="${esc(place.name)}"><g></g><g></g></svg><div class="over"></div>`; stage.querySelector('g').innerHTML = place.svg; view = null; here = place.id; }
  if (!pop) stage.querySelector('.rain')?.remove();
  const svg = stage.firstChild; svg.lastElementChild.innerHTML = marks;
  stage.querySelector('.over').innerHTML = (away ? '<button type="button" data-a="away" style="margin-right:auto">Whole place</button>' : '') + (note ? `<span>${note}</span>` : '');
  const pile = stage.querySelector('.pile'); if (pile) pile.setAttribute('transform', `translate(0 ${26 - Math.min(110, E.recalled(S) * .8)})`);
  const hit = e => { const g = pick && e.target.closest('[data-i]'); if (g) { pick(+g.dataset.i); return true; } };
  stage.onclick = e => { if (e.target.closest('[data-a=away]')) return away(); hit(e); };
  stage.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && hit(e)) e.preventDefault(); };
  stage.onpointerdown = !move ? null : e => { if (e.target.closest('.over')) return;
    const l = place.loci[at], g = stage.querySelector('.mover'), lim = v => Math.max(-150, Math.min(150, v));
    const to = q => { const m = svg.getScreenCTM().inverse(), pt = new DOMPoint(q.clientX, q.clientY).matrixTransform(m), dx = lim(pt.x - l.x), dy = lim(pt.y - l.y); g.setAttribute('transform', `translate(${l.x + dx} ${l.y + dy})`); move(dx, dy); };
    e.preventDefault(); to(e); stage.setPointerCapture(e.pointerId); stage.onpointermove = to; stage.onpointerup = stage.onpointercancel = () => { stage.onpointermove = null; }; };
  const l = place.loci[at], to = l ? [l.x - 190, l.y - 170, 380, 320] : [-20, -20, place.w + 40, place.h + 40];
  const from = view || to, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches || from.every((v, i) => v === to[i]) ? 0 : 700;
  cancelAnimationFrame(raf);
  (function step(t) {
    const k = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, e = k * k * (3 - 2 * k);
    view = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute('viewBox', view.join(' '));
    if (k < 1) raf = requestAnimationFrame(step);
  })(t0);
}
const explore = (place, o = {}) => scene(place, { ...o, pick: i => scene(place, { at: i, away: () => explore(place, o) }) });
function rain() { stage.querySelector('.rain')?.remove(); stage.insertAdjacentHTML('beforeend', `<div class="rain" aria-hidden="true">${range(0, 27).map(i => `<i style="left:${rnd(0, 96)}%;animation-delay:${Math.random() * 1.2}s">${i % 3 ? '💵' : '💰'}</i>`).join('')}</div>`); setTimeout(() => stage.querySelector('.rain')?.remove(), 4200); }

// ---------- navigation ----------
const TABS = { today, lessons, practice, places: placesPage, progress };
$('nav').innerHTML = Object.keys(TABS).map(k => `<button type="button" data-t="${k}">${cap(k)}</button>`).join('');
$('nav').onclick = e => e.target.dataset.t && go(e.target.dataset.t);
$('#home').onclick = () => go('today');
function go(tab) { current = null; document.querySelectorAll('nav button').forEach(b => b.dataset.t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); TABS[tab](); }

const DRILLS = { palace: ['Place a list', 'Images, stops and order.'], numbers: ['Turn numbers into pictures', 'Digits become sounds, sounds become things.'], names: ['Learn some faces', 'Hang each name on a feature.'] };
const startDrill = k => ({ palace: () => palaceIntro(), numbers: numbersDrill, names: namesDrill })[k]();
const when = t => { const h = (t - Date.now()) / 36e5; return h <= 0 ? 'now' : h < 1 ? 'within the hour' : h < 20 ? `in ${plural(Math.round(h), 'hour')}` : h < 30 ? 'tomorrow' : `in ${plural(Math.round(h / 24), 'day')}`; };
const stats = () => { const best = Math.max(0, ...E.of(S, 'palace').map(e => e.grades.filter(g => g === 'ok').length));
  return `<dl class="stats"><div><dt>Day streak</dt><dd>${E.streak(S, Date.now())}</dd></div><div><dt>Best list</dt><dd>${best}</dd></div><div><dt>Notes in the vault</dt><dd>${E.recalled(S)}</dd></div></dl>`; };

function today() {
  const n = E.next(S, Date.now()), w = E.weakest(S), L = LESSONS[n.id], doneN = E.LESSON_IDS.filter(id => S.lessons[id]).length;
  const [title, text, label, act] = n.do === 'lesson'
    ? [L.title, L.about, S.lessons.start ? 'Start lesson' : 'Start', () => lesson(n.id)]
    : n.do === 'review' ? ['Walk back through ' + esc(placeOf(n.palace).name.replace(/^The/, 'the')), 'You left a list here. See how much is still standing.', 'Start walking', () => review(n.palace)]
    : [DRILLS[n.kind][0], DRILLS[n.kind][1], 'Start practice', () => startDrill(n.kind)];
  explore(n.palace ? placeOf(n.palace) : PALACE, { names: false, note: 'Tap around to explore' });
  const held = S.held.filter(h => h.palace !== n.palace);
  show(`<h1>${title}</h1><p style="font-size:1.15rem">${text}</p><div class="row">${btn('go', label, 1)}</div>
    ${S.log.length ? stats() + '<p class="soft">Everything you recall adds a note to the bread vault, top left. Fill it until you can swim.</p>' : ''}
    ${doneN && doneN < 9 ? `<h2>Course</h2>${steps(9, doneN, doneN)}` : ''}
    ${w ? `<div class="why"><p><strong>Working on: ${w.name.toLowerCase()}.</strong> ${w.tip}</p></div>` : ''}
    ${held.length ? `<h2>Lists you are keeping</h2><ul class="list">${held.map(h => `<li class="keep">${thumb(placeOf(h.palace))}<span><strong>${esc(placeOf(h.palace).name)}</strong><br>${plural(h.words.length, 'thing')}, walk again ${when(h.due)}</span></li>`).join('')}</ul>` : ''}`, { go: act });
}

// ---------- lessons ----------
function lesson(id, i = 0) {
  const L = LESSONS[id], P = L.pages[i], lastPage = i === L.pages.length - 1, on = {};
  show(`${L.pages.length > 1 ? steps(L.pages.length, i, i) : ''}<h1>${P.t}</h1>${P.p.map(x => typeof x === 'function' ? x() : `<p>${x}</p>`).join('')}<div class="row">${i ? btn('back', 'Back') : ''}${btn('on', lastPage ? 'Try it' : 'Next', 1)}</div>`, on);
  Object.assign(on, P.w ? W[P.w]() : explore(PALACE, { names: false }), { back: () => lesson(id, i - 1), on: () => { if (lastPage) { current = id; L.then(); } else lesson(id, i + 1); } });
}
const finished = () => { if (current) { S.lessons[current] = Date.now(); current = null; save(); } };
const endRow = extra => `<div class="row">${btn('done', 'Done', 1)}${extra || ''}</div>`;
const tile = (a, v, art, bg, title, text, badge) => `<button type="button" class="tile" data-a="${a}" data-v="${v}"><div class="art" style="background:${bg}">${art}${badge ? `<div class="badge">${badge}</div>` : ''}</div><h3>${title}</h3><p>${text}</p></button>`;

function lessons() {
  const up = E.LESSON_IDS.find(id => !S.lessons[id]);
  show(`<h1>Lessons</h1><p class="soft">Built on the ideas in <em>Moonwalking with Einstein</em> by Joshua Foer. The book is well worth reading alongside. This is not an official companion.</p>
    <div class="tiles">${E.LESSON_IDS.map(id => tile('open', id, `<span aria-hidden="true">${LESSONS[id].pic}</span>`, LESSONS[id].color, LESSONS[id].title, LESSONS[id].about, S.lessons[id] ? '✓ Done' : id === up ? 'Up next' : '')).join('')}</div>`, { open: id => lesson(id) }, true);
}
function practice() {
  const lv = E.palaceLevel(S), st = E.pickStyle(S);
  show(`<h1>Practice</h1><div class="tiles half">
    ${tile('go', 'palace', thumb(PALACE), '#F7B7C5', DRILLS.palace[0], `${lv.n} things. Teaching style: ${E.STYLES[st.style].name.toLowerCase()}.`)}
    ${tile('go', 'numbers', '<span aria-hidden="true">3️⃣2️⃣🌙</span>', '#C8A2E8', DRILLS.numbers[0], NUM_LEVELS(E.numberLevel(S)))}
    ${tile('go', 'names', '<span aria-hidden="true">🎤👃</span>', '#8FD0D6', DRILLS.names[0], `${E.nameLevel(S)} faces.`)}
    ${tile('test', '', '<span aria-hidden="true">⏱️</span>', '#F2B92E', 'Ten-word test', 'The test from day one, to see how far you have come.')}</div>`,
    { go: k => startDrill(k), test: () => wordTest(S.log.some(e => e.kind === 'baseline') ? 'retest' : 'baseline') }, true);
}

// ---------- the palace round ----------
function palaceIntro(prefer, forced) {
  const free = places().filter(x => !S.held.some(h => h.palace === x.id));
  const byDue = [...S.held].sort((a, b) => b.due - a.due)[0];
  const pre = prefer && free.some(x => x.id === prefer) ? prefer : free.length ? free[free.length - 1].id : byDue.palace;
  const pick = E.pickStyle(S), style = forced || pick.style, lv = E.palaceLevel(S);
  const why = forced ? 'This lesson is about inventing images, so you write them.' : pick.why;
  show(`<h1>Place ${lv.n} things</h1>
    <div class="why"><p><strong>${E.STYLES[style].name}.</strong> ${why} ${E.STYLES[style].does}</p></div>
    <p><label for="where">Where</label><br><select id="where">${places().map(x => `<option value="${esc(x.id)}" ${x.id === pre ? 'selected' : ''}>${esc(x.name)}${S.held.some(h => h.palace === x.id) ? ' (holding a list)' : ''}</option>`).join('')}</select></p>
    <p id="warn" class="soft"></p><div class="row">${btn('go', 'Start walking', 1)}</div>`, { go: () => {
      const place = placeOf($('#where').value), n = Math.min(lv.n, place.loci.length), items = E.drawItems(S, n);
      const R = { place, items, style, secs: lv.secs, scenes: [], looks: {}, t0: Date.now() };
      style === 'walk' ? rehearse(R) : put(R, 0);
    } });
  const warn = () => { const id = $('#where').value, h = S.held.find(x => x.palace === id); explore(placeOf(id), { note: 'Look round before you start' }); $('#warn').textContent = h ? `This place holds a list you were going to walk again ${when(h.due)}. Starting here replaces it.` : ''; };
  $('#where').onchange = warn; warn();
}
function rehearse(R, i = 0, wrong = false) { // tap the stops in order; labels stay hidden because their numbers would give it away
  const n = R.items.length;
  if (i === n) return put(R, 0);
  const pick = k => k === i ? rehearse(R, i + 1) : rehearse(R, i, true);
  scene(R.place, { names: !!R.place.own, pick, note: i ? `You are at the ${esc(R.place.loci[i - 1].name)}` : '' });
  show(`${steps(n, i, i)}<h1>Walk it empty first</h1><p>${i ? `You are at the <strong>${esc(R.place.loci[i - 1].name)}</strong>. Tap the next stop in the picture.` : 'Tap the place where the route begins.'}</p>${wrong ? `<p class="miss">Not that one. Look for the ${esc(R.place.loci[i].name)}.</p>` : ''}`);
}
const ASK = ['What is it doing to you?', 'What does it smell or sound like?', 'What is wrong with its size, or how many are there?', 'What would embarrass you to say out loud?', 'What does it do to the stop itself? Break it, stain it, block it?'];
const LOOKS = [['big', 'Giant'], ['many', 'Swarm'], ['shake', 'Shaking'], ['spin', 'Spinning'], ['flip', 'Upside down']];
function put(R, i) {
  if (i === R.items.length) return gap(R);
  const it = R.items[i], l = R.place.loci[i], solo = R.style === 'solo', ask = R.style === 'ask' || R.style === 'walk', look = R.looks[i] = {};
  const f = E.faults(S), q = R.style === 'walk' || f.order > f.image ? ASK[4] : ASK[i % ASK.length];
  const draw = pop => scene(R.place, { at: i, pics: solo ? {} : { [i]: it.pic }, looks: R.looks, pop, note: solo ? '' : 'Drag it where it belongs', move: solo ? null : (dx, dy) => { look.dx = dx; look.dy = dy; look.played = true; } });
  draw(true);
  const on = () => { if (ask) R.scenes[i] = (panel.querySelector('textarea').value || '').trim(); R.style === 'replay' && (i % 3 === 2 || i === R.items.length - 1) ? lookBack(R, i - i % 3, i) : put(R, i + 1); };
  show(`${steps(R.items.length, i, i)}<p class="soft">Stop ${i + 1}: ${esc(l.name)}</p><h1 style="font-size:3rem">${cap(it.word)}</h1>
    ${solo ? `<div class="clock"><i style="animation-duration:${R.secs}s"></i></div><p>Make it move. Make it touch the ${esc(l.name)}.</p>`
      : `${ask ? `<p>${q}</p><p><label for="sc">Your scene</label><textarea id="sc" rows="3" autofocus></textarea></p>` : `<p style="font-size:1.15rem">${it.scene}</p>`}
      <h2>Make it stranger</h2><div class="row" style="margin-top:0">${LOOKS.map(([k, t]) => `<button type="button" class="btn" data-a="look" data-v="${k}" aria-pressed="false">${t}</button>`).join('')}</div><p class="soft"><small>Drag it onto the ${esc(l.name)}. Where it touches is what you will remember.</small></p>`}
    <div class="row">${btn('on', i === R.items.length - 1 ? 'Placed the last one' : 'Placed it, walk on', 1)}</div>`, { on, look: (k, b) => {
      if (k === 'shake' || k === 'spin') { look.fx = look.fx === k ? '' : k; panel.querySelectorAll('[data-a=look]').forEach(x => ['shake', 'spin'].includes(x.dataset.v) && x.setAttribute('aria-pressed', x.dataset.v === look.fx)); }
      else { look[k] = !look[k]; b.setAttribute('aria-pressed', look[k]); }
      look.played = true; draw();
    } });
  if (solo) timer = setTimeout(on, R.secs * 1000);
}
function lookBack(R, a, b) {
  scene(R.place);
  show(`<h1>Look back</h1><p>What did you leave at these stops?</p><form>${range(a, b).map((k, j) => `<p><label for="b${k}">${cap(esc(R.place.loci[k].name))}</label><input id="b${k}" name="${k}" autocomplete="off" ${j ? '' : 'autofocus'}></p>`).join('')}<div class="row"><button class="btn go">Check</button></div></form>`,
    { submit: d => {
      const bad = range(a, b).filter(k => !E.says(d.get(String(k)), R.items[k].word));
      if (!bad.length) return put(R, b + 1);
      scene(R.place, { pics: Object.fromEntries(range(a, b).map(k => [k, R.items[k].pic])), missed: bad, pop: true });
      show(`<h1>Fix ${bad.length === 1 ? 'one' : 'these'} now</h1>${bad.map(k => `<p><strong>${cap(esc(R.place.loci[k].name))}: ${R.items[k].word}.</strong> ${R.items[k].scene}</p>`).join('')}<div class="row">${btn('on', 'Fixed, walk on', 1)}</div>`, { on: () => put(R, b + 1) });
    } });
}
function gap(R, k = 0) { // sums push the list out of short-term memory, so recall has to use the palace
  if (k === 3) return recall(R);
  const a = rnd(12, 48), b = rnd(3, 9); scene(R.place, { names: false });
  show(`<h1>Clear your head</h1><p>Three quick sums, so that you recall from the palace and not from the echo in your ears.</p><form><p><label for="sum">${a} + ${b}</label><input id="sum" name="x" inputmode="numeric" autocomplete="off" autofocus></p><div class="row"><button class="btn go">Next</button></div></form>`, { submit: () => gap(R, k + 1) });
}
function recall(R) {
  const n = R.items.length, last = E.of(S, 'palace').slice(-1)[0];
  const back = R.kind !== 'review' && n >= 6 && last && last.score >= .9;
  const order = range(0, n - 1); if (back) order.reverse();
  R.answers = []; if (R.kind === 'review') R.t0 = Date.now();
  (function at(j) {
    if (j === n) return results(R);
    const i = order[j], l = R.place.loci[i]; scene(R.place, { at: i, note: back ? 'Walking backwards' : '' });
    show(`${steps(n, j, j)}<h1>What is at the ${esc(l.name)}?</h1><form><p><label for="ans">You see</label><input id="ans" name="x" autocomplete="off" autocapitalize="off" autofocus></p><div class="row"><button class="btn go">Walk on</button></div></form><p class="soft"><small>Nothing there? Leave it empty and walk on.</small></p>`,
      { submit: d => { R.answers[i] = d.get('x'); at(j + 1); } });
  })(0);
}
const ADVICE = {
  blank: () => 'Nothing came. The image was too quiet: give it movement and a smell.',
  wrong: (a) => `You said “${esc(a)}”. The image was there but not clear enough to name. Exaggerate the one part that says what it is.`,
  swap: (a, stop) => `You said “${esc(a)}”, which was at another stop. Make each image damage the ${esc(stop)} itself.`,
  ghost: (a) => `You said “${esc(a)}”, left over from an older list. This place needs a rest.`,
};
function results(R) {
  const words = R.items.map(i => i.word), now = Date.now(), kind = R.kind || 'palace';
  const past = (S.past[R.place.id] || []).filter(w => !words.includes(w));
  const grades = E.grade(words, R.answers, past), before = E.pickStyle(S).style;
  const heldBefore = JSON.stringify(S.held), lv0 = E.palaceLevel(S).n;
  const e = log({ kind, style: R.style, grades, score: E.score(grades), words, secs: (now - R.t0) / 1000, ...(R.looks && R.style !== 'solo' ? { played: words.map((_, i) => !!R.looks[i]?.played) } : {}) });
  const settle = () => { S.held = JSON.parse(heldBefore); kind === 'review' ? E.reviewed(S, R.place.id, e.score, now) : E.hold(S, R.place.id, words, now); save(); };
  settle(); finished();
  (function draw(first) {
    const missed = grades.flatMap((g, i) => g === 'ok' ? [] : [i]), nx = E.pickStyle(S), lv = E.palaceLevel(S).n, h = S.held.find(x => x.palace === R.place.id);
    scene(R.place, { pics: Object.fromEntries(R.items.map((it, i) => [i, it.pic])), looks: R.looks, missed, pop: first });
    if (!missed.length) rain();
    show(`<h1 style="font-size:3rem">${missed.length ? `${words.length - missed.length} of ${words.length}` : `All ${words.length}`}</h1>
      ${missed.length ? `<ul class="list">${missed.map(i => `<li><strong>${cap(esc(R.place.loci[i].name))}: ${words[i]}</strong><br>${ADVICE[grades[i]](R.answers[i], R.place.loci[i].name)}${R.scenes?.[i] ? `<br><span class="soft">Your scene: ${esc(R.scenes[i])}</span>` : ''}<br><button type="button" class="link" data-a="right" data-v="${i}"><small>I had this right</small></button></li>`).join('')}</ul>` : '<p>Every stop, every image. That is the whole trick, and you just did it.</p>'}
      <div class="why"><p><strong>Next time:</strong> ${lv === lv0 ? '' : `${lv} things instead of ${lv0}. `}${E.STYLES[nx.style].name}${nx.style !== before ? ', a change of style' : ''}. ${nx.why}</p></div>
      <p>${h ? `Leave the list where it is. You will walk it again ${when(h.due)}.` : 'This list has lasted. The place is free for something new.'}</p>
      ${endRow(btn('again', 'Another list'))}`,
      { right: i => { grades[i] = 'ok'; e.score = E.score(grades); settle(); draw(); }, done: () => go('today'), again: () => palaceIntro() });
  })(true);
}
function review(id) { const h = S.held.find(x => x.palace === id); recall({ kind: 'review', style: 'review', place: placeOf(id), items: h.words.map(w => E.ITEMS.find(i => i.word === w)) }); }

// ---------- ten-word test ----------
const pips = (n, of = 10) => `<div class="pips" role="img" aria-label="${n} of ${of}">${range(1, of).map(i => `<i class="${i <= n ? 'd' : ''}"></i>`).join('')}</div>`;
function wordTest(kind) {
  const words = E.drawItems(S, 10).map(i => i.word);
  const ask = () => show(`<h1>Now write them in order</h1><form><ol class="answers">${words.map((_, i) => `<li><input name="${i}" aria-label="Word ${i + 1}" autocomplete="off" ${i ? '' : 'autofocus'}></li>`).join('')}</ol><div class="row"><button class="btn go">Check my answers</button></div></form>`,
    { submit: d => {
      const grades = E.grade(words, words.map((_, i) => d.get(String(i)))), first = E.of(S, 'baseline')[0], e = log({ kind, grades, score: E.score(grades), words }); finished();
      const right = Math.round(e.score * 10), then = first && Math.round(first.score * 10);
      show(`<h1>${right} of 10 in place</h1>${kind === 'baseline' ? pips(right) + '<p>Whatever you scored is fine. This is your ordinary memory with no technique at all, and it is the last time you will use it like this.</p>'
        : `${first ? `<p style="margin:0">Day one</p>${pips(then)}<p style="margin:0">Now</p>` : ''}${pips(right)}<p>${first && right > then ? 'Same brain, better method.' : 'No gain yet. Did you walk a palace, or repeat the words? Under pressure most people slip back to repeating.'}</p>`}
        <table>${words.map((w, i) => `<tr><td>${i + 1}</td><td>${w}</td><td class="${grades[i] === 'ok' ? 'ok' : 'miss'}">${grades[i] === 'ok' ? '✓ ' : '✗ '}${esc(d.get(String(i)) || 'blank')}</td></tr>`).join('')}</table>${endRow()}`, { done: () => go('today') }, true);
    } }, true);
  show(`<h1>Learn these in order</h1><div class="clock"><i style="animation-duration:60s"></i></div><ol class="words">${words.map(w => `<li>${w}</li>`).join('')}</ol><div class="row">${btn('go', 'I am ready', 1)}</div>`, { go: ask }, true);
  timer = setTimeout(ask, 60000);
}

// ---------- picture recognition ----------
function pictureTest() {
  const all = E.shuffle(E.ITEMS), seen = all.slice(0, 10), other = all.slice(10, 20), q = E.shuffle(seen); let ok = 0;
  show('<h1>Just look</h1><p>One second each. Do not try to memorise anything.</p>');
  const flash = i => { if (i === 10) return pick(0); board(`<div class="huge pop">${seen[i].pic}</div>`); timer = setTimeout(() => flash(i + 1), 1000); };
  const pick = i => {
    if (i === 10) { log({ kind: 'pictures', score: ok / 10 }); finished(); explore(PALACE, { names: false }); return show(`<h1>${ok} of 10</h1>${pips(ok)}<p>One second each, and no effort. ${ok >= 8 ? 'Your visual memory was never the problem.' : 'Even a glance leaves a mark. It gets stronger when the picture means something.'} The rest of the course is about using it.</p>${endRow()}`, { done: () => go('today') }); }
    show(`${steps(10, i, i)}<h1>Which one did you see?</h1><p>Go with your first feeling.</p>`);
    board(`<div class="two">${E.shuffle([q[i], other[i]]).map(x => `<button type="button" class="reel huge" data-a="p" data-v="${x.word}" aria-label="${x.word}">${x.pic}</button>`).join('')}</div>`, { p: w => { if (w === q[i].word) ok++; pick(i + 1); } });
  };
  flash(0);
}

// ---------- numbers ----------
const NUM_LEVELS = l => l === 1 ? 'Digits and their sounds.' : l === 2 ? 'Two digits, one picture.' : `Numbers ${2 * l} digits long.`;
const codeTable = () => `<table><tr><th>Digit</th><th>Sound</th><th>Why</th></tr>${E.SOUNDS.map((x, d) => `<tr><td>${d}</td><td><strong>${x.label}</strong></td><td>${x.why}</td></tr>`).join('')}</table>`;
const help = open => `<details ${open ? 'open' : ''}><summary>Show the code</summary>${codeTable()}</details>`;
const spell = p => [...p.num].map(d => `${d} is ${E.SOUNDS[d].label}`).join(', ');
const pairs = ps => `<div class="row" style="justify-content:center">${ps.map(p => `<button type="button" class="flip pair" data-a="f" aria-pressed="false" aria-label="${p.num}: ${p.word}"><span><b>${p.num}</b><b><em>${p.pic}</em>${p.word}</b></span></button>`).join('')}</div>`;
function numbersDrill() {
  const lv = E.numberLevel(S), prev = E.of(S, 'numbers').slice(-1)[0], hint = prev && prev.score < .7;
  const total = lv === 1 ? 12 : lv === 2 ? 8 : 3; let ok = 0, lastD = -1;
  const end = () => { const e = log({ kind: 'numbers', level: lv, score: ok / total }); finished(); const n = E.numberLevel(S), bad = Object.keys(S.digits).filter(d => S.digits[d] > 1);
    board(`<div class="digit">${ok}/${total}</div>`); if (ok === total) rain();
    show(`<h1>${ok} of ${total}</h1><div class="why"><p><strong>Next time:</strong> ${NUM_LEVELS(n)} ${n > lv ? 'You are ready to move up.' : n < lv ? 'One step back, to make the sounds automatic.' : e.score < .7 ? 'The code will stay on screen while you settle in.' : 'Same level, until it feels easy.'}${bad.length ? ` Digits you miss will come up more: ${bad.join(', ')}.` : ''}</p></div>${endRow(btn('again', 'Again'))}`, { done: () => go('today'), again: numbersDrill }); };
  const step = i => {
    if (i === total) return end();
    const next = () => step(i + 1), top = steps(total, i, i), score = good => { if (good) ok++; save(); };
    if (lv === 1) {
      let d; do d = E.drawDigit(S); while (d === lastD); lastD = d;
      board(`<div class="digit pop">${d}</div>`);
      return show(`${top}<h1>Which sound is ${d}?</h1>${choices(E.shuffle([d, ...E.shuffle(range(0, 9).filter(x => x !== d)).slice(0, 3)]).map(o => [o, E.SOUNDS[o].label]))}${help(hint)}`,
        { o: o => { E.noteDigit(S, d, +o === d); score(+o === d); mark(o, d, `${d} is <strong>${E.SOUNDS[d].label}</strong>. ${E.SOUNDS[d].why}`, next); } });
    }
    if (lv === 2) {
      const [p, ...others] = E.shuffle(E.PEGS);
      board(`<div class="digit pop">${p.num}</div>`);
      return show(`${top}<h1>Which word is ${p.num}?</h1><p>Say the two sounds and fill in a vowel.</p>${choices(E.shuffle([p, ...others.slice(0, 3)]).map(o => [o.num, o.word]))}${help(hint)}`,
        { o: o => { const good = o === p.num; [...p.num].forEach(d => E.noteDigit(S, d, good)); score(good); board(`<div class="huge pop">${p.pic}</div><div class="digit" style="font-size:5rem">${p.num}</div>`); mark(o, p.num, `${p.num} is <strong>${p.word}</strong>: ${spell(p)}.`, next); } });
    }
    const ps = E.shuffle(E.PEGS).slice(0, lv), num = ps.map(p => p.num).join('');
    board(`<p>Picture each one first. Flip a card to check.</p>${pairs(ps)}`, { f: flip });
    show(`${top}<h1>Remember this number</h1><p>Turn each pair into a thing, then make each thing do something to the next.</p><div class="row">${btn('hide', 'Hide it, I have it', 1)}</div>${help(hint)}`,
      { hide: () => { board('<div class="digit">?</div>'); show(`${top}<h1>What was the number?</h1><form><p><label for="num">All ${num.length} digits</label><input id="num" name="x" inputmode="numeric" autocomplete="off" autofocus></p><div class="row"><button class="btn go">Check</button></div></form>`,
        { submit: d => { const good = d.get('x').replace(/\D/g, '') === num; score(good); board(pairs(ps), { f: flip }); stage.querySelectorAll('.flip').forEach(b => flip(0, b));
          show(`${top}<h1>${good ? 'Yes' : 'Not quite'}</h1><p>It was <strong>${ps.map(p => p.num).join(' ')}</strong>.</p><div class="row"><button type="button" class="btn go" data-a="on" autofocus>Next</button></div>`, { on: next }); } }); } });
  };
  step(0);
}

// ---------- person, action, object ----------
function paoTest(i = 0, ok = 0) {
  if (i === 3) { log({ kind: 'pao', score: ok / 3 }); finished(); W.mixer(); return show(`<h1>${ok} of 3</h1><p>Six entries here, a hundred in a full set. Competitors spend months on theirs, using people they know or find funny. Get the Major system solid first.</p>${endRow()}`, { done: () => go('today') }); }
  const [a, b, c] = E.shuffle(PAO), art = nums => `<div class="reels">${[[a[4], a[1], a[0]], [b[6], b[2], b[0]], [c[5], c[3], c[0]]].map(([e, t, n]) => `<div class="reel"><span class="e">${e}</span><span class="n">${nums ? n : '?'}</span><span>${t}</span></div>`).join('')}</div>`;
  board(art());
  show(`${steps(3, i, i)}<h1>A ${a[1]} ${b[2]} ${c[3]}</h1><form><p><label for="n">Which six digits?</label><input id="n" name="x" inputmode="numeric" autocomplete="off" autofocus></p><div class="row"><button class="btn go">Check</button></div></form><details><summary>Show the list</summary><table>${PAO.map(x => `<tr><td><strong>${x[0]}</strong></td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</table></details>`,
    { submit: d => { const good = d.get('x').replace(/\D/g, '') === a[0] + b[0] + c[0]; board(art(true)); show(`${steps(3, i, i)}<h1>${good ? 'Yes' : 'Not quite'}</h1><p>${cap(a[1])} is ${a[0]}, ${b[2]} is ${b[0]}, ${c[3]} is ${c[0]}.</p><div class="row"><button type="button" class="btn go" data-a="on" autofocus>Next</button></div>`, { on: () => paoTest(i + 1, ok + good) }); } });
}

// ---------- names ----------
const SPOT = { glasses: [100, 108], freckles: [68, 132], brows: [80, 90], ears: [36, 112], gap: [100, 152], tall: [100, 28], nose: [100, 132], mole: [130, 138] };
function face(f, stuck, ring) { // stuck: an emoji jammed onto the feature. ring: circle the feature
  const h = { glasses: 0, freckles: 0, brows: 0, ears: 0, gap: 0, tall: 0, nose: 0, mole: 0, [f.feature.id]: 1 }, k = f.skin, H = f.hair;
  return `<svg viewBox="0 0 200 220" role="img" aria-label="Face with ${f.feature.label}">${r(0, 0, 200, 220, f.bg)}${p('M30 220 q10 -48 70 -48 t70 48z', f.shirt)}${r(84, 150, 32, 40, k)}
    ${h.ears ? c(36, 112, 26, k) + c(164, 112, 26, k) + c(36, 112, 13, '#0002') + c(164, 112, 13, '#0002') : c(48, 112, 11, k) + c(152, 112, 11, k)}
    ${h.tall ? `<ellipse cx="100" cy="50" rx="56" ry="48" fill="${H}"/>` : ''}<ellipse cx="100" cy="110" rx="52" ry="62" fill="${k}"/>
    ${p('M46 100 q0 -56 54 -56 t54 56 q-20 -30 -54 -30 t-54 30', H)}
    ${c(80, 108, 6, INK) + c(120, 108, 6, INK)}${line('M71 94 h18 M111 94 h18', h.brows ? 13 : 4, h.brows ? H : INK)}
    ${h.glasses ? `<g fill="none" stroke="${INK}" stroke-width="5"><circle cx="78" cy="108" r="19"/><circle cx="122" cy="108" r="19"/></g>` : ''}
    ${h.nose ? p('M96 108 q-20 38 4 40 q24 -2 4 -40z', '#0003') : line('M100 116 q-6 14 3 14', 3, '#0006')}
    ${h.gap ? p('M76 144 h48 q-4 20 -24 20 t-24 -20', '#fff', `stroke="${INK}" stroke-width="3"`) + r(96, 145, 8, 12, INK) : line('M82 150 q18 12 36 0', 4)}
    ${h.freckles ? [[66, 126], [74, 132], [64, 136], [134, 126], [126, 132], [136, 136], [90, 122], [110, 122]].map(q => c(q[0], q[1], 2.8, '#7A3B1C')).join('') : ''}${h.mole ? c(130, 136, 6, '#3A1E12') : ''}${ring ? `<circle class="pop" cx="${SPOT[f.feature.id][0]}" cy="${SPOT[f.feature.id][1]}" r="30" fill="none" stroke="#B3264A" stroke-width="5"/>` : ''}${stuck ? `<text class="pop" x="${SPOT[f.feature.id][0]}" y="${SPOT[f.feature.id][1] + 20}" font-size="56" text-anchor="middle">${stuck}</text>` : ''}</svg>`;
}
function namesDrill() {
  const n = E.nameLevel(S), prev = E.of(S, 'names').slice(-1)[0], hints = !prev || prev.score < .8;
  const skins = ['#F3CDB0', '#C98B62', '#8A5636', '#E8B48C'], hairs = ['#2B2230', '#A8562A', '#D9B25F', '#6B6F7B'], bgs = ['#8FD0D6', '#F5C84B', '#EFB6CC', '#B9A6E0'], shirts = ['#B8405A', '#3C66A8', '#4FA08F', '#35125C'];
  const nm = E.shuffle(E.NAMES), ft = E.shuffle(E.FEATURES), one = a => a[rnd(0, a.length - 1)];
  const people = range(0, n - 1).map(i => ({ ...nm[i], feature: ft[i], skin: one(skins), hair: one(hairs), bg: one(bgs), shirt: one(shirts) }));
  const meet = i => { if (i === n) return ask(); const f = people[i]; let stuck = false;
    const draw = () => board(`<div class="face">${face(f, stuck ? f.pic : '')}</div>${hints ? btn('stick', stuck ? 'Take it off' : `Jam ${f.pic} into the ${f.feature.label}`) : ''}`, { stick: () => { stuck = !stuck; draw(); } }); draw();
    show(`${steps(n, i, i)}<h1 style="font-size:3rem">${f.name}</h1><p style="font-size:1.15rem">${hints ? `Turn ${f.name} into ${f.hook}. Now jam it into the ${f.feature.label}. See it, and feel it.` : `What does ${f.name} sound or look like? What feature do you notice first? Put them together.`}</p><div class="row">${btn('on', i === n - 1 ? 'Got it' : 'Next person', 1)}</div>`, { on: () => meet(i + 1) }); };
  const ask = () => { const q = E.shuffle(people); show(`<h1>Who is who?</h1><form><div class="faces">${q.map((f, i) => `<div class="face">${face(f)}<input name="${i}" aria-label="Name for the face with ${f.feature.label}" autocomplete="off" ${i ? '' : 'autofocus'}></div>`).join('')}</div><div class="row"><button class="btn go">Check names</button></div></form>`,
    { submit: d => { const good = q.map((f, i) => E.says(d.get(String(i)), f.name)), sc = good.filter(Boolean).length / n; log({ kind: 'names', score: sc }); finished(); const m = E.nameLevel(S);
      show(`<h1>${good.filter(Boolean).length} of ${n}</h1><div class="faces">${q.map((f, i) => `<div class="face">${face(f, f.pic)}<p style="margin:.5rem 0 0"><strong>${f.name}</strong><br>${good[i] ? '<span class="ok">✓ Right</span>' : `<span class="miss">✗ ${esc(d.get(String(i)) || 'blank')}</span><br><small>Try ${f.hook} on the ${f.feature.label}.</small>`}</p></div>`).join('')}</div><div class="why"><p><strong>Next time:</strong> ${m} faces, ${sc < .8 ? 'with a suggested image for each name.' : 'and you invent the images.'}</p></div>${endRow(btn('again', 'More faces'))}`, { done: () => go('today'), again: namesDrill }, true); } }, true); };
  meet(0);
}

// ---------- places ----------
function placesPage() {
  show(`<h1>Places</h1><p>Two are drawn for you. Real places you know well work better.</p><div class="tiles">${places().map(x => { const h = S.held.find(y => y.palace === x.id);
    return tile(x.own ? 'edit' : 'look', esc(x.id), thumb(x), '#F7B7C5', esc(x.name), `${plural(x.loci.length, 'stop')}. ${h ? `Walk again ${when(h.due)}.` : 'Free for a new list.'}${x.own ? ' Tap to edit.' : ''}`, h ? `Holding ${h.words.length}` : ''); }).join('')}
    ${tile('add', '', '<span aria-hidden="true">＋</span>', 'var(--tint)', 'Add a place', 'Your home, your school, your walk to work.')}</div>`,
    { add: () => editPlace(), edit: id => editPlace(id), look: id => { const x = placeOf(id); explore(x, { note: 'Tap a stop to go there' }); show(`<h1>${x.name}</h1><p>Walk the route in your head, then check yourself.</p><ol>${x.loci.map(l => `<li>${cap(l.name)}</li>`).join('')}</ol><div class="row">${btn('back', 'Back to places')}</div>`, { back: () => go('places') }); } }, true);
}
function editPlace(id) {
  const x = S.palaces.find(q => q.id === id), held = x && S.held.some(h => h.palace === id);
  show(`<h1>${x ? 'Edit this place' : 'Add a place'}</h1><p>Close your eyes and stand outside. Walk in. List what you pass, always in the same direction. Choose things that look different from each other.</p>
    <form><p><label for="nm">Name</label><input id="nm" name="name" required maxlength="40" placeholder="Grandma’s house" value="${esc(x ? x.name : '')}" autofocus></p>
    <p><label for="lo">Stops, one per line, five to twelve</label><textarea id="lo" name="loci" rows="12" placeholder="garden gate&#10;front step&#10;umbrella stand">${esc(x ? x.loci.join('\n') : '')}</textarea></p><p class="miss" id="err" role="alert"></p>
    <div class="row"><button class="btn go">Save place</button>${x ? btn('del', 'Delete place') : ''}</div></form>`, {
    submit: d => {
      const name = d.get('name').trim(), loci = d.get('loci').split('\n').map(t => t.trim().slice(0, 28)).filter(Boolean), err = t => { $('#err').textContent = t; };
      if (!name) return err('Give the place a name.');
      if (loci.length < 5 || loci.length > 12) return err(`You have ${plural(loci.length, 'stop')}. Use between five and twelve.`);
      if (new Set(loci.map(l => l.toLowerCase())).size < loci.length) return err('Two stops have the same name. Tell them apart, such as “kitchen door” and “back door”.');
      const h = held && S.held.find(q => q.palace === id); if (h && loci.length < h.words.length) return err(`This place is holding ${h.words.length} things, so it needs at least that many stops for now.`);
      if (x) Object.assign(x, { name, loci }); else S.palaces.push({ id: 'p' + Date.now(), name, loci });
      here = null; finished(); save(); go('places');
    },
    del: () => { if (confirm(`Delete “${x.name}”${held ? ' and the list it is holding' : ''}?`)) { S.palaces = S.palaces.filter(q => q !== x); S.held = S.held.filter(h => h.palace !== id); delete S.past[id]; save(); go('places'); } },
  });
  const box = $('#lo'), live = () => { const loci = box.value.split('\n').map(t => t.trim().slice(0, 28)).filter(Boolean).slice(0, 12); here = null; view = null;
    loci.length ? scene(ownPlace({ id: 'draft', name: 'Your place', loci }), { note: loci.length < 5 ? `${5 - loci.length} more to go` : `${loci.length} stops, ready` }) : board('<div class="huge">🏡</div><p>Your route appears here as you type.</p>'); };
  box.oninput = live; live();
}

// ---------- progress ----------
function lineChart(rounds) { // one series: score per list, against the 80-90% target band
  const w = 720, h = 230, L = 46, R = 14, T = 12, B = 34, x = i => L + i * (w - L - R) / (rounds.length - 1), y = v => T + (1 - v) * (h - T - B);
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Score for each of your last ${rounds.length} lists. The table below has the numbers."><rect x="${L}" y="${y(.9)}" width="${w - L - R}" height="${y(.8) - y(.9)}" fill="#F2B92E" opacity=".28"/>${[0, .5, 1].map(v => `<path d="M${L} ${y(v)}H${w - R}" stroke="#E2DCEA"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('')}
    <path d="M${rounds.map((e, i) => `${x(i)} ${y(e.score)}`).join('L')}" fill="none" stroke="#5A2BA0" stroke-width="2" stroke-linejoin="round"/>${rounds.map((e, i) => `<circle cx="${x(i)}" cy="${y(e.score)}" r="5" fill="#5A2BA0" stroke="#fff" stroke-width="2"/>`).join('')}<text x="${L}" y="${h - 6}">Oldest</text><text x="${w - R}" y="${h - 6}" text-anchor="end">Latest</text></svg><div class="tip" hidden></div>`;
}
function progress() {
  const sk = E.skills(S), base = E.of(S, 'baseline')[0], re = E.of(S, 'retest').slice(-1)[0], rounds = E.of(S, 'palace'), w = E.weakest(S), st = E.pickStyle(S), lv = E.palaceLevel(S), pl = E.played(S), recent = rounds.slice(-20);
  const day = e => new Date(e.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), got = e => `${Math.round(e.score * e.grades.length)} of ${e.grades.length}`;
  show(`<h1>Progress</h1>${stats()}
    ${base ? `<h2>Ten-word test</h2><p style="margin:0">Day one: ${Math.round(base.score * 10)} of 10</p>${pips(Math.round(base.score * 10))}${re ? `<p style="margin:0">Latest: ${Math.round(re.score * 10)} of 10</p>${pips(Math.round(re.score * 10))}` : '<p class="soft">Take it again from Practice whenever you like.</p>'}` : '<p>Take the first lesson, and your results will show up here.</p>'}
    ${recent.length > 1 ? `<h2>Score per list</h2><p class="soft">The gold band is the target, 80 to 90%. Easier than that and you coast, harder and you guess.</p><div class="chart">${lineChart(recent)}</div>` : ''}
    <h2>Your skills</h2><ul class="list">${sk.map(k => `<li><strong>${k.name}</strong> ${k.value === null ? '<span class="soft">Not measured yet</span>' : `${pct(k.value)}<div class="meter ${k.value < .85 ? 'low' : ''}"><i style="width:${pct(k.value)}"></i></div>${k.value < .85 ? k.tip : ''}`}</li>`).join('')}</ul>
    <h2>How you are being taught</h2><div class="why"><p><strong>${E.STYLES[st.style].name}.</strong> ${st.why} Lists of ${lv.n}${w ? `, with extra work on ${w.name.toLowerCase()}` : ''}.</p></div>
    ${pl ? `<p>You recall <strong>${pct(pl.played)}</strong> of the images you dragged or changed, and <strong>${pct(pl.plain)}</strong> of the ones you left alone.</p>` : ''}
    ${rounds.length ? `<h2>Recent lists</h2><table><tr><th>Date</th><th>Style</th><th>Right</th><th>Mistakes</th></tr>${recent.slice().reverse().map(e => { const m = [['blank', 'blank'], ['wrong', 'unclear'], ['swap', 'wrong stop'], ['ghost', 'old list']].map(([g, t]) => [e.grades.filter(q => q === g).length, t]).filter(q => q[0]).map(q => q.join(' ')).join(', ');
      return `<tr><td>${day(e)}</td><td>${E.STYLES[e.style].name}</td><td>${got(e)}</td><td>${m || 'none'}</td></tr>`; }).join('')}</table>` : ''}
    <div class="row" style="margin-top:2.5rem">${btn('reset', 'Erase all progress')}</div>`,
    { reset: () => { if (confirm('Erase all progress, lists and places you added? This cannot be undone.')) { S = E.fresh(); save(); go('today'); } } }, true);
  const ch = $('.chart'); if (!ch) return;
  const tip = ch.querySelector('.tip'), dots = [...ch.querySelectorAll('circle')];
  ch.onpointermove = ev => { const box = ch.getBoundingClientRect(), mid = d => { const b = d.getBoundingClientRect(); return b.left + b.width / 2; };
    const i = dots.reduce((a, d, k) => Math.abs(mid(d) - ev.clientX) < Math.abs(mid(dots[a]) - ev.clientX) ? k : a, 0), b = dots[i].getBoundingClientRect();
    dots.forEach((d, k) => d.setAttribute('r', k === i ? 7 : 5)); tip.hidden = false; tip.textContent = `${day(recent[i])}: ${got(recent[i])}`; tip.style.left = Math.max(60, Math.min(box.width - 60, mid(dots[i]) - box.left)) + 'px'; tip.style.top = b.top - box.top + 'px'; };
  ch.onpointerleave = () => { tip.hidden = true; dots.forEach(d => d.setAttribute('r', 5)); };
}

go('today');
