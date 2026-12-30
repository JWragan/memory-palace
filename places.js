// The illustrated practice places. Each stop has a name, the point where its image goes, and optionally its label's height.
const INK = '#35125C';
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}"/>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d, f, s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const line = (d, w = 6, col = INK) => p(d, 'none', `stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const stops = a => a.map(([name, x, y, tag]) => ({ name, x, y, tag }));

const cloud = (x, y) => `<g class="cloud"><rect x="${x}" y="${y}" width="150" height="34" rx="17" fill="#fff" opacity=".75"/><rect x="${x + 34}" y="${y - 22}" width="74" height="44" rx="22" fill="#fff" opacity=".75"/></g>`;
const GOLD = '#F2B92E', GOLD2 = '#C98A12';
const dome = (x, y, q, f = GOLD) => p(`M${x - q} ${y} C${x - q * 1.35} ${y - q} ${x - q * .3} ${y - q * 1.1} ${x} ${y - q * 1.9} C${x + q * .3} ${y - q * 1.1} ${x + q * 1.35} ${y - q} ${x + q} ${y} Z`, f) + line(`M${x} ${y - q * 1.85} V${y - q * 1.85 - 26}`, 5, GOLD2) + c(x, y - q * 1.85 - 28, 6, GOLD);
const chandelier = (x, y) => line(`M${x} ${y} V${y + 22} M${x - 30} ${y + 24} Q${x} ${y + 48} ${x + 30} ${y + 24}`, 5, GOLD) + [-30, 0, 30].map(d => c(x + d, y + (d ? 17 : 32), 6, '#FFF3C4')).join('');
const bread = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${r(-17, -9, 34, 18, '#3FA66B', 2)}${r(-14, -6, 28, 12, '#8FD9A8', 1)}${c(0, 0, 4, '#1F6B43')}</g>`;
const PALACE = {
  id: 'palace', name: 'The palace', w: 1000, h: 700,
  loci: stops([['gold gates', 75, 545, 645], ['grand doors', 212, 525, 645], ['knight', 322, 530, 645], ['throne', 450, 515, 645], ['treasure', 600, 535, 645],
    ['banquet', 745, 510, 645], ['champagne', 890, 535, 645], ['gold bathtub', 850, 318, 388], ['royal bed', 545, 325, 388], ['bread vault', 265, 330, 388]]),
  svg: [
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#F59FB8"/><stop offset=".7" stop-color="#FFE3C9"/></linearGradient><clipPath id="vault"><rect x="170" y="207" width="190" height="193"/></clipPath></defs>', r(-600, -500, 2200, 1700, 'url(#sky)'), c(60, 90, 44, '#FFF0B8'), cloud(300, 20), cloud(-120, 180), cloud(760, -60), r(-600, 620, 2200, 700, '#3E9468'),
    p('M-600 660 H1600 V700 H-600 Z', '#F3E3EC'),
    // towers and domes
    r(120, 120, 80, 500, '#F3E3EC'), r(940, 120, 80, 500, '#F3E3EC'), dome(160, 122, 44), dome(980, 122, 44),
    dome(265, 178, 58, '#7A3FB0'), dome(875, 178, 58, '#7A3FB0'), r(470, 90, 200, 100, '#F3E3EC'), dome(570, 92, 88), ...[500, 550, 600, 640].map(x => r(x - 4, 112, 16, 50, '#4B1F78', 8)),
    r(150, 176, 840, 18, GOLD), r(160, 190, 820, 430, '#4B1F78'),
    r(170, 200, 190, 200, '#2C5A4A'), r(368, 200, 302, 200, '#D9658B'), r(678, 200, 292, 200, '#7CC9D6'),
    r(170, 410, 190, 210, '#C8A2E8'), r(368, 410, 302, 210, '#A32643'), r(678, 410, 292, 210, '#3D6BB5'),
    ...[[170, 200, 190], [368, 200, 302], [678, 200, 292], [170, 410, 190], [368, 410, 302], [678, 410, 292]].map(([x, y, w]) => r(x, y, w, 7, GOLD)),
    // gold gates
    ...[16, 40, 64, 88, 112].map(x => p(`M${x} 620 V548 l6 -18 l6 18 V620 Z`, GOLD)), r(8, 566, 126, 8, GOLD2), r(8, 604, 126, 8, GOLD2), c(70, 586, 14, GOLD), c(70, 586, 7, GOLD2),
    // grand doors, knight
    p('M174 620 V478 Q212 420 250 478 V620 Z', GOLD), p('M181 620 V482 Q212 436 243 482 V620 Z', '#7A3FB0'), line('M212 458 V620', 4, GOLD), c(204, 552, 5, GOLD), c(220, 552, 5, GOLD),
    r(296, 604, 44, 16, GOLD2), r(302, 556, 13, 48, '#B9C4D6'), r(319, 556, 13, 48, '#B9C4D6'), r(296, 500, 42, 60, '#D5DDEA', 10), c(317, 482, 19, '#D5DDEA'), r(303, 477, 28, 6, INK), p('M317 464 q18 -26 24 2 z', '#A32643'), line('M349 618 V455', 5, GOLD2), p('M349 432 l8 26 h-16 z', '#D5DDEA'),
    // throne room
    chandelier(530, 416), r(385, 604, 130, 16, GOLD2), p('M412 606 V462 l18 16 l20 -30 l20 30 l18 -16 V606 Z', GOLD), r(424, 492, 52, 62, '#7A3FB0', 8), r(404, 556, 92, 20, '#7A3FB0', 6), r(398, 536, 14, 70, GOLD), r(488, 536, 14, 70, GOLD),
    // treasure chest
    ...[[556, 556], [576, 546], [598, 541], [620, 546], [642, 556], [587, 556], [610, 556]].map(q => c(q[0], q[1], 13, GOLD) + c(q[0], q[1], 8, '#FFD968')), r(542, 562, 116, 58, '#7C4426', 5), r(542, 562, 116, 9, GOLD2), r(590, 562, 20, 26, GOLD), ...[[530, 612], [662, 613], [520, 615]].map(q => c(q[0], q[1], 7, GOLD)),
    // banquet, champagne fountain
    chandelier(745, 416), p('M690 532 H802 V600 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 Z', '#fff'), r(684, 526, 124, 9, GOLD, 3), r(702, 506, 6, 20, GOLD), r(784, 506, 6, 20, GOLD), c(705, 502, 5, '#FFE08A'), c(787, 502, 5, '#FFE08A'),
    p('M835 594 H945 l-10 26 H845 Z', GOLD), r(884, 500, 12, 96, GOLD2), p('M848 548 h84 l-12 14 h-60 z', GOLD), p('M864 500 h52 l-10 12 h-32 z', GOLD), line('M874 498 q-18 14 -18 48 M906 498 q18 14 18 48 M854 560 q-8 12 -8 32 M926 560 q8 12 8 32', 5, '#FFE9A6').replace('<path', '<path class="flow"'),
    // gold bathtub
    p('M760 328 H945 q0 54 -44 54 H804 q-44 0 -44 -54', GOLD), r(752, 320, 200, 12, '#FFD968', 6), line('M925 320 V276 h-22', 7, GOLD), ...[[790, 314, 14], [812, 308, 17], [838, 313, 13], [866, 311, 16]].map(q => c(q[0], q[1], q[2], '#fff')), c(715, 265, 25, GOLD), c(715, 265, 19, '#E4F7FA'),
    // royal bed
    p('M440 226 H652 L640 254 H452 Z', '#7A3FB0'), r(436, 220, 220, 9, GOLD), r(446, 228, 9, 168, GOLD), r(638, 228, 9, 168, GOLD), r(455, 345, 183, 42, '#fff', 8), r(455, 356, 183, 32, '#7A3FB0', 4), r(586, 330, 48, 22, '#FFF3C4', 9),
    // vault you can swim in: a pool of notes
    c(212, 252, 32, '#B9C4D6'), c(212, 252, 24, '#8595AD'), line('M212 234 V270 M194 252 H230', 5, '#E6ECF5'), c(212, 252, 7, GOLD), line('M338 398 V262 h-16 V300', 6, GOLD),
    // app.js raises the pile as more is recalled
    '<g clip-path="url(#vault)"><g class="pile">', p('M170 356 q24 -16 48 0 t48 0 t48 0 t46 0 V620 H170 Z', '#2F8F5B'),
    ...[0, 1, 2, 3].flatMap(k => [[188, 362, -14], [222, 352, 12], [262, 360, -8], [300, 350, 16], [338, 361, -12], [205, 382, 8], [244, 380, -15], [284, 382, 10], [322, 384, -6]].map(([x, y, a]) => bread(x, y + k * 40, a))), '</g></g>',
  ].join(''),
};

const shop = (i, wall, awn, h) => { const x = i * 160 + 6;
  return r(x, 620 - h, 148, h, wall) + r(x + 24, 640 - h, 34, 46, '#E4F3FA') + r(x + 90, 640 - h, 34, 46, '#E4F3FA') +
    r(x + 12, 470, 124, 150, INK) + r(x + 18, 476, 118 - 6, 144, '#E4F3FA') + [0, 1, 2, 3, 4, 5].map(k => r(x + 2 + k * 24, 436, 24, 36, k % 2 ? '#fff' : awn)).join(''); };
const STREET = {
  id: 'street', name: 'The high street', w: 1600, h: 700,
  loci: stops(['bus stop', 'bakery', 'barber', 'fountain', 'clock tower', 'bookshop', 'statue', 'flower shop', 'cinema', 'bridge'].map((n, i) =>
    [n, i * 160 + 80, { 3: 440, 4: 520, 6: 335, 9: 510 }[i] || 545, i % 2 ? 705 : 655])),
  svg: [
    r(-600, -600, 2800, 2000, '#FBDDB0'), c(1130, 130, 55, '#F2803A'), cloud(240, 60), cloud(860, 0), cloud(520, -140), r(-600, 620, 2800, 800, '#7C8AA0'), r(-600, 620, 2800, 16, '#C9D3E3'),
    // bus stop
    r(14, 450, 132, 14, '#B8405A', 4), line('M24 462 V618 M136 462 V618', 7), r(36, 580, 88, 9, INK), c(80, 425, 24, '#3C66A8'), r(66, 416, 28, 16, '#fff', 3),
    shop(1, '#F29C7F', '#B8405A', 330), shop(2, '#8FD0D6', '#3C66A8', 400), ...[0, 1, 2].map(k => r(440, 500 + k * 30, 12, 15, '#B8405A')), 
    // fountain
    p('M490 570 H630 l-14 50 H504 Z', '#fff'), r(552, 490, 16, 82, '#C9D3E3'), p('M520 486 h80 l-14 16 h-52z', '#fff'), line('M560 480 q-34 -50 -52 70 M560 480 q34 -50 52 70', 5, '#3C8FC4').replace('<path', '<path class="flow"'),
    // clock tower
    r(672, 240, 96, 380, '#4FA08F'), p('M662 240 L720 130 L778 240 Z', INK), c(720, 300, 36, '#fff'), line('M720 300 V276 M720 300 L736 308', 5), p('M692 620 V500 q28 -40 56 0 V620 Z', INK),
    shop(5, '#8C86CC', '#F5C84B', 360),
    // statue
    r(990, 520, 100, 100, '#C9D3E3'), r(980, 508, 120, 14, '#fff'), p('M1010 508 l10 -90 h40 l10 90z', '#4E7F78'), c(1040, 398, 20, '#4E7F78'), line('M1056 430 L1086 380', 12, '#4E7F78'),
    shop(7, '#EFB6CC', '#4FA08F', 310),
    // cinema
    r(1286, 230, 148, 390, '#B8405A'), r(1276, 420, 168, 46, '#F5C84B'), ...[0, 1, 2, 3, 4, 5, 6].map(k => c(1290 + k * 23, 443, 6, '#fff')), r(1346, 250, 28, 150, '#fff'), r(1306, 490, 108, 130, INK),
    // bridge
    r(1446, 620, 700, 700, '#3C8FC4'), p('M1440 620 V580 Q1520 500 1610 580 V620 H1580 Q1520 560 1470 620 Z', '#9C4A3B'), line('M1444 560 Q1520 480 1606 560', 6),
  ].join(''),
};

// A place the learner made: their own stop names along a path. They supply the picture from memory.
function ownPlace({ id, name, loci }) {
  const pts = loci.map((n, i) => { const row = i / 4 | 0, k = i % 4; return [n, 140 + (row % 2 ? 3 - k : k) * 240, 150 + row * 200]; });
  const h = 100 + Math.ceil(loci.length / 4) * 200;
  return { id, name, w: 1000, h, loci: stops(pts), own: true,
    svg: r(-600, -600, 2200, h + 1200, '#4FA08F') + line('M' + pts.map(q => `${q[1]} ${q[2]}`).join(' L'), 26, '#3E8878') + pts.map(q => c(q[1], q[2], 62, '#DDF0EA')).join('') };
}
