/* Multiplication */
SKILLS.mul = ['Multiply', '×', 2];
const flip = (a, b) => Math.random() < .5 ? [a, b] : [b, a];
const mul = (a, b, kind) => ({kind: kind || (a <= 10 && b <= 10 ? 'mfact' : 'marea'), a, b, dp: 0, da: 0, db: 0, ans: [a * b]});
GEN.mul = {
  2: [() => mul(R(2, 5), pick([2, 5])), () => mul(R(2, 10), pick([2, 5, 10])), () => mul(R(2, 10), pick([3, 4]))],
  3: [() => mul(...flip(R(2, 10), pick([2, 3, 4, 5, 10]))), () => mul(...flip(R(2, 10), R(6, 9))), () => mul(R(2, 9), 10 * R(2, 9), 'mtens')],
  4: [() => mul(R(12, 999), R(2, 9)), () => mul(R(1000, 9999), R(2, 9)), () => mul(R(11, 99), R(11, 99))],
  5: [() => mul(R(101, 999), R(11, 99)), () => mul(R(1000, 9999), R(11, 99)), () => mul(R(101, 999), R(101, 999))]
};
// 407 becomes [400, 7]
const expand = n => [...String(n)].map((d, i, a) => d * 10 ** (a.length - 1 - i)).filter(Boolean);
const f = n => fmt(n);
const jumpsOf = (n, by) => Array.from({length: n}, (_, i) => by * (i + 1)).join(', ');
function dotGrid(rows, cols, color = '#1d56c9') {
  const g = 26;
  return `<svg viewBox="0 0 364 ${rows * g + 4}" role="img" aria-label="${rows} rows of ${cols} dots">` + Array.from({length: rows * cols}, (_, i) => `<circle cx="${16 + (i % cols) * 32 + (i % cols > 4 ? 10 : 0)}" cy="${15 + Math.floor(i / cols) * g}" r="10" fill="${Math.floor(i / cols) % 2 ? '#5b8cf0' : color}"/>`).join('') + '</svg>';
}
KINDS.mfact = {
  show: p => `<p class="rule">${p.a} groups of ${p.b}</p><div class="row">${p.a} × ${p.b} =</div>`,
  nudge: p => {
    const {a, b} = p;
    if (a === 10 || b === 10) return 'To multiply by 10, count by tens.';
    if (a === 9 || b === 9) { const o = a === 9 ? b : a; return `For 9 times a number, find 10 × ${o} and take away one ${o}.`; }
    if (a > 5) return `Break it up. Find 5 groups of ${b}, then add ${a - 5} more group${a > 6 ? 's' : ''} of ${b}.`;
    return `Count by ${b}s. Do it ${a} times.`;
  },
  picture: p => `<p>${p.a} rows with ${p.b} in each row. How many dots altogether?</p>${dotGrid(p.a, p.b)}`,
  work: p => [`${p.a} × ${p.b} means ${p.a} groups of ${p.b}.`, `Count by ${p.b}s, ${p.a} times: ${jumpsOf(p.a, p.b)}.`, `The answer is ${p.ans[0]}.`],
  topic: p => `Multiplying by ${Math.max(p.a, p.b)}`
};
KINDS.mtens = {
  show: p => `<div class="row">${p.a} × ${p.b} =</div>`,
  nudge: p => `${p.b} is ${p.b / 10} tens. What is ${p.a} × ${p.b / 10}?`,
  picture: p => `<p>Each stick is one ten. There are ${p.a} rows of ${p.b / 10} tens.</p><svg viewBox="0 0 364 ${p.a * 24 + 4}" role="img" aria-label="Rows of tens">${Array.from({length: p.a * p.b / 10}, (_, i) => { const c = p.b / 10; return `<rect x="${4 + (i % c) * 40}" y="${4 + Math.floor(i / c) * 24}" width="36" height="14" rx="3" fill="#1d56c9"/>`; }).join('')}</svg>`,
  work: p => [`${p.a} × ${p.b / 10} = ${p.a * p.b / 10}.`, `${p.b} is ${p.b / 10} tens, so that is ${p.a * p.b / 10} tens.`, `The answer is ${f(p.ans[0])}.`],
  topic: () => 'Multiplying tens'
};
KINDS.marea = {
  nudge: p => p.b < 10 ? `Begin with the ones: ${p.b} × ${p.a % 10}. Carry if you get 10 or more, then move left.` : `Break ${f(p.b)} into ${expand(p.b).map(f).join(' + ')}. Multiply ${f(p.a)} by each part, then add.`,
  picture: p => { const A = expand(p.a), B = expand(p.b); return `<p>Break each number into parts. Fill in every box, then add the boxes.</p><div class="scroll"><table class="area"><tr><th>×</th>${A.map(x => `<th>${f(x)}</th>`).join('')}</tr>${B.map(y => `<tr><th>${f(y)}</th>${A.map(x => `<td>${f(y)} × ${f(x)}</td>`).join('')}</tr>`).join('')}</table></div>`; },
  work: p => {
    const out = [], rows = expand(p.b).map(y => {
      const parts = expand(p.a).map(x => x * y), sum = parts.reduce((s, x) => s + x, 0);
      out.push(expand(p.a).map(x => `${f(x)} × ${f(y)} = ${f(x * y)}`).join(', ') + '.' + (parts.length > 1 ? ` Add: ${f(sum)}.` : ''));
      return sum;
    });
    out.push(rows.length > 1 ? `Add the rows: ${rows.map(f).join(' + ')} = ${f(p.ans[0])}.` : `The answer is ${f(p.ans[0])}.`);
    return out;
  },
  topic: p => p.b < 10 ? 'Multiplying by one digit' : 'Multiplying two large numbers'
};
