/* Drawings: racers, and the places they race through. Every racer fits a 100 x 80 box and faces right. */
const INK = '#1c2233';
const COLORS = {red: '#e0392f', blue: '#2f74e0', green: '#2fa35b', orange: '#f28a1e', purple: '#8a55cf', pink: '#ee6fa5'};
const pth = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const cir = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const shade = d => pth(d, '#000', 'opacity=".18"');
const glow = d => pth(d, '#fff', 'opacity=".35"');
const limb = (d, c, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dark = (d, w = 6) => `<g opacity=".25">${limb(d, '#000', w)}</g>`;
const eye = (x, y, r = 3.4) => cir(x, y, r, '#fff') + cir(x + r * .3, y, r * .55, INK);
const wheel = (x, y, r) => cir(x, y, r, INK) + cir(x, y, r * .5, '#c4ccd8') + cir(x, y, r * .2, INK);

function gallop(c) {
  const far = ['M30 44L19 54L8 57', 'M62 43L77 50L90 47'], near = ['M28 44L25 56L14 65', 'M60 44L70 56L83 63'];
  return far.map(d => limb(d, c) + dark(d)).join('') + near.map(d => limb(d, c)).join('') + [[8, 57], [90, 47], [14, 65], [83, 63]].map(p => cir(...p, 3.6, INK)).join('');
}
function steed(c, mane) {
  return pth('M23 32Q6 22 1 42Q8 36 9 50Q17 44 24 41z', mane) + gallop(c) +
    pth('M24 30Q40 25 58 29L74 9Q77 3 83 6L97 18Q100 25 93 26L82 22L72 42Q64 51 50 48Q40 47 32 50Q20 48 20 38Q20 32 24 30z', c) +
    shade('M20 40Q40 44 70 40Q64 51 50 48Q40 47 32 50Q21 48 20 40z') + pth('M74 8L74-3L81 5z', c) +
    pth('M75 5Q60 9 51 28Q58 32 65 26Q71 19 79 9z', mane) + eye(84, 13) + cir(94, 21, 1.2, INK);
}
function saurus(c) {
  return pth('M54 44L57 60H51V67H69L65 44z', c) + shade('M54 44L57 60H51V67H69L65 44z') +
    pth('M2 36Q20 43 32 31Q44 18 58 20L60 8Q62-3 76-3L90-1Q99 3 97 12L94 17H79V22H91Q88 28 76 28Q74 44 60 50L40 52Q18 52 2 36z', c) +
    pth('M76 28Q74 44 60 50L48 51Q64 42 66 27z', '#fff', 'opacity=".45"') + shade('M2 36Q20 46 42 44L50 51L40 52Q18 52 2 36z') +
    pth('M79 17l3 4 3-4 3 4 3-4 3 3v-3z', '#fff') + pth('M38 44L35 60H27V67H46L53 48z', c) + limb('M68 33L78 36', c, 5) + dark('M68 33L78 36', 5) + eye(77, 6, 4) + cir(92, 5, 1.3, INK);
}
const RACERS = {
  car: ['Race car', c => pth('M3 26h18v6h-5v8H9v-8H3z', INK) + pth('M5 50Q5 38 20 37L36 35Q44 20 58 20H64Q73 20 79 36L90 40Q98 43 97 54L94 60H8Q5 56 5 50z', c) + glow('M22 37L36 35L90 40L92 42L36 39z') +
    pth('M43 35Q50 25 58 25H63Q69 26 73 36z', '#cfeaff') + eye(56, 31) + eye(65, 31) + shade('M5 50H97L94 60H8Q5 56 5 50z') + cir(41, 47, 8, '#fff') + `<text x="41" y="51.500" font-size="12" font-weight="700" text-anchor="middle" fill="${INK}">1</text>` + wheel(23, 58, 10) + wheel(77, 58, 10)],
  rocket: ['Rocket', c => pth('M0 35L20 24V46z', '#f28a1e') + pth('M8 35L20 29V41z', '#ffd84a') + pth('M20 24L12 6L42 21z', c) + pth('M20 46L12 64L42 49z', c) + shade('M20 46L12 64L42 49z') +
    pth('M18 21H62Q86 23 98 35Q86 47 62 49H18z', '#f4f6fb') + pth('M72 22.500Q90 27 98 35Q90 43 72 47.500z', c) + pth('M25 21h8v28h-8z', c) + shade('M18 40H92Q80 47.500 62 49H18z') + cir(54, 34, 11, c) + cir(54, 34, 8, '#cfeaff') + eye(51, 34, 3) + eye(58, 34, 3)],
  horse: ['Horse', c => steed(c, INK)],
  cheetah: ['Cheetah', c => limb('M19 35Q0 32 3 12', c, 5) + cir(3, 12, 3, INK) + gallop(c) + pth('M16 32Q40 23 66 24Q78 28 72 42Q60 45 46 42Q34 50 22 47Q12 40 16 32z', c) + shade('M15 40Q40 38 73 38Q70 43 60 44L46 42Q34 50 22 47Q15 44 15 40z') +
    [[26, 34], [36, 30], [34, 39], [45, 33], [54, 29], [55, 37], [64, 32], [24, 42]].map(p => cir(...p, 2.4, INK)).join('') + cir(71, 9, 4.500, c) + cir(84, 9, 4.500, c) + cir(78, 19, 13, c) + pth('M78 20Q92 17 95 23Q93 30 82 30Q76 27 78 20z', '#fff') + cir(93, 21, 2.2, INK) + eye(76, 16) + eye(85, 15) + limb('M86 19L85 25', INK, 1.500)],
  dino: ['Dinosaur', c => pth('M14 40l2-9 7 7 3-11 8 5 3-11 8 5 5-9 5 6 2-9 6 2z', '#ffd84a') + saurus(c)],
  unicorn: ['Unicorn', c => pth('M80 5L93-10L87 8z', '#f5b400') + steed('#f7f3fb', c)],
  truck: ['Monster truck', c => pth('M5 32L10 16H38L45 2H66L75 16L95 20V34H5z', c) + pth('M47 16L52 6H63L69 16z', '#cfeaff') + eye(55, 12, 3) + eye(63, 12, 3) + shade('M5 27H95V34H5z') + pth('M10 24Q24 14 40 24Q28 20 26 28z', '#ffd84a') + pth('M18 34h64v6H18z', INK) + wheel(23, 51, 17) + wheel(77, 51, 17)],
  shark: ['Skating shark', c => pth('M14 34L-1 10L4 34L-1 52z', c) + pth('M42 18L50-6L64 17z', c) + pth('M6 34Q30 12 64 16Q90 20 99 34Q84 50 56 50Q28 50 6 34z', c) + shade('M42 18L50-6L52 17z') + pth('M26 45Q60 36 98 35Q84 50 56 50Q38 50 26 45z', '#fff') + limb('M76 40Q86 41 92 36', INK, 2) + pth('M78 40l3 5 3-5z', '#fff') + eye(82, 27, 4) + limb('M60 27Q56 33 60 39M54 27Q50 33 54 39', '#0004', 2) + limb('M14 56H86', INK, 5) + wheel(26, 63, 5) + wheel(74, 63, 5)],
  robot: ['Robot', c => limb('M50 4V-6', INK, 2.500) + cir(50, -7, 3.500, '#ffd84a') + limb('M66 32L84 30L92 22', '#8d97a8', 5) + pth('M30 26h40v28H30z', c) + shade('M30 44h40v10H30z') + pth('M38 32h24v8H38z', '#fff') + pth('M40 34h12v4H40z', '#2fa35b') + limb('M34 34L18 40L10 32', '#8d97a8', 5) + `<rect x="32" y="2" width="38" height="23" rx="7" fill="#dfe5ee"/><rect x="37" y="7" width="30" height="13" rx="5" fill="${INK}"/>` + cir(47, 13, 3.500, '#6fe3ff') + cir(59, 13, 3.500, '#6fe3ff') + `<rect x="22" y="53" width="58" height="16" rx="8" fill="${INK}"/>` + [32, 45, 58, 70].map(x => cir(x, 61, 4.500, '#8d97a8')).join('')],
  dragon: ['Dragon', c => pth('M50 28L58-8L40-1L22-9L28 6L12 10Q30 16 36 34z', c) + shade('M50 28L58-8L40-1L22-9L28 6L12 10Q30 16 36 34z') + pth('M66-1L58-10L74-4z', '#ffd84a') + pth('M2 36L-2 27L10 33z', '#ffd84a') + saurus(c)]
};
const FIRST = ['car', 'rocket', 'horse', 'cheetah', 'dino', 'unicorn'], LATER = ['truck', 'shark', 'robot', 'dragon'];
const racerSvg = (r, c, cls = '') => `<svg class="racer ${cls}" viewBox="-2 -12 104 82" aria-hidden="true">${RACERS[r][1](COLORS[c])}</svg>`;

/* ---------- Places ---------- */
const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const tree = pth('M-4 0h8v-22h-8z', '#8a5a34') + cir(0, -34, 18, '#3f9b4e') + cir(-12, -25, 12, '#3f9b4e') + cir(12, -25, 12, '#2f8240');
const flower = limb('M0 0V-14', '#2f8240', 3) + cir(-5, -17, 5, '#fff') + cir(5, -17, 5, '#fff') + cir(0, -22, 5, '#fff') + cir(0, -17, 4, '#f5b400');
const cactus = limb('M0 0V-38M0-14H-13V-26M0-18H13V-32', '#3d8a55', 9);
const mesa = pth('M-60 0L-44-52H34L58 0z', '#d9733c') + shade('M10 0L20-52H34L58 0z') + pth('M-49-36H41L46-26H-52z', '#efa064');
const boat = pth('M-22-8H22L14 2H-14z', '#d8322a') + limb('M0-8V-44', INK, 2.500) + pth('M3-44V-13H24z', '#fff') + pth('M-3-38V-13H-18z', '#ffd84a');
const palm = limb('M0 0Q4-20-2-42', '#a56d3c', 6) + limb('M-2-42Q-20-50-26-34M-2-42Q16-54 26-36M-2-42Q-12-60-22-54M-2-42Q8-62 18-56', '#2f9a58', 6);
const tower = (h, c) => pth(`M-20 0V${-h}H20V0z`, c) + shade(`M6 0V${-h}H20V0z`) + Array.from({length: Math.floor(h / 16) - 1}, (_, i) => pth(`M-13 ${-h + 8 + i * 16}h7v8h-7zM-1 ${-h + 8 + i * 16}h7v8h-7z`, '#ffe58a')).join('');
const peak = pth('M-80 0L0-92L80 0z', '#7189ad') + shade('M0-92L80 0H20z') + pth('M-26-62L0-92L26-62L12-68L2-56L-10-68z', '#fff');
const pine = pth('M-3 0h6v-10h-6z', '#8a5a34') + pth('M-17-8L0-34L17-8z', '#2b7a5b') + pth('M-13-24L0-48L13-24z', '#2b7a5b') + pth('M-6-37L0-48L6-37z', '#fff');
const cupcake = pth('M-20-24H20L13 0H-13z', '#5aa7e8') + shade('M4-24H20L13 0H2z') + pth('M-25-23Q-26-38-12-38Q-10-52 2-52Q14-50 13-38Q27-37 25-23z', '#fff') + cir(2, -54, 6, '#d8322a');
const lolly = limb('M0 0V-34', '#fff', 4) + cir(0, -46, 16, '#8a55cf') + `<path d="M0-46a5 5 0 0 1 10 0a10 10 0 0 1-20 0a13 13 0 0 1 13-13" fill="none" stroke="#fff" stroke-width="3.500"/>`;
const planet = cir(0, -40, 20, '#f28a1e') + shade('M8-58A20 20 0 0 1-8-22A26 26 0 0 0 8-58z') + `<ellipse cx="0" cy="-40" rx="33" ry="8" fill="none" stroke="#ffd84a" stroke-width="4" transform="rotate(-16 0 -40)"/>`;
const crater = `<ellipse cx="0" cy="0" rx="20" ry="6" fill="#5f5891"/><ellipse cx="0" cy="2" rx="16" ry="4" fill="#4d477c"/>`;
const base = pth('M-26 0a26 26 0 0 1 52 0z', '#dfe5ee') + shade('M8-24.700A26 26 0 0 1 26 0H8z') + pth('M-8 0v-12h16v12z', INK) + limb('M0-26V-40', '#dfe5ee', 3) + cir(0, -42, 4, '#d8322a');
const hill = c => pth('M-130 0Q-60-62 0-40Q60-74 130 0z', c);
// name, ground, road, far shapes, near shapes, foreground
const LANDS = {
  add: ['Green meadow', '#86cb6c', '#b98d5e', [hill('#5fb15a'), hill('#74bf63')], [tree, tree, tree], flower],
  sub: ['Red desert', '#f2c37d', '#c98a4b', [mesa, mesa], [cactus, cactus, mesa], cactus],
  seq: ['Ocean beach', '#f9e0a2', '#d9b878', [pth('M-140 0V-26H140V0z', '#2f8fd0'), pth('M-140 0V-26H140V0z', '#2f8fd0')], [boat, palm, boat], palm],
  mul: ['Busy city', '#9aa5b6', '#5b6577', [tower(96, '#5b7fb8'), tower(70, '#b36a7e')], [tower(56, '#4d9a94'), tower(84, '#d98a4e'), tree], tree],
  div: ['Snowy mountains', '#eef5fb', '#a9bdd3', [peak, peak], [pine, pine, pine], pine],
  frac: ['Candy land', '#f9b9cb', '#e0809c', [hill('#f58fae'), hill('#fbd0dc')], [cupcake, lolly, cupcake], lolly],
  dec: ['Outer space', '#8f88c2', '#5f5891', [planet, hill('#6f68a4')], [base, crater, planet], crater]
};
const SKIES = [0, '#9ddcf9', '#ffe08f', '#ffab80', '#a79be6', '#24306b'];
function land(skill, w, y, s) {
  const [, , , far, near] = LANDS[skill];
  let out = '';
  for (let i = 0, x = 40 * s; x < w + 120; i++, x += 150 * s) out += at(x, y, s * 1.1, far[i % far.length]);
  for (let i = 0, x = 90 * s; x < w + 30; i++, x += 118 * s) out += at(x, y + 4 * s, s * .9, near[i % near.length]);
  return out;
}
const sky = (skill, grade) => skill === 'dec' ? ['#1b2352', '#2b2560', '#3a2458', '#122a52', '#0f1638'][grade - 1] : SKIES[grade];
const stars = (w, h) => Array.from({length: 26}, (_, i) => cir((i * 83 + 31) % w, (i * 47 + 13) % h, 1.500 + i % 3 * .7, '#fff')).join('');
const puff = pth('M-34 0a14 14 0 0 1 8-26a20 20 0 0 1 38-6a16 16 0 0 1 18 32z', '#fff', 'opacity=".9"');
const IDS = Object.keys(LANDS), HERO = FIRST.concat(LATER), TINT = Object.keys(COLORS);
const heroOf = (skill, grade) => [HERO[(IDS.indexOf(skill) * 3 + grade * 7) % HERO.length], TINT[(IDS.indexOf(skill) + grade * 2) % 6]];
// A 480 x 360 picture. Pass a racer to use it in place of the picture's own hero.
function scene(skill, grade, racer, color, W = 480) {
  const [hr, hc] = heroOf(skill, grade), L = LANDS[skill], night = grade === 5 || skill === 'dec';
  return `<rect width="${W}" height="360" fill="${sky(skill, grade)}"/>${night ? stars(W, 200) : ''}` +
    (night ? cir(408, 60, 30, '#fff3c4') + cir(420, 52, 26, sky(skill, grade)) : cir(grade % 2 ? 404 : 82, 62, 34, '#fff') + cir(grade % 2 ? 404 : 82, 62, 28, '#ffd23c')) +
    (skill === 'dec' ? '' : at(grade % 2 ? 90 : 390, 74, 1.2, puff) + at(250, 48, .8, puff)) +
    land(skill, W, 200, 1.35) + `<rect y="200" width="${W}" height="160" fill="${L[1]}"/><g transform="scale(${W / 480} 1)"><path d="M0 262Q240 240 480 262V326Q240 306 0 326z" fill="${L[2]}"/><path d="M20 292H100M150 285H230M280 285H350M400 291H470" stroke="#fff" stroke-width="5" opacity=".6"/></g>` +
    `<ellipse cx="${W / 2}" cy="306" rx="130" ry="12" opacity=".22"/>` + at(W / 2 - 145, 110, 2.85, RACERS[racer || hr][1](COLORS[color || hc])) +
    at(38, 352, 1.3, L[5]) + at(W - 34, 350, 1.5, L[5]) + at(120, 350, .8, L[5]) + at(W - 142, 354, .9, L[5]);
}
const trackSvg = (skill, grade) => `<svg class="land" viewBox="0 0 1400 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1400" height="60" fill="${sky(skill, grade)}"/>${grade === 5 || skill === 'dec' ? stars(1400, 50) : ''}${land(skill, 1400, 60, .55)}</svg>`;
