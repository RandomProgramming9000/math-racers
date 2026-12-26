/* Jigsaw puzzles: 4 across and 3 down, cut from a 480 x 360 picture */
const PW = 120, COLS = 4, ROWS = 3;
// Which way each inside edge bulges
const bump = (kind, r, c) => ((r * 7 + c * 5 + (kind === 'v' ? 1 : 0)) % 3) % 2 ? 1 : -1;
function edge(x, y, ux, uy, s) {
  const nx = uy, ny = -ux, at = (t, h) => `${x + PW * (ux * t + nx * h * s)} ${y + PW * (uy * t + ny * h * s)}`;
  return s ? `L${at(.38, 0)}C${at(.45, .02)} ${at(.3, .2)} ${at(.5, .2)}C${at(.7, .2)} ${at(.55, .02)} ${at(.62, 0)}L${at(1, 0)}` : `L${at(1, 0)}`;
}
function cut(i) {
  const c = i % COLS, r = Math.floor(i / COLS), x = c * PW, y = r * PW;
  return `M${x} ${y}` + edge(x, y, 1, 0, r ? -bump('h', r - 1, c) : 0) + edge(x + PW, y, 0, 1, c < COLS - 1 ? bump('v', r, c) : 0) +
    edge(x + PW, y + PW, -1, 0, r < ROWS - 1 ? bump('h', r, c) : 0) + edge(x, y + PW, 0, -1, c ? -bump('v', r, c - 1) : 0) + 'z';
}
const CUTS = Array.from({length: PIECES}, (_, i) => cut(i));
const split = id => [id.slice(0, -1), +id.slice(-1)];
const starShape = (x, y, r) => `<path d="M${Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}z" fill="#ffc929" stroke="#1c2233" stroke-width="4" stroke-linejoin="round"/>`;

function thumb(id) {
  const [s, g] = split(id), z = puzzle(id), done = z.placed.length === PIECES;
  return `<svg viewBox="-3 -3 486 366" aria-hidden="true"><defs><clipPath id="t-${id}">${z.placed.map(i => `<path d="${CUTS[i]}"/>`).join('')}</clipPath></defs><rect width="480" height="360" fill="#e6effe"/>` +
    (z.placed.length ? `<g ${done ? '' : `clip-path="url(#t-${id})"`}>${scene(s, g)}</g>` : '') +
    (done ? '' : `<path d="${CUTS.join('')}" fill="none" stroke="#1d56c9" stroke-width="3" opacity=".45"/>${z.placed.includes(STAR) ? '' : starShape(180, 180, 26)}`) + '</svg>';
}
function status(id) {
  const z = puzzle(id), loose = z.own.length - z.placed.length;
  return z.placed.length === PIECES ? 'Finished!' : loose ? `${loose} piece${loose > 1 ? 's' : ''} to place` : `${z.own.length} of ${PIECES} pieces`;
}
let shown = null;
VIEWS.puzzles = () => {
  shown = null; $('gallery').hidden = false; $('board').hidden = true;
  const ids = [...new Set(ALL.filter(s => cfg[s].grade).map(idOf).concat(Object.keys(cfg.puzzles).filter(id => cfg.puzzles[id].own.length && LANDS[id.slice(0, -1)])))];
  const rank = id => { const z = puzzle(id); return z.placed.length === PIECES ? 2 : z.own.length > z.placed.length ? 0 : 1; };
  ids.sort((a, b) => rank(a) - rank(b));
  const n = finished(), next = LATER[n];
  $('pNote').textContent = (n ? `You have finished ${n} puzzle${n > 1 ? 's' : ''}. ` : 'Win pieces by racing. ') + (next ? `Finish ${n ? 'another' : 'a'} puzzle to unlock the ${RACERS[next][0].toLowerCase()}!` : 'You have unlocked every racer!');
  $('cards').innerHTML = ids.map(id => { const [s, g] = split(id); return `<button data-puzzle="${id}" class="${rank(id) ? '' : 'hot'}">${thumb(id)}<b>${LANDS[s][0]}</b><small>${SKILLS[s][0]}, grade ${g}</small><em>${status(id)}</em></button>`; }).join('');
};
function openPuzzle(id) {
  if (S.view !== 'puzzles') go('puzzles');
  shown = id; $('gallery').hidden = true; $('board').hidden = false;
  drawBoard(); scrollTo(0, 0);
}
let spots = {}, held = null, picked = null, wide = true;
function drawBoard(note) {
  const id = shown, [s, g] = split(id), z = puzzle(id), done = z.placed.length === PIECES, loose = z.own.filter(i => !z.placed.includes(i));
  wide = $('table').clientWidth > 620; picked = null;
  $('bTitle').textContent = LANDS[s][0];
  $('bNote').textContent = note || (done ? 'You finished this puzzle!' : loose.length ? 'Drag each piece to its place.' : z.own.includes(STAR) ? 'Race again to win more pieces.' :
    z.own.length < PIECES - 1 ? 'Race again to win more pieces.' : 'Only the star piece is left!');
  const k = Math.min(8, cleanCount(id));
  $('bStar').textContent = z.own.includes(STAR) ? '' : `Star piece: get 8 of your last 10 level 3 problems right first try. You have ${k} so far.`;
  const per = wide ? 2 : 4, tray = wide ? [506, 0] : [0, 380];
  spots = {};
  loose.forEach((i, n) => {
    const c = i % COLS, r = Math.floor(i / COLS), row = Math.floor(n / per), step = wide ? Math.min(132, 216 / Math.max(1, Math.ceil(loose.length / per) - 1)) : 100;
    spots[i] = [tray[0] + 14 + (n % per) * (wide ? 142 : 116) - c * PW, tray[1] + 14 + row * step - r * PW];
  });
  const rows = Math.ceil(loose.length / 4);
  $('table').innerHTML = `<svg id="jig" viewBox="${wide ? '-6 -6 812 372' : `-6 -6 492 ${loose.length ? 420 + rows * 110 : 372}`}"><defs><clipPath id="frame"><path d="M0 0h480v360H0z"/></clipPath><g id="pic" clip-path="url(#frame)">${scene(s, g)}</g>${CUTS.map((d, i) => `<clipPath id="c${i}"><path d="${d}"/></clipPath>`).join('')}</defs>` +
    `<rect x="-6" y="-6" width="492" height="372" rx="8" fill="#1c2233"/><rect width="480" height="360" fill="#fff"/><use href="#pic" opacity="${done ? 1 : .16}"/>` +
    (done ? '' : `<path d="${CUTS.join('')}" fill="none" stroke="#1c2233" stroke-width="1.500" opacity=".35"/>`) +
    (z.own.includes(STAR) ? '' : starShape(180, 180, 26)) +
    (done ? '' : z.placed.map(i => `<g><use href="#pic" clip-path="url(#c${i})"/><path d="${CUTS[i]}" fill="none" stroke="#1c2233" stroke-width="1.500" opacity=".5"/></g>`).join('')) +
    loose.map(i => `<g class="piece" data-i="${i}" tabindex="0" role="button" aria-label="Puzzle piece. Press Enter to put it in place." transform="translate(${spots[i]})"><path d="${CUTS[i]}" fill="#0003" transform="translate(3 5)"/><use href="#pic" clip-path="url(#c${i})"/><path d="${CUTS[i]}" fill="none" stroke="#fff" stroke-width="4"/></g>`).join('') +
    (wide && !loose.length ? `<g transform="translate(520 60) scale(2.600)">${done ? RACERS[LATER[Math.max(0, finished() - 1)] || 'dragon'][1](COLORS[cfg.color]) : RACERS[cfg.racer][1](COLORS[cfg.color])}</g>` : '') + '</svg>';
  $('bRace').textContent = cfg[s].grade === g ? `Race: ${SKILLS[s][0]}` : 'Choose a race';
}
function settle(i) {
  const z = puzzle(shown), before = unlocked().length;
  z.placed.push(i); save();
  if (z.placed.length === PIECES) {
    const list = unlocked();
    drawBoard(list.length > before ? `You finished it! New racer unlocked: ${RACERS[list[list.length - 1]][0]}!` : 'You finished it! Amazing work!');
  } else drawBoard('It fits!');
}
const jigAt = e => { const m = $('jig').getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
$('table').addEventListener('pointerdown', e => {
  const el = e.target.closest('.piece'); if (!el || held) return;
  e.preventDefault(); const p = jigAt(e), i = +el.dataset.i;
  held = {el, i, pid: e.pointerId, from: p, pos: spots[i].slice(), start: spots[i].slice()};
  el.parentNode.append(el); try { el.setPointerCapture(e.pointerId); } catch {}
});
$('table').addEventListener('pointermove', e => {
  if (!held || e.pointerId !== held.pid) return;
  const p = jigAt(e); held.pos = [held.start[0] + p[0] - held.from[0], held.start[1] + p[1] - held.from[1]];
  held.el.setAttribute('transform', `translate(${held.pos})`);
});
const drop = e => {
  if (!held || e.pointerId !== held.pid) return;
  const h = held; held = null;
  if (e.type === 'pointerup' && Math.hypot(...h.pos) < 44) return settle(h.i);
  // keep it where it was dropped, but always reachable
  const c = h.i % COLS, r = Math.floor(h.i / COLS), box = $('jig').viewBox.baseVal;
  h.pos = [Math.max(-20, Math.min(box.width - 110, h.pos[0] + c * PW)) - c * PW, Math.max(-20, Math.min(box.height - 110, h.pos[1] + r * PW)) - r * PW];
  spots[h.i] = h.pos; h.el.setAttribute('transform', `translate(${h.pos})`);
  if (Math.hypot(h.pos[0] - h.start[0], h.pos[1] - h.start[1]) > 60) $('bNote').textContent = 'Not there yet. Match the colors and shapes.';
};
$('table').addEventListener('pointerup', drop); $('table').addEventListener('pointercancel', drop);
$('table').addEventListener('keydown', e => { const el = e.target.closest('.piece'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); settle(+el.dataset.i); const n = document.querySelector('.piece'); if (n) n.focus(); } });
tap('cards', '[data-puzzle]', b => openPuzzle(b.dataset.puzzle));
$('bBack').onclick = () => VIEWS.puzzles();
$('bRace').onclick = () => { const [s, g] = split(shown); if (cfg[s].grade === g) { cfg.skill = s; save(); begin(true); } else go('home'); };
const tableSize = new ResizeObserver(() => { const w = $('table').clientWidth > 620; if (shown && !held && w !== wide && $('table').clientWidth) drawBoard(); }); tableSize.observe($('table'));
