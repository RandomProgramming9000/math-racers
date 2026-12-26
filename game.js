const $ = id => document.getElementById(id);
const ALL = Object.keys(SKILLS);

/* ---------- Saved data ---------- */
const KEY = 'math-racers-1', PIECES = 12, STAR = 5; // the star piece is earned by mastering level 3
const fresh = () => ({auto: {}, skill: 'add', racer: 'car', color: 'red', puzzles: {}, stats: {}, topics: {}, days: {}, missed: [], total: 0, clean: 0, wins: 0, races: 0, epoch: 0, at: 0});
let cfg = fresh();
// Fills in anything an older save does not have. grade 0 means the exercise is hidden.
function tidy(c) {
  c = {...fresh(), ...c};
  const g = c.add ? c.add.grade : 2;
  for (const s of ALL) if (!c[s] || typeof c[s] !== 'object') c[s] = {grade: g >= SKILLS[s][2] ? g : 0, level: 0};
  if (!ALL.some(s => c[s].grade)) c.add.grade = 1;
  if (!c[c.skill] || !c[c.skill].grade) c.skill = ALL.find(s => c[s].grade);
  if (!RACERS[c.racer]) c.racer = 'car';
  if (!COLORS[c.color]) c.color = 'red';
  return c;
}
let stored = null;
try { stored = JSON.parse(localStorage.getItem(KEY)); } catch {}
cfg = tidy(stored || {});
let cloud = null, cloudReady = false, cloudTimer = 0, writing = false;
function save() {
  cfg.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {}
  clearTimeout(cloudTimer); if (cloudReady) cloudTimer = setTimeout(push, 1500);
}
async function push() {
  if (writing) { cloudTimer = setTimeout(push, 1500); return; }
  writing = true;
  try { await cloud.set({json: JSON.stringify(cfg)}); } catch {}
  writing = false;
}
// The copy with more solved problems wins, so a new device never replaces real progress
const ahead = (a, b) => (a.epoch - b.epoch) || (a.total - b.total) || (a.at - b.at);
async function connect() {
  try {
    const db = window.claude && window.claude.use && await window.claude.use('db');
    if (!db) return;
    cloud = db.doc('progress/main');
    cloud.onSnapshot(snap => {
      if (snap.metadata && snap.metadata.fromCache) return;
      let far = null;
      try { far = snap.exists ? tidy(JSON.parse(snap.data().json)) : null; } catch {}
      cloudReady = true;
      if (far && ahead(far, cfg) > 0) {
        cfg = far;
        try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {}
        if (S.view !== 'play') go(S.view);
      } else if (!far || ahead(cfg, far) > 0) save();
    }, () => { cloudReady = false; });
  } catch {}
}

// level 0 means "adjust for me": it climbs or drops within the chosen grade
const idOf = s => s + cfg[s].grade;
const level = s => cfg[s].level || cfg.auto[idOf(s)] || 1;
const puzzle = id => cfg.puzzles[id] || (cfg.puzzles[id] = {own: [], placed: []});
const finished = () => Object.values(cfg.puzzles).filter(p => p.placed.length === PIECES).length;
const unlocked = () => FIRST.concat(LATER.slice(0, finished()));
const cleanCount = id => ((cfg.stats[id] || {}).r3 || '').split('1').length - 1;
const mastered = id => cleanCount(id) >= 8;
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function award(id, n) {
  const p = puzzle(id), got = [];
  while (n-- > 0) {
    const left = Array.from({length: PIECES}, (_, i) => i).filter(i => i !== STAR && !p.own.includes(i));
    if (!left.length) break;
    const i = pick(left); p.own.push(i); got.push(i);
  }
  return got;
}
function record(p, clean, note) {
  const id = S.id, st = cfg.stats[id] || (cfg.stats[id] = {n: 0, ok: 0, r: '', r3: ''}), bit = clean ? '1' : '0', t = topic(p), d = today();
  st.n++; if (clean) st.ok++;
  st.r = (st.r + bit).slice(-20);
  if (S.lv === 3) st.r3 = (st.r3 + bit).slice(-10);
  cfg.topics[t] = ((cfg.topics[t] || '') + bit).slice(-10);
  const day = cfg.days[d] || (cfg.days[d] = [0, 0]); day[0]++; if (clean) day[1]++;
  Object.keys(cfg.days).sort().slice(0, -60).forEach(k => delete cfg.days[k]);
  cfg.total++; if (clean) cfg.clean++;
  if (note) cfg.missed = [{t: text(p), a: answerText(p), s: S.skill, d}].concat(cfg.missed).slice(0, 12);
  const z = puzzle(id);
  let star = '';
  if (mastered(id) && !z.own.includes(STAR)) { z.own.push(STAR); star = ' You earned the star puzzle piece!'; S.star = true; }
  return star;
}

/* ---------- Moving between screens ---------- */
let S = {view: 'home', p: null, typed: [''], at: 0, tips: 0, misses: 0, done: false, streak: 0, slump: 0, acts: [], race: null, skill: 'add', id: 'add2', lv: 1, star: false};
const VIEWS = {};
function go(v) {
  S.view = v; document.body.dataset.view = v;
  document.querySelectorAll('[data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === v));
  if (VIEWS[v]) VIEWS[v]();
  scrollTo(0, 0);
}
VIEWS.home = () => {
  const s = cfg.skill, id = idOf(s), open = unlocked();
  if (!open.includes(cfg.racer)) cfg.racer = 'car';
  $('picks').innerHTML = ALL.filter(k => cfg[k].grade).map(k => { const n = puzzle(idOf(k)).own.length; return `<button data-skill="${k}" aria-pressed="${k === s}"><b>${SKILLS[k][0]}</b><i>${SKILLS[k][1]}</i><small>${n} of ${PIECES} puzzle pieces</small></button>`; }).join('');
  $('stage').innerHTML = `<svg viewBox="0 0 860 360" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${RACERS[cfg.racer][0]} at ${LANDS[s][0]}">${scene(s, cfg[s].grade, cfg.racer, cfg.color, 860)}</svg><p>${LANDS[s][0]}</p>`;
  $('racers').innerHTML = Object.keys(RACERS).map(r => open.includes(r) ? `<button data-racer="${r}" aria-pressed="${r === cfg.racer}" aria-label="${RACERS[r][0]}">${racerSvg(r, cfg.color)}</button>` : `<button disabled aria-label="Locked racer. Finish a puzzle to unlock it." title="Finish a puzzle to unlock this racer">${racerSvg(r, cfg.color, 'locked')}</button>`).join('');
  $('colors').innerHTML = Object.keys(COLORS).map(c => `<button data-color="${c}" style="--c:${COLORS[c]}" aria-pressed="${c === cfg.color}" aria-label="${c}"><i></i></button>`).join('');
};

/* ---------- Race ---------- */
const FINISH = 100;
function begin(race) {
  const s = cfg.skill;
  Object.assign(S, {skill: s, id: idOf(s), streak: 0, slump: 0, star: false, count: 0, race: null, p: null});
  if (race) {
    const others = unlocked().filter(r => r !== cfg.racer).sort(() => Math.random() - .5), tints = Object.keys(COLORS).filter(c => c !== cfg.color).sort(() => Math.random() - .5);
    S.race = {me: 0, r: cfg.racer, c: cfg.color, grade: cfg[s].grade, rivals: [{r: others[0], c: tints[0], x: 0, v: [8, 14]}, {r: others[1], c: tints[1], x: 0, v: [6, 12]}], ahead: 0, over: false, paid: false};
  }
  S.view = 'play'; document.body.dataset.view = 'play'; document.body.classList.toggle('racing', !!race);
  drawTrack(); newProblem(race ? 'Ready, set, go! Each right answer moves you forward.' : ''); scrollTo(0, 0);
}
function drawTrack() {
  const q = S.race; if (!q) { $('track').innerHTML = ''; return; }
  const L = LANDS[S.skill];
  $('track').innerHTML = trackSvg(S.skill, q.grade) + `<div class="road" style="background:${L[2]}">${[...q.rivals.map((v, i) => `<div class="lane"><span id="rv${i}">${racerSvg(v.r, v.c)}</span></div>`)].join('')}<div class="lane me"><span id="me">${racerSvg(q.r, q.c)}<em>You</em></span></div></div>`;
  moveTrack();
}
function moveTrack() {
  const q = S.race, put = (el, x) => el.style.setProperty('--x', Math.min(1, x / FINISH));
  q.rivals.forEach((v, i) => put($('rv' + i), v.x)); put($('me'), q.me);
}
// Everyone moves when a problem is finished, never on a clock
function lap(step) {
  const q = S.race; if (!q || q.over) return;
  q.me += step;
  q.rivals.forEach(v => { v.x += R(...v.v); });
  if (q.me >= FINISH) { q.over = true; q.place = 1 + q.ahead; }
  else q.ahead = q.rivals.filter(v => v.x >= FINISH).length;
  moveTrack();
}
function results() {
  const q = S.race;
  if (!q.paid) {
    q.paid = true; q.got = award(S.id, q.place === 1 ? 2 : 1); cfg.races++; if (q.place === 1) cfg.wins++;
    save();
  }
  const z = puzzle(S.id), n = q.got.length + (S.star ? 1 : 0), full = z.own.length === PIECES;
  $('rTitle').textContent = q.place === 1 ? 'You won the race!' : `You finished in ${q.place === 2 ? '2nd' : '3rd'} place!`;
  $('rArt').innerHTML = racerSvg(q.r, q.c);
  $('rText').textContent = n ? `You earned ${n} puzzle piece${n > 1 ? 's' : ''} for ${LANDS[S.skill][0]}${S.star ? ', and one is the star piece' : ''}.`
    : full ? 'This puzzle already has every piece. Try another exercise to start a new one!' : 'You have every race piece for this puzzle. Get 8 of 10 level 3 problems right first try to earn the star piece.';
  $('rPlace').hidden = z.own.length === z.placed.length;
  $('result').showModal();
}

/* ---------- Problems on screen ---------- */
function say(msg, sad) { $('say').textContent = msg; $('coach').classList.toggle('sad', !!sad); }
function newProblem(msg) {
  const s = S.skill, old = S.p && text(S.p);
  S.lv = level(s);
  let p, n = 0;
  do p = gen(s, cfg[s].grade, S.lv); while (text(p) === old && ++n < 20);
  Object.assign(S, {p, typed: p.ans.map(() => ''), at: 0, tips: 0, misses: 0, done: false, acts: []});
  $('tip').hidden = true;
  say(msg || ask(p));
  render(); redraw();
}
function render(bad = []) {
  const p = S.p, over = S.race && S.race.over;
  $('level').textContent = `${SKILLS[S.skill][0]}, grade ${cfg[S.skill].grade || 1}, level ${S.lv}`;
  $('problem').innerHTML = show(p, S.typed);
  const long = S.typed.some(t => t.length > 6);
  $('answers').className = (p.box || '') + (long ? ' long' : '');
  $('answers').innerHTML = S.typed.map((t, i) => `<button data-at="${i}" class="${bad.includes(i) ? 'bad' : i === S.at && !S.done ? 'on' : ''}" aria-label="${p.box === 'frac' ? ['Top number', 'Bottom number'][i] : p.box === 'rem' ? ['Answer', 'Remainder'][i] : 'Answer' + (S.typed.length > 1 ? ' ' + (i + 1) : '')}: ${esc(t) || 'empty'}">${esc(t) || (S.typed.length > 1 ? '?' : '&nbsp;')}</button>`).join(p.box === 'rem' ? '<b>R</b>' : '');
  $('keys').className = p.box === 'cmp' ? 'keys cmp' : 'keys';
  $('keys').innerHTML = p.box === 'cmp' ? [['<', 'is less than'], ['=', 'is equal to'], ['>', 'is greater than']].map(([k, w]) => `<button data-key="${esc(k)}">${esc(k)}<small>${w}</small></button>`).join('')
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, p.dp ? '.' : '', 0, 'del'].map(k => k === '' ? '<span></span>' : `<button data-key="${k}" ${k === 'del' ? 'class="del" aria-label="Delete last digit"' : ''}>${k === 'del' ? 'Delete' : k}</button>`).join('');
  $('check').textContent = over ? 'See your prize' : S.done ? 'Next problem' : 'Check';
  $('check').classList.toggle('next', S.done);
  $('help').disabled = S.done;
  $('help').textContent = S.tips && S.tips < 3 ? 'Another tip' : 'Tip';
}
function press(k) {
  if (S.done) return;
  if (S.p.box === 'cmp') { if ('<=>'.includes(k)) { S.typed[0] = k; render(); } return; }
  if ('<=>'.includes(k)) return;
  let t = S.typed[S.at];
  if (k === 'del') t = t.slice(0, -1);
  else if (k === '.') { if (!S.p.dp || t.includes('.')) return; t = (t || '0') + '.'; }
  else if (t.length < 9) t = (t === '0' ? '' : t) + k;
  S.typed[S.at] = t; render();
}
function check() {
  if (S.race && S.race.over) return results();
  if (S.done) return newProblem();
  const p = S.p, empty = S.typed.findIndex(t => t === '');
  if (empty >= 0) { S.at = empty; render(); return say(p.box === 'cmp' ? 'Tap the sign that fits.' : S.typed.length > 1 ? 'Fill in every blank first.' : 'Tap the numbers to put in your answer.'); }
  const bad = wrong(p, S.typed);
  if (!bad.length) return right();
  S.misses++; S.at = bad[0];
  if (S.misses >= (p.box === 'cmp' ? 2 : 3)) return reveal();
  render(bad);
  say(`Not quite. ${miss(p, S.typed, bad)} Try again${S.misses > 1 ? ', this tip can help.' : '.'}`, true);
  if (S.misses > 1 || p.box === 'cmp') showTip();
}
function adjust(clean) {
  const s = S.skill; if (cfg[s].level) return '';
  S.streak = clean ? S.streak + 1 : 0;
  S.slump = S.misses >= 2 ? S.slump + 1 : 0;
  const now = level(s);
  if (S.streak >= 4 && now < 3) { cfg.auto[idOf(s)] = now + 1; S.streak = 0; return ' You are ready for harder ones!'; }
  if (S.slump >= 2 && now > 1) { cfg.auto[idOf(s)] = now - 1; S.slump = 0; }
  return '';
}
function right() {
  const clean = !S.misses && !S.tips, star = record(S.p, clean, S.misses > 1), up = star || adjust(clean);
  if (star) adjust(clean);
  S.done = true; $('tip').hidden = true;
  lap(clean ? 13 : 10); save(); render();
  const done = S.race && S.race.over;
  say(done ? 'You crossed the finish line!' + star : clean ? pick(['Yes! You got it.', 'Correct! Great thinking.', 'That is right!']) + (up || (S.race ? ' Turbo boost!' : '')) : pick(['Yes! You kept trying and got it.', 'Correct! Good job sticking with it.']) + up);
  const c = $('coach').firstElementChild; c.classList.remove('hop'); c.getBoundingClientRect(); c.classList.add('hop');
}
function reveal() {
  record(S.p, false, true); adjust(false); S.done = true; S.typed = solution(S.p); lap(4); save(); render();
  say(S.race && S.race.over ? 'You crossed the finish line! Here is how that one works.' : 'That was a tricky one. Here is how it works.', true);
  tipBox('How to solve it', `<ol>${work(S.p).map(x => `<li>${x}</li>`).join('')}</ol>`);
}
function tipBox(title, html) { $('tip').innerHTML = `<div class="top"><h2>${title}</h2><button data-close>Close</button></div>${html}`; $('tip').hidden = false; $('tip').scrollTop = 0; }
function showTip() {
  if (S.done) return;
  const n = S.tips % 3; S.tips++;
  if (n === 0) tipBox('Think about this', `<p>${nudge(S.p)}</p>`);
  else if (n === 1) tipBox('See it', picture(S.p));
  else {
    let q, i = 0; do q = gen(S.skill, cfg[S.skill].grade, S.lv); while (++i < 40 && (text(q) === text(S.p) || q.kind !== S.p.kind || String(q.ans) === String(S.p.ans)));
    tipBox('One like yours', `<p><strong>${q.kind === 'rule' ? `Multiply by ${q.k}, then add ${q.c}: ` : ''}${html(q)}</strong></p><ol>${work(q).map(x => `<li>${x}</li>`).join('')}</ol>`);
  }
  $('help').textContent = S.tips < 3 ? 'Another tip' : 'Tip';
  if (innerWidth <= 860) $('tip').scrollIntoView({block: 'nearest'});
}

/* ---------- Scratch pad ---------- */
const pad = $('pad'), ctx = pad.getContext('2d');
let ink = '#1d56c9', live = null, liveId = null, liveType = '', penAt = -1e9;
function seg(st, from) {
  ctx.globalCompositeOperation = st.c === 'erase' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = st.c === 'erase' ? '#000' : st.c; ctx.lineWidth = st.c === 'erase' ? 40 : 5; ctx.lineCap = ctx.lineJoin = 'round';
  const q = st.pts; ctx.beginPath(); ctx.moveTo(...q[Math.max(0, from - 1)]);
  for (let i = from; i < q.length; i++) ctx.lineTo(...q[i]);
  if (q.length === 1) ctx.lineTo(q[0][0] + .1, q[0][1]);
  ctx.stroke();
}
function redraw() {
  const r = pad.getBoundingClientRect(), d = devicePixelRatio || 1;
  if (!r.width) return;
  pad.width = r.width * d; pad.height = r.height * d; ctx.scale(d, d);
  const from = S.acts.map(a => a.c).lastIndexOf('clear') + 1;
  S.acts.slice(from).forEach(a => seg(a, 0));
}
const spot = e => { const r = pad.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10]; };
pad.addEventListener('pointerdown', e => {
  if (e.button > 0 && e.button !== 5) return;
  if (e.pointerType === 'pen') { penAt = e.timeStamp; if (live && liveType === 'touch') { live = null; redraw(); } } // the stylus wins over a resting palm
  else if (e.pointerType === 'touch' && e.timeStamp - penAt < 1500) return;
  if (live) return;
  e.preventDefault();
  live = {c: e.button === 5 ? 'erase' : ink, pts: [spot(e)]}; liveId = e.pointerId; liveType = e.pointerType;
  try { pad.setPointerCapture(e.pointerId); } catch {}
  seg(live, 0);
});
pad.addEventListener('pointermove', e => {
  if (e.pointerType === 'pen') penAt = e.timeStamp;
  if (!live || e.pointerId !== liveId) return;
  const n = live.pts.length, more = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  (more.length ? more : [e]).forEach(m => live.pts.push(spot(m)));
  seg(live, n);
});
const lift = e => { if (live && e.pointerId === liveId) { S.acts.push(live); live = null; } };
pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);
const sizer = new ResizeObserver(redraw); sizer.observe(pad);
function setInk(c) { ink = c; document.querySelectorAll('[data-ink]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ink === c)); }

/* ---------- Buttons and keyboard ---------- */
const tap = (id, sel, fn) => $(id).addEventListener('click', e => { const b = e.target.closest(sel); if (b && !b.disabled) fn(b); });
const refocus = sel => { const b = document.querySelector(sel); if (b) b.focus({preventScroll: true}); };
tap('nav', '[data-go]', b => go(b.dataset.go));
tap('picks', '[data-skill]', b => { cfg.skill = b.dataset.skill; save(); VIEWS.home(); refocus(`[data-skill="${cfg.skill}"]`); });
tap('racers', '[data-racer]', b => { cfg.racer = b.dataset.racer; save(); VIEWS.home(); refocus(`[data-racer="${cfg.racer}"]`); });
tap('colors', '[data-color]', b => { cfg.color = b.dataset.color; save(); VIEWS.home(); refocus(`[data-color="${cfg.color}"]`); });
$('race').onclick = () => begin(true);
$('practice').onclick = () => begin(false);
tap('keys', '[data-key]', b => press(b.dataset.key));
tap('answers', '[data-at]', b => { if (!S.done) { S.at = +b.dataset.at; render(); } });
$('check').onclick = check;
$('help').onclick = showTip;
$('fresh').onclick = () => newProblem();
tap('tip', '[data-close]', () => { $('tip').hidden = true; });
$('undo').onclick = () => { S.acts.pop(); redraw(); };
$('clear').onclick = () => { if (S.acts.length && S.acts[S.acts.length - 1].c !== 'clear') S.acts.push({c: 'clear'}); redraw(); };
tap('tools', '[data-ink]', b => setInk(b.dataset.ink));
$('leave').onclick = () => { if (S.race && S.race.over) results(); else if (S.race && S.race.me) $('quit').showModal(); else go('home'); };
$('stay').onclick = () => $('quit').close();
$('exit').onclick = () => { $('quit').close(); go('home'); };
$('again').onclick = () => { $('result').close(); begin(true); };
$('rHome').onclick = () => { $('result').close(); go('home'); };
$('rPlace').onclick = () => { $('result').close(); openPuzzle(S.id); };
$('result').addEventListener('cancel', e => { e.preventDefault(); $('rHome').click(); });
addEventListener('keydown', e => {
  if (S.view !== 'play' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9.<=>]$/.test(e.key)) press(e.key);
  else if (e.key === '/' && S.typed.length > 1 && !S.done) { e.preventDefault(); S.at = 1; render(); }
  else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
  else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button') && !e.target.closest('.keys, #answers'))) { e.preventDefault(); check(); }
});

function start(d) {
  setInk(ink);
  if (d && d.view === 'play' && d.p) {
    S = {...S, ...d}; document.body.dataset.view = 'play'; document.body.classList.toggle('racing', !!S.race);
    drawTrack(); render(); redraw(); say('Welcome back! Keep going.');
  } else go(d && VIEWS[d.view] ? d.view : 'home');
  connect();
}
