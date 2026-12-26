/* Division */
SKILLS.div = ['Divide', '÷', 3];
const fact = (b, q) => ({kind: 'dfact', a: b * q, b, dp: 0, da: 0, db: 0, ans: [q]});
const long = (b, q, r) => ({kind: 'dlong', a: b * q + (r || 0), b, dp: 0, da: 0, db: 0, ans: r === undefined ? [q] : [q, r], box: r === undefined ? '' : 'rem'});
const leftover = (lo, hi, b) => { const a = R(lo, hi), r = R(1, b - 1); return long(b, Math.floor((a - r) / b), r); };
GEN.div = {
  3: [() => fact(pick([2, 3, 4, 5, 10]), R(2, 10)), () => fact(R(6, 9), R(2, 10)), () => { const a = R(3, 9), q = R(2, 10); return {kind: 'dmiss', a, c: a * q, dp: 0, ans: [q]}; }],
  4: [() => { const b = R(2, 9); return long(b, R(11, Math.floor(999 / b))); }, () => leftover(100, 999, R(3, 9)), () => leftover(1000, 9999, R(3, 9))],
  5: [() => { const b = R(11, 25); return long(b, R(5, Math.floor(999 / b))); }, () => { const b = R(12, 99); return long(b, R(21, 100)); }, () => { const b = R(12, 99); return leftover(1000, 9999, b); }]
};
KINDS.dfact = {
  show: p => `<div class="row">${p.a} ÷ ${p.b} =</div>`,
  nudge: p => `Turn it into multiplication: ${p.b} times what number makes ${p.a}?`,
  picture: p => `<p>${p.a} dots in rows of ${p.b}. How many rows are there?</p>${dotGrid(p.ans[0], p.b)}`,
  work: p => [`Count by ${p.b}s until you reach ${p.a}: ${jumpsOf(p.ans[0], p.b)}.`, `That took ${p.ans[0]} jumps, because ${p.b} × ${p.ans[0]} = ${p.a}.`, `The answer is ${p.ans[0]}.`],
  topic: p => `Dividing by ${p.b}`
};
KINDS.dmiss = {
  ask: 'Which number is missing?',
  text: p => `${p.a} × __ = ${p.c}`,
  show: (p, typed) => `<div class="row">${p.a} × <span class="gap">${typed[0] || '&nbsp;'}</span> = ${p.c}</div>`,
  nudge: p => `How many ${p.a}s make ${p.c}? You can also work out ${p.c} ÷ ${p.a}.`,
  picture: p => `<p>${p.c} dots in rows of ${p.a}. How many rows are there?</p>${dotGrid(p.ans[0], p.a)}`,
  work: p => [`Count by ${p.a}s until you reach ${p.c}: ${jumpsOf(p.ans[0], p.a)}.`, `That took ${p.ans[0]} jumps.`, `${p.a} × ${p.ans[0]} = ${p.c}, so the missing number is ${p.ans[0]}.`],
  topic: () => 'Missing numbers in multiplication'
};
const firstPart = p => { const s = String(p.a); let n = 1; while (+s.slice(0, n) < p.b) n++; return s.slice(0, n); };
KINDS.dlong = {
  show: p => `${p.box ? '<p class="rule">Some will be left over. R is the remainder.</p>' : ''}<div class="bracket"><span>${p.b}</span><span>${f(p.a)}</span></div>`,
  nudge: p => `How many times does ${p.b} fit into ${firstPart(p)}? Write that on top, multiply, subtract, then bring down the next digit.`,
  picture: p => `<p>Use this list of ${p.b}s. At each step, find the biggest one that fits.</p><div class="scroll"><table class="area">${[1, 4, 7].map(r => `<tr>${[0, 1, 2].map(c => `<td>${p.b} × ${r + c} = ${p.b * (r + c)}</td>`).join('')}</tr>`).join('')}</table></div>`,
  work: p => {
    const out = []; let cur = 0, on = false;
    for (const d of String(p.a)) {
      cur = cur * 10 + +d;
      const t = Math.floor(cur / p.b);
      if (!t && !on) continue;
      let s = on ? `Bring down the ${d} to make ${cur}. ` : '';
      if (t) { s += `${p.b} fits ${t === 1 ? 'once' : t + ' times'} into ${cur}: ${p.b} × ${t} = ${p.b * t}, and ${cur} − ${p.b * t} = ${cur - p.b * t}.`; cur -= p.b * t; }
      else s += `${p.b} does not fit into ${cur}, so write 0.`;
      on = true; out.push(s);
    }
    out.push(`The answer is ${f(p.ans[0])}${p.box ? ` with ${p.ans[1]} left over` : ''}.`);
    return out;
  },
  answer: p => p.box ? `${f(p.ans[0])} R ${p.ans[1]}` : f(p.ans[0]),
  miss: (p, typed, bad) => p.box && bad[0] === 1 ? (+typed[1] >= p.b ? `Your remainder must be smaller than ${p.b}.` : 'The first number is right! Check what is left over.')
    : `${p.box && bad.length === 1 ? 'The remainder is right! The first number' : p.box ? 'Your first number' : 'Your answer'} is too ${+typed[0] > p.ans[0] ? 'big' : +typed[0] < p.ans[0] ? 'small' : 'far off'}.`,
  topic: p => `Long division by ${p.b < 10 ? 'one digit' : 'two digits'}${p.box ? ' with remainders' : ''}`
};
