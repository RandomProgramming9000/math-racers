const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const R = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = a => a[R(0, a.length - 1)];
// Name, short sign and lowest grade for each exercise
const SKILLS = {add: ['Add', '+', 1], sub: ['Subtract', '−', 1], seq: ['Sequences', '…', 1]};
// Other files add exercises: GEN holds their generators, KINDS how each type is shown, explained and checked
const GEN = {}, KINDS = {};
const via = (p, what, plain) => KINDS[p.kind] && KINDS[p.kind][what] ? KINDS[p.kind][what](p) : plain(p);

/* ---------- Problems ----------
   Numbers are whole numbers scaled by 10^dp, so 3.75 is stored as 375 with dp 2. */
const fmt = (n, dp = 0) => (n / 10 ** dp).toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp});

// ADD[grade][level] returns [a, b, dp, decimals shown in a, decimals shown in b]
const total = (lo, max) => { const a = R(lo, max - lo); return [a, R(lo, max - a)]; };
const ADD = {
  1: [() => total(1, 10), () => { const a = R(2, 10); return [a, R(Math.max(1, 11 - a), 10)]; },
      () => { const a = R(11, 89); return Math.random() < .5 ? [a, R(2, 9)] : [a, 10 * R(1, Math.floor((99 - a) / 10))]; }],
  2: [() => { const a = R(3, 10); return [a, R(Math.max(2, 11 - a), 10)]; }, () => total(11, 100), () => total(101, 1000)],
  3: [() => [R(101, 900), R(11, 99)], () => total(120, 1000), () => { const o = R(2, 9), t = R(2, 9); return [100 * R(1, 4) + 10 * t + o, 100 * R(1, 4) + 10 * R(10 - t, 9) + R(10 - o, 9)]; }],
  4: [() => [R(1000, 9999), R(1000, 9999)], () => [R(10000, 99999), R(1000, 99999)], () => [R(100000, 999999), R(10000, 999999)]],
  5: [() => [R(11, 199), R(11, 199), 1], () => [R(101, 4999), R(101, 4999), 2], () => [10 * R(11, 999), R(101, 9999), 2, 1, 2]]
};
const under = (lo, hi, min) => { const a = R(lo, hi); return [a, R(min, a - 1)]; };
const SUB = {
  1: [() => under(3, 10, 1), () => { const a = R(11, 20); return [a, R(2, 10)]; },
      () => { if (Math.random() < .5) { const a = R(3, 9); return [a * 10, 10 * R(1, a - 1)]; } const o = R(2, 9); return [10 * R(2, 9) + o, R(1, o)]; }],
  2: [() => { const a = R(11, 20); return [a, R(3, 10)]; }, () => under(30, 100, 11), () => under(250, 1000, 101)],
  3: [() => [R(150, 999), R(11, 99)], () => under(300, 1000, 120), () => [100 * R(4, 9) + R(0, 9), 100 * R(1, 3) + R(11, 99)]],
  4: [() => under(3000, 9999, 1000), () => under(20000, 99999, 1000), () => under(200000, 999999, 10000)],
  5: [() => under(40, 299, 11).concat(1), () => under(500, 9999, 101).concat(2), () => [10 * R(200, 999), R(101, 1999), 2, 1, 2]]
};
// SEQ rules: add a step, multiply, multiply then add, or a step that grows
const run = (first, n, f) => { const t = [first]; while (t.length < n) t.push(f(t[t.length - 1], t.length)); return t; };
const steps = (first, step, blanks = 1, dp = 0, down = false) => {
  let terms = run(first, 5, x => x + step);
  if (down) { terms.reverse(); step = -step; }
  const gaps = blanks === 2 ? pick([[1, 3], [1, 4], [2, 4], [3, 4], [2, 3]]) : [R(1, 4)];
  return {terms, gaps, dp, kind: 'step', step};
};
const times = (first, k) => ({terms: run(first, 5, x => x * k), gaps: [R(3, 4)], dp: 0, kind: 'times', k});
const SEQ = {
  1: [() => steps(R(1, 40), 1), () => steps(R(20, 115), 1, 1, 0, Math.random() < .6), () => steps(R(1, 59), 10)],
  2: [() => { const s = pick([2, 5, 10]); return steps(s * R(0, 10), s); },
      () => { const s = pick([2, 2, 5, 10, 100]); return steps(s === 5 ? 5 * R(5, 60) : R(1, 95), s); },
      () => { const s = pick([2, 3, 5, 10, 100]); return steps(s === 5 ? 5 * R(1, 60) : R(3, 90), s, R(1, 2), 0, Math.random() < .6); }],
  3: [() => { const s = pick([3, 4]); return steps(s * R(1, 8), s); },
      () => { const s = R(6, 9); return steps(s * R(1, 6), s, R(1, 2)); },
      () => { const s = pick([6, 7, 8, 9, 25, 50]); return steps(R(5, 200), s, 2, 0, Math.random() < .5); }],
  4: [() => steps(R(10, 300), R(11, 25), R(1, 2), 0, Math.random() < .4), () => times(R(1, 9), pick([2, 2, 3])),
      () => { const s = R(1, 4), g = R(1, 3); return {terms: run(R(1, 20), 6, (x, i) => x + s + g * (i - 1)), gaps: [pick([4, 5])], dp: 0, kind: 'grow', s, g}; }],
  5: [() => { const [s, dp] = pick([[1, 1], [2, 1], [5, 1], [25, 2], [5, 2]]); return steps(s * R(1, 20), s, R(1, 2), dp, Math.random() < .3); },
      () => times(R(2, 9), pick([3, 4, 5, 10])),
      () => { const k = pick([2, 3]), c = R(1, 5); return {terms: run(R(1, 6), 5, x => x * k + c), gaps: [2, 4], dp: 0, kind: 'rule', k, c}; }]
};
function gen(skill, grade, level) {
  if (GEN[skill]) return {skill, ...GEN[skill][grade][level - 1]()};
  if (skill === 'seq') { const p = SEQ[grade][level - 1](); return {skill, ...p, ans: p.gaps.map(i => p.terms[i])}; }
  let [a, b, dp = 0, da = dp, db = dp] = (skill === 'add' ? ADD : SUB)[grade][level - 1]();
  if (skill === 'add' && !dp && Math.random() < .5 && (a > 20) === (b > 20)) [a, b] = [b, a];
  return {skill, a, b, dp, da, db, ans: [skill === 'add' ? a + b : a - b]};
}
const num = (p, k) => fmt(p[k] / 10 ** (p.dp - p['d' + k]), p['d' + k]);
const sign = p => ({add: '+', sub: '−', mul: '×', div: '÷'})[p.skill];
const text = p => via(p, 'text', plainText);
const html = p => via(p, 'html', text);
const plainText = p => p.skill === 'seq' ? p.terms.map((t, i) => p.gaps.includes(i) ? '__' : fmt(t, p.dp)).join(', ') : `${num(p, 'a')} ${sign(p)} ${num(p, 'b')}`;
const small = p => p.dp === 0 && Math.max(p.a, p.b, p.a + (p.skill === 'add' ? p.b : 0)) <= 20;

/* ---------- Tips ---------- */
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
const places = dp => ['hundredths', 'tenths'].slice(2 - dp).concat(PLACES);
const cap = s => s[0].toUpperCase() + s.slice(1);
const digit = (n, i) => Math.floor(n / 10 ** i) % 10;

const nudge = p => via(p, 'nudge', plainNudge), work = p => via(p, 'work', plainWork), picture = p => via(p, 'picture', plainPicture), topic = p => via(p, 'topic', plainTopic);
function plainNudge(p) {
  if (p.skill === 'seq') {
    if (p.kind === 'rule') return `Use the rule on the number just before the blank. First multiply by ${p.k}, then add ${p.c}.`;
    if (p.kind === 'times') return 'The jumps get bigger very fast. What could you multiply each number by to get the next one?';
    if (p.kind === 'grow') return 'Find how much is added each time. Do the jumps themselves follow a pattern?';
    return p.step > 0 ? 'The numbers are growing. How much do they grow each time?' : 'The numbers are shrinking. How much do they shrink each time?';
  }
  const {a, b, dp} = p, low = places(dp)[0], x = digit(a, 0), y = digit(b, 0);
  if (small(p)) return p.skill === 'add' ? `Start with the bigger number, ${Math.max(a, b)}. Then count up ${Math.min(a, b)} more.`
    : b <= 10 ? `Start at ${a} and count back ${b}.` : `Start at ${b} and count up to ${a}. How many steps did you take?`;
  const dots = dp ? 'Line up the decimal points. ' : '';
  if (p.skill === 'add') return `${dots}Begin with the ${low}: ${x} + ${y}. ${x + y > 9 ? 'That makes 10 or more, so carry 1 to the next column.' : 'Then move one column to the left.'}`;
  return `${dots}Begin with the ${low}: ${x} − ${y}. ${x < y ? `${x} is smaller than ${y}, so borrow 10 from the next column.` : 'Then move one column to the left.'}`;
}

function plainWork(p) {
  const out = [];
  if (p.skill === 'seq') {
    const f = t => fmt(t, p.dp), T = p.terms;
    if (p.kind === 'step') {
      const [i, j] = known(p), d = j - i, s = Math.abs(p.step), w = p.step > 0;
      out.push(`From ${f(T[i])} to ${f(T[j])} is ${w ? 'up' : 'down'} ${f(s * d)}${d > 1 ? ` in ${d} jumps, so each jump is ${f(s)}` : ''}.`);
      p.gaps.forEach(g => out.push(`${f(T[g - 1])} ${w ? '+' : '−'} ${f(s)} = ${f(T[g])}`));
    } else if (p.kind === 'times') {
      out.push(`${f(T[0])} × ${p.k} = ${f(T[1])}, and ${f(T[1])} × ${p.k} = ${f(T[2])}. So the rule is multiply by ${p.k}.`);
      p.gaps.forEach(g => out.push(`${f(T[g - 1])} × ${p.k} = ${f(T[g])}`));
    } else if (p.kind === 'grow') {
      out.push(`The first jumps are +${T[1] - T[0]}, +${T[2] - T[1]}, +${T[3] - T[2]}.`, `Each jump is ${p.g} bigger than the last one.`);
      p.gaps.forEach(g => out.push(`${f(T[g - 1])} + ${T[g] - T[g - 1]} = ${f(T[g])}`));
    } else p.gaps.forEach(g => out.push(`${f(T[g - 1])} × ${p.k} = ${f(T[g - 1] * p.k)}, then ${f(T[g - 1] * p.k)} + ${p.c} = ${f(T[g])}`));
    return out;
  }
  const {a, b, dp} = p, ans = p.ans[0];
  if (small(p)) {
    const count = (from, n, d) => Array.from({length: n}, (_, i) => from + d * (i + 1)).join(', ');
    if (p.skill === 'add') { const m = Math.max(a, b), n = Math.min(a, b); return [`Start at ${m}.`, `Count up ${n}: ${count(m, n, 1)}.`, `The answer is ${ans}.`]; }
    if (b <= 10) return [`Start at ${a}.`, `Count back ${b}: ${count(a, b, -1)}.`, `The answer is ${ans}.`];
    return [`Start at ${b}.`, `Count up to ${a}: ${count(b, ans, 1)}.`, `That was ${ans} steps, so the answer is ${ans}.`];
  }
  const P = places(dp), len = String(Math.max(a, b)).length;
  let c = 0;
  for (let i = 0; i < len; i++) {
    const x = digit(a, i), y = digit(b, i);
    let s = `${cap(P[i])}: `;
    if (p.skill === 'add') {
      const t = x + y + c;
      s += `${x} + ${y}${c ? ' + 1 carried' : ''} = ${t}.`;
      c = t > 9 ? 1 : 0;
      if (c) s += i < len - 1 ? ` Write ${t - 10}, carry 1.` : ` Write ${t}.`;
    } else {
      let t = x - c;
      if (c) s += x ? `lent 1, so ${x} becomes ${t}. ` : '0 borrows first, lends 1, and becomes 9. ';
      if (c && !x) { t = 9; c = 1; }
      else if (t < y) { s += `${t} is too small, so borrow to make ${t + 10}. `; t += 10; c = 1; }
      else c = 0;
      s += `${t} − ${y} = ${t - y}.`;
    }
    out.push(s);
  }
  out.push(`The answer is ${fmt(ans, dp)}.`);
  return out;
}
// Closest pair of numbers the child can already see
function known(p) {
  const k = p.terms.map((_, i) => i).filter(i => !p.gaps.includes(i));
  let best = [k[0], k[1]];
  for (let i = 1; i < k.length; i++) if (k[i] - k[i - 1] < best[1] - best[0]) best = [k[i - 1], k[i]];
  return best;
}

function plainPicture(p) {
  if (p.skill === 'seq') return jumps(p);
  if (small(p)) return dots(p);
  if (!p.dp && p.a <= 1000 && p.b <= 1000) return blocks(p);
  const P = places(p.dp), n = String(Math.max(p.a, p.b)).length;
  const cells = (v, d) => P.slice(0, n).map((_, i) => `<td>${i < p.dp - d || (v < 10 ** i && i > p.dp) ? '' : digit(v, i)}</td>`).reverse().join('');
  return `<p>Put each digit in its own place, then work from right to left.</p><div class="scroll"><table><tr>${P.slice(0, n).reverse().map(x => `<th>${cap(x)}</th>`).join('')}</tr><tr>${cells(p.a, p.da)}</tr><tr>${cells(p.b, p.db)}</tr></table></div>`;
}
function dots(p) {
  const add = p.skill === 'add', n = add ? p.a + p.b : p.a, rows = Math.ceil(n / 5);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = 22 + (i % 10) * 34 + (i % 10 > 4 ? 12 : 0), y = 22 + Math.floor(i / 10) * 38, red = add && i >= p.a;
    s += `<circle cx="${x}" cy="${y}" r="13" fill="${red ? '#d8322a' : '#1d56c9'}"/>`;
    if (!add && i >= p.a - p.b) s += `<path d="M${x - 13} ${y - 13}l26 26m0-26l-26 26" stroke="#1c2233" stroke-width="4"/>`;
  }
  return `<p>${add ? `${p.a} blue dots and ${p.b} red dots. How many altogether?` : `${p.a} dots, with ${p.b} crossed out. How many are left?`}</p><svg viewBox="0 0 364 ${n > 10 ? 82 : 44}" role="img" aria-label="Counting dots">${s}</svg>`;
}
function blocks(p) {
  const W = 390;
  const draw = (v, y0, col) => {
    let x = 4, y = y0, s = '';
    const put = w => { if (x + w > W) { x = 4; y += 46; } const at = [x, y]; x += w + 6; return at; };
    const box = (w, h, grid) => { const [X, Y] = put(w); s += `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="${col}"/>${grid ? `<path d="${Array.from({length: 9}, (_, i) => (w > 10 ? `M${X + 4 * (i + 1)} ${Y}v${h}` : '') + `M${X} ${Y + 4 * (i + 1)}h${w}`).join('')}" stroke="#fff" stroke-width=".8"/>` : ''}`; };
    for (let i = 0; i < Math.floor(v / 100); i++) box(40, 40, 1);
    for (let i = 0; i < digit(v, 1); i++) box(6, 40, 1);
    x += 6;
    for (let i = 0; i < digit(v, 0); i++) box(8, 8, 0);
    return [s, y + 46];
  };
  const [s1, y1] = draw(p.a, 24, '#1d56c9'), [s2, y2] = draw(p.b, y1 + 24, '#d8322a');
  const lab = (y, t) => `<text x="4" y="${y}" font-size="16" font-weight="700" fill="#1c2233">${t}</text>`;
  const parts = Math.max(p.a, p.b) > 99 ? 'Big squares are hundreds, sticks are tens, and little cubes are ones.' : 'Sticks are tens and little cubes are ones.';
  return `<p>${parts} ${p.skill === 'add' ? 'Put both groups together. Ten cubes make a stick.' : 'Take the red amount away from the blue. You can break a stick into ten cubes.'}</p><svg viewBox="0 0 ${W} ${y2}" role="img" aria-label="Place value blocks">${lab(16, p.a)}${s1}${lab(y1 + 16, p.b)}${s2}</svg>`;
}
function jumps(p) {
  const n = p.terms.length, gap = 340 / (n - 1), X = i => 25 + i * gap, [i0, j0] = known(p);
  let s = '<path d="M8 86h374" stroke="#1c2233" stroke-width="4"/>';
  const arc = (i, j, label, hi) => { const h = 24 + 16 * (j - i); s += `<path d="M${X(i)} 82Q${(X(i) + X(j)) / 2} ${82 - 2 * h} ${X(j)} 82" fill="none" stroke="${hi ? '#d8322a' : '#1d56c9'}" stroke-width="4"/><text x="${(X(i) + X(j)) / 2}" y="${74 - h}" text-anchor="middle" font-size="18" font-weight="700" fill="#1c2233">${label}</text>`; };
  const T = p.terms, sg = p.step > 0 ? '+' : '−';
  for (let i = 0; i < n - 1; i++) {
    const seen = !p.gaps.includes(i) && !p.gaps.includes(i + 1);
    if (p.kind === 'step') { if (j0 - i0 > 1 && i >= i0 && i < j0) continue; arc(i, i + 1, i === i0 ? sg + fmt(Math.abs(p.step), p.dp) : '?', i === i0); }
    else arc(i, i + 1, p.kind === 'times' ? (i < 2 ? '×' + p.k : '?') : p.kind === 'grow' ? (seen ? '+' + (T[i + 1] - T[i]) : '?') : `×${p.k} +${p.c}`, seen);
  }
  if (p.kind === 'step' && j0 - i0 > 1) arc(i0, j0, sg + fmt(Math.abs(p.step) * (j0 - i0), p.dp), true);
  T.forEach((t, i) => { const g = p.gaps.includes(i); s += `<circle cx="${X(i)}" cy="86" r="6" fill="#1c2233"/><text x="${X(i)}" y="112" text-anchor="middle" font-size="${n > 5 || t > 9999 ? 15 : 18}" font-weight="700" fill="${g ? '#d8322a' : '#1c2233'}">${g ? '?' : fmt(t, p.dp)}</text>`; });
  const msg = p.kind === 'step' && j0 - i0 > 1 ? `The red jump covers ${j0 - i0} equal small jumps. How big is each small one?` : 'Follow the jumps along the line.';
  return `<p>${msg}</p><svg viewBox="0 0 390 122" role="img" aria-label="Number line with jumps">${s}</svg>`;
}

/* ---------- Showing and checking ---------- */
const span = (p, k) => num(p, k) + (p['d' + k] < p.dp ? '<u>0</u>' : '');
const stack = p => `<div class="col"><div>${span(p, 'a')}</div><div><b>${sign(p)}</b>${span(p, 'b')}</div></div>`;
function show(p, typed) {
  if (KINDS[p.kind]) return KINDS[p.kind].show ? KINDS[p.kind].show(p, typed) : stack(p);
  if (p.skill === 'seq') return (p.kind === 'rule' ? `<p class="rule">Rule: multiply by ${p.k}, then add ${p.c}</p>` : '') +
    `<div class="seq">${p.terms.map((t, i) => { const g = p.gaps.indexOf(i); return g < 0 ? `<span>${fmt(t, p.dp)}</span>` : `<span class="gap">${typed[g] || '&nbsp;'}</span>`; }).join('')}</div>`;
  return small(p) || Math.min(p.a, p.b) < 10 ? `<div class="row">${text(p)} =</div>` : stack(p);
}
const ask = p => KINDS[p.kind] && KINDS[p.kind].ask ? KINDS[p.kind].ask : p.skill === 'seq' ? (p.gaps.length > 1 ? 'Which numbers are missing?' : 'Which number is missing?') : 'Work it out on the paper. Then tap your answer.';
// Returns the positions of wrong answers
function wrong(p, typed) {
  if (KINDS[p.kind] && KINDS[p.kind].wrong) return KINDS[p.kind].wrong(p, typed);
  return p.ans.map((a, i) => Math.abs(a / 10 ** p.dp - Number(typed[i])) < 1e-9 ? -1 : i).filter(i => i >= 0);
}
const answerText = p => via(p, 'answer', q => solution(q).join(', '));
const solution = p => via(p, 'solution', q => q.ans.map(a => fmt(a, q.dp)));
function miss(p, typed, bad) {
  if (KINDS[p.kind] && KINDS[p.kind].miss) return KINDS[p.kind].miss(p, typed, bad);
  const i = bad[0], many = p.ans.length > 1;
  return `${many && bad.length < p.ans.length ? 'One is right! The other' : many ? 'Your first number' : 'Your answer'} is too ${Number(typed[i]) > p.ans[i] / 10 ** p.dp ? 'big' : 'small'}.`;
}
// What a problem practises, so the parent page can name trouble spots
function plainTopic(p) {
  if (p.skill === 'seq') return p.kind === 'step' ? (p.step < 0 ? 'Counting backward' : p.gaps.length > 1 ? 'Sequences with two blanks' : 'Counting up in steps') : {times: 'Multiplying sequences', grow: 'Growing sequences', rule: 'Two-step rules'}[p.kind];
  if (p.dp) return p.skill === 'add' ? 'Adding decimals' : 'Subtracting decimals';
  if (small(p)) return p.skill === 'add' ? 'Addition facts to 20' : 'Subtraction facts to 20';
  const n = String(p.a).length;
  let c = 0, any = 0, zero = 0;
  for (let i = 0; i < n; i++) {
    const x = digit(p.a, i), y = digit(p.b, i);
    if (p.skill === 'add') c = x + y + c > 9 ? 1 : 0;
    else { if (c && !x) zero = 1; c = x - c < y ? 1 : 0; }
    any |= c;
  }
  if (p.skill === 'add') return any ? 'Adding with carrying' : 'Adding without carrying';
  return zero ? 'Borrowing across a zero' : any ? 'Subtracting with borrowing' : 'Subtracting without borrowing';
}
