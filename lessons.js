// Lesson text and the hands-on widget that sits beside each page. `w` runs after the page is drawn.
const PAO = [['12', 'chef', 'flipping', 'a pancake', '🧑‍🍳', '🥞', '🍳'], ['34', 'boxer', 'punching', 'a brick wall', '🥊', '🧱', '👊'], ['56', 'bride', 'throwing', 'a bouquet', '👰', '💐', '🤾'],
  ['78', 'surfer', 'riding', 'a wave', '🏄', '🌊', '🏇'], ['90', 'painter', 'painting', 'a portrait', '🧑‍🎨', '🖼️', '🖌️'], ['25', 'cowboy', 'lassoing', 'a cow', '🤠', '🐄', '🪢']];

const W = {
  // Guests at a table; hide them and recall who sat where
  banquet() {
    const guests = ['👸', '🤡', '🧙', '🤴', '🥷'], shown = new Set([0, 1, 2, 3, 4]); let fallen = false;
    const seat = k => `<button type="button" class="seat ${shown.has(k) ? '' : 'hid'}" data-a="seat" data-v="${k}" aria-label="Seat ${k + 1}${shown.has(k) ? ': ' + guests[k] : ', covered'}">${shown.has(k) ? guests[k] : '?'}</button>`;
    const draw = () => board(`<div class="seats"><span></span>${seat(0)}<span></span>${seat(1)}<div class="table" aria-hidden="true">🍗</div>${seat(2)}${seat(3)}<span></span>${seat(4)}</div>
      <p>${!fallen ? 'Look around the table for a few seconds.' : shown.size < 5 ? 'Who sat where? Say it, then tap the seat.' : 'You never tried to learn that. Places did it for you.'}</p>${fallen ? '' : btn('fall', 'Bring down the roof')}`,
      { fall: () => { fallen = true; shown.clear(); draw(); }, seat: k => { shown.add(+k); draw(); } });
    draw();
  },
  // Same word, with and without hooks
  baker() {
    const pics = ['🍞', '🥐', '🔥', '👨‍🍳', '⏰']; let n = 0, tried = false;
    const draw = () => board(`<div class="two"><button type="button" class="reel" data-a="name"><span class="e">🏷️</span><span class="n">Mr Baker</span><span class="hooks">${tried ? '…' : ''}</span><span>${tried ? 'Nothing. It is just a name.' : 'Tap for what it brings to mind'}</span></button>
      <button type="button" class="reel" data-a="job"><span class="e">🧑‍🍳</span><span class="n">a baker</span><span class="hooks">${pics.slice(0, n).join('')}</span><span>${['Tap for what it brings to mind', 'Warm bread', 'Butter on your fingers', 'The heat of the oven', 'A tall white hat', 'Up at four in the morning'][n]}</span></button></div>`,
      { name: () => { tried = true; draw(); }, job: () => { n = Math.min(5, n + 1); draw(); } });
    draw();
  },
  // Walk every stop
  tour() {
    const seen = new Set(); let at = null;
    const visit = i => { at = i; seen.add(i); scene(PALACE, { at: i, pick: all, note: `${seen.size} of 10 visited`, away: all }); const b = $('#tour'); if (b) b.textContent = seen.size === 10 ? 'Walk it again' : 'Next stop'; };
    const all = () => scene(PALACE, { pick: visit, note: seen.size === 10 ? 'You know the route' : 'Tap a stop to go there' });
    all(); return { tour: () => visit(at === null ? 0 : (at + 1) % 10) };
  },
  // Turn a dull image into a strong one
  lab() {
    const on = {}, names = { move: 'Movement', sense: 'Senses', big: 'Scale', touch: 'Contact' };
    const says = ['A glass of milk by the doors. Gone in a minute.', 'Better. There is something to notice.', 'Now it is getting hard to ignore.', 'You will see this one tomorrow.', 'Unforgettable. Sorry about your socks.'];
    const draw = () => { const l = PALACE.loci[1], n = Object.values(on).filter(Boolean).length;
      const bits = (a, s) => a.map(([e, x, y]) => `<text class="pop" x="${l.x + x}" y="${l.y + y}" font-size="${s}">${e}</text>`).join('');
      scene(PALACE, { at: 1, pics: { 1: '🥛' }, looks: { 1: { big: on.big, fx: on.move ? 'shake' : '' } }, note: says[n],
        extra: (on.touch ? bits([['💦', -70, 60], ['💦', 72, 66], ['💥', -62, -62], ['💦', 10, 92]], 46) : '') + (on.sense ? bits([['🤢', 104, -40], ['💨', -108, -14], ['👃', 104, 24]], 40) : '') });
      document.querySelectorAll('[data-lab]').forEach(b => b.setAttribute('aria-pressed', !!on[b.dataset.v])); $('#lab').innerHTML = steps(4, n); };
    draw(); return { lab: k => { on[k] = !on[k]; draw(); } };
  },
  labButtons: () => `<div class="row">${[['move', 'Movement'], ['sense', 'Senses'], ['big', 'Scale'], ['touch', 'Contact']].map(([k, t]) => `<button type="button" class="btn" data-a="lab" data-lab data-v="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div id="lab"></div>`,
  // Spell a number as a word
  speller() {
    const ex = [['32', 'moon', '🌙'], ['14', 'deer', '🦌'], ['71', 'cat', '🐈'], ['90', 'bus', '🚌'], ['94', 'bear', '🐻']]; let k = 0;
    const draw = () => { const [num, word, pic] = ex[k];
      board(`<div class="spell">${[...num].map(d => `<div><strong>${d}</strong>${E.SOUNDS[d].label}</div>`).join('')}<div class="pop"><strong>${pic}</strong>${word}</div></div><div class="row" style="justify-content:center">${ex.map((x, i) => `<button type="button" class="btn" data-a="n" data-v="${i}" aria-pressed="${i === k}">${x[0]}</button>`).join('')}</div>`, { n: i => { k = +i; draw(); } }); };
    draw();
  },
  code() {
    board(`<p>Guess the reason, then flip the card.</p><div class="flips">${E.SOUNDS.map((x, d) => `<button type="button" class="flip" data-a="f" aria-pressed="false" aria-label="${d}: ${x.label}. ${x.why}"><span><b>${d}</b><b>${x.label}<small>${x.why}</small></b></span></button>`).join('')}</div><p id="reason" style="min-height:3.2em"></p>`, { f: (v, b) => { flip(v, b); $('#reason').textContent = b.getAttribute('aria-label'); } });
  },
  mixer() {
    const at = [0, 1, 2];
    const draw = moved => { const [a, b, c] = at.map(i => PAO[i]);
      board(`<div class="digit" style="font-size:clamp(3rem,8vw,6rem);letter-spacing:0">${a[0]} ${b[0]} ${c[0]}</div><div class="reels">${[[a[4], a[1], a[0], 'Person'], [b[6], b[2], b[0], 'Action'], [c[5], c[3], c[0], 'Object']].map(([e, t, n, r], i) => `<button type="button" class="reel" data-a="r" data-v="${i}" aria-label="${r}: ${t}, ${n}. Change it"><span class="e ${moved === i ? 'pop' : ''}">${e}</span><span class="n">${n}</span><span>${t}</span></button>`).join('')}</div><p style="font-size:1.3rem;font-weight:600">A ${a[1]} ${b[2]} ${c[3]}</p>`,
        { r: i => { at[i] = (at[i] + 1) % PAO.length; draw(+i); } }); };
    draw();
  },
  // The Mike example, in three taps
  mike() {
    const f = { feature: E.FEATURES[6], skin: '#E8B48C', hair: '#6B6F7B', bg: '#8FD0D6', shirt: '#3C66A8' }; let k = 0;
    const t = ['This is Mike.', 'Mike sounds like a microphone. 🎤', 'What do you notice first? That nose.', 'Jam it in. Now the nose says his name.'];
    const draw = () => board(`<div class="face">${face(f, k === 3 ? '🎤' : '', k === 2)}</div><p style="font-size:1.2rem;font-weight:600">${t[k]}</p>${btn('k', k === 3 ? 'Again' : 'Next move')}`, { k: () => { k = (k + 1) % 4; draw(); } });
    draw();
  },
  plateau() {
    let on = false; const auto = 'M60 300 C130 160 190 140 560 136', hard = 'M60 300 C130 160 190 140 240 138 S330 118 380 104 S480 70 560 36';
    const draw = () => board(`<svg viewBox="0 0 620 360" style="width:100%;max-width:680px" role="img" aria-label="Sketch: skill levels off on autopilot, and keeps climbing with deliberate practice"><path d="M60 20V320H590" fill="none" stroke="#fff8" stroke-width="2"/><path d="${auto}" fill="none" stroke="#C9B5E6" stroke-width="6" stroke-linecap="round"/>${on ? `<path class="draw" pathLength="1" d="${hard}" fill="none" stroke="#F2B92E" stroke-width="7" stroke-linecap="round"/>` : ''}<g fill="#fff" font-size="17"><text x="590" y="346" text-anchor="end">Hours of practice</text><text x="70" y="34">Skill</text><text x="400" y="166">On autopilot</text>${on ? '<text x="330" y="60">On the edge</text>' : ''}</g></svg><p>${on ? 'Harder, and slower to feel good. It keeps climbing.' : 'Good enough arrives, and progress stops.'} <span style="opacity:.75">A sketch, not data.</span></p>${btn('p', on ? 'Back to autopilot' : 'Practise at the edge')}`, { p: () => { on = !on; draw(); } });
    draw();
  },
};

const LESSONS = {
  start: { pic: '🧠', color: '#EFB6CC', title: 'Find your starting point', about: 'Ten words, one minute, no tricks.', then: () => wordTest('baseline'),
    pages: [{ t: 'Find your starting point', p: ['In <em>Moonwalking with Einstein</em>, reporter Joshua Foer visits a memory contest. The champions tell him their brains are ordinary. A year later he wins the US title himself.', 'Before he trained, researchers tested him. Your turn. Learn ten words in order, however you normally would. You will take this test again at the end.'] }] },
  pictures: { pic: '📸', color: '#8FD0D6', title: 'Pictures stick, words slide', about: 'Your memory is far better than you think.', then: () => pictureTest(),
    pages: [{ t: 'Same word, different memory', p: ['Tell someone a man’s name is Baker, and they soon forget. Tell them he is <strong>a baker</strong>, and they remember.', 'Tap both to see why.', 'Memory needs hooks. The whole art is turning things without hooks into things with them.'], w: 'baker' },
      { t: 'Now test your eyes', p: ['People can look at thousands of photographs and later pick out nearly all the ones they saw.', 'Try ten, at one second each.'] }] },
  palace: { pic: '🏰', color: '#F2B92E', title: 'Walk your first palace', about: 'Put a list in a palace, then walk back and collect it.', then: () => palaceIntro('palace'),
    pages: [{ t: 'A roof falls in', p: ['The story goes that the poet Simonides left a banquet just before the roof collapsed. Nobody could identify the dead. He closed his eyes and could still see where each guest had been sitting.', 'Try it yourself.'], w: 'banquet' },
      { t: 'Learn the route', p: ['Fix a route through a place, always the same way. Leave one image at each stop. To remember, walk the route and look.', 'Walk this one until you could do it with your eyes shut.', () => `<div class="row"><button type="button" class="btn" id="tour" data-a="tour">Start the tour</button></div>`], w: 'tour' }] },
  strange: { pic: '🤪', color: '#F29C7F', title: 'Make it strange', about: 'Dull images vanish. Build ones that will not.', then: () => palaceIntro(null, 'ask'),
    pages: [{ t: 'Make it strange', p: ['A Roman textbook, the <em>Rhetorica ad Herennium</em>, gave the advice champions still use. Ordinary things slip away. The shocking, funny or filthy stays.', 'You need to remember milk, and here is a dull one. Fix it.', () => W.labButtons(), 'Nobody will ever see your images, so be as rude as you like.'], w: 'lab' }] },
  own: { pic: '🏡', color: '#9BD3B4', title: 'Build a palace of your own', about: 'Your childhood home beats any drawing of mine.', then: () => editPlace(),
    pages: [{ t: 'Build a palace of your own', p: ['Foer’s coach, Ed Cooke, had him begin with the house he grew up in. You know yours without trying: the smells, the stairs, the odd corners.', 'You will want several places. New images laid over fresh ones leave ghosts, so each place needs a rest between lists.'] }] },
  numbers: { pic: '🔢', color: '#C8A2E8', title: 'Numbers into pictures', about: 'An old code that turns any number into things you can see.', then: () => numbersDrill(),
    pages: [{ t: 'Numbers into pictures', p: ['You cannot picture 32. You can picture the moon.', 'The Major system gives each digit a consonant sound. Vowels are free, so you fill them in to make a word. Go by sound, not spelling.', 'Tap the numbers to see how they are built.'], w: 'speller' },
      { t: 'Crack the code', p: ['Ten digits, ten sounds. Every one has a reason.', 'Flip them all, then test yourself.'], w: 'code' }] },
  pao: { pic: '🎰', color: '#F7B7C5', title: 'Person, action, object', about: 'Pack six digits into one picture.', then: () => paoTest(),
    pages: [{ t: 'Person, action, object', p: ['Competitors give every number from 00 to 99 a person, doing something, to something. Then they mix them.', 'The first pair of digits picks the person, the second the action, the third the object. Six digits, one ridiculous scene, one stop in the palace.', 'Tap the reels to mix your own.'], w: 'mixer' }] },
  names: { pic: '🎭', color: '#8FD0D6', title: 'Names and faces', about: 'Turn every Baker into a baker.', then: () => namesDrill(),
    pages: [{ t: 'Names and faces', p: ['A name is empty until you give it a picture. Three moves:', '<strong>Turn the name into a thing.</strong> What does it sound like?', '<strong>Find one feature</strong> you notice first in the face.', '<strong>Smash them together.</strong> When you see the feature, you hear the name.'], w: 'mike' }] },
  plateau: { pic: '🧗', color: '#F2B92E', title: 'Get off the plateau', about: 'Why most people stop improving, and how not to.', then: () => wordTest('retest'),
    pages: [{ t: 'Get off the plateau', p: ['You have typed for years without getting faster. Once a skill is good enough, it goes on autopilot. Foer calls this the OK plateau.', 'The psychologist Anders Ericsson studied people who keep improving. They practise what they fail at, with instant feedback.', 'That is why this app gives you longer lists, less help and less time as soon as you are comfortable.'], w: 'plateau' },
      { t: 'The same test again', p: ['Ten words, one minute, as on day one. This time, choose a palace in your head and use it.'] }] },
};
