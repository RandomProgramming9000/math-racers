/* Fractions */
SKILLS.frac = ['Fractions', '½', 3];
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const gapBox = t => `<span class="gap">${t || '&nbsp;'}</span>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
const less = (x, y) => x < y ? '<' : x > y ? '>' : '=';
const two = make => { let p; do p = make(); while (!p); return p; };
const addFr = (n1, d1, n2, d2, op) => { const D = lcm(d1, d2), a = n1 * D / d1, b = n2 * D / d2, N = op === '+' ? a + b : a - b; return N > 0 && {kind: 'fadd', n1, d1, n2, d2, op, D, a, b, ans: [N, D], box: 'frac'}; };
const cmpFr = (n1, d1, n2, d2) => (n1 !== n2 || d1 !== d2) && {kind: 'fcmp', n1, d1, n2, d2, ans: [less(n1 * d2, n2 * d1)], box: 'cmp'};
const equiv = (d, k) => ({kind: 'fequiv', n: R(1, d - 1), d, k, top: Math.random() < .6});
const withAns = p => ({...p, dp: 0, ans: [(p.top ? p.n : p.d) * p.k]});
const op = () => pick(['+', '−']);
GEN.frac = {
  3: [() => { const d = pick([2, 3, 4, 6, 8]), n = R(1, d - 1); return {kind: 'fshade', n, d, ans: [n, d], box: 'frac'}; },
      () => withAns(equiv(R(2, 4), R(2, 3))),
      () => two(() => { if (Math.random() < .5) { const d = pick([3, 4, 6, 8]); return cmpFr(R(1, d), d, R(1, d), d); } const n = R(1, 3); return cmpFr(n, pick([4, 6, 8, 3]), n, pick([4, 6, 8, 3])); })],
  4: [() => two(() => { const d = pick([4, 5, 6, 8, 10, 12]); return addFr(R(1, d - 1), d, R(1, d - 1), d, op()); }),
      () => Math.random() < .4 ? withAns(equiv(R(3, 6), R(2, 5))) : two(() => { const a = R(2, 10), b = R(2, 10); return a !== b && cmpFr(R(1, a - 1), a, R(1, b - 1), b); }),
      () => { const d = R(2, 8), n = R(1, d - 1); const v = R(1, 5); return Math.random() < .5 ? {kind: 'fmix', w: v, n, d, dp: 0, ans: [v * d + n]} : (w => ({kind: 'fwhole', w, n, d, ans: [w * n, d], box: 'frac'}))(R(2, 6)); }],
  5: [() => two(() => { const d = R(2, 5), k = R(2, 3); return addFr(...(Math.random() < .5 ? [R(1, d - 1), d, R(1, d * k - 1), d * k] : [R(1, d * k - 1), d * k, R(1, d - 1), d]), op()); }),
      () => two(() => { const a = R(2, 9), b = R(2, 9); return a % b && b % a && addFr(R(1, a - 1), a, R(1, b - 1), b, op()); }),
      () => { if (Math.random() < .3) { const d = R(2, 6), w = R(2, 5); return {kind: 'fsplit', d, w, ans: [1, d * w], box: 'frac'}; } const a = R(2, 6), b = R(2, 6), n1 = R(1, a - 1), n2 = R(1, b - 1); return {kind: 'fmul', n1, d1: a, n2, d2: b, ans: [n1 * n2, a * b], box: 'frac'}; }]
};
// Rows of bars: [filled parts, parts in one bar, color, label]
function bars(list) {
  let y = 4, s = '';
  for (const [n, d, color, label] of list) {
    if (label) { s += `<text x="4" y="${y + 14}" font-size="16" font-weight="700" fill="#1c2233">${label}</text>`; y += 20; }
    for (let k = 0; k < Math.max(1, Math.ceil(n / d)); k++, y += 34) for (let i = 0; i < d; i++) s += `<rect x="${3 + i * 358 / d}" y="${y}" width="${358 / d}" height="28" fill="${k * d + i < n ? color : '#fff'}" stroke="#1c2233" stroke-width="2.500"/>`;
    y += 6;
  }
  return `<svg viewBox="0 0 364 ${y}" role="img" aria-label="Fraction bars">${s}</svg>`;
}
const BLU = '#1d56c9', RED = '#d8322a';
// Any equal fraction is right
const fracWrong = (p, t) => { const [N, D] = p.ans, n = +t[0], d = +t[1]; return d > 0 && n * D === N * d ? [] : d === D ? [0] : n === N ? [1] : [0, 1]; };
const fracMiss = (p, t, bad) => bad.length > 1 ? 'Check both the top and the bottom number.' : bad[0] ? 'The top number is right! Check the bottom.' : 'The bottom number is right! Check the top.';
const frac = o => ({wrong: fracWrong, miss: fracMiss, solution: p => p.ans.map(String), answer: p => p.ans.join('/'), ...o});
const signs = o => ({wrong: (p, t) => t[0] === p.ans[0] ? [] : [0], miss: () => 'Look at how big each one is.', solution: p => [...p.ans], answer: p => ({'<': 'less than', '>': 'greater than', '=': 'equal'})[p.ans[0]], ask: 'Which sign goes in the box?', ...o});
KINDS.fshade = frac({
  ask: 'What fraction is colored in?', text: p => `Colored bar: ${p.n} of ${p.d} parts`,
  show: p => `<p class="rule">What fraction of the bar is blue?</p><div class="wide">${bars([[p.n, p.d, BLU]])}</div>`,
  nudge: () => 'The bottom number is how many equal parts there are. The top number is how many are blue.',
  picture: p => `<p>Count every part for the bottom number. Then count only the blue ones for the top.</p>${bars([[p.n, p.d, BLU]])}`,
  work: p => [`There are ${p.d} equal parts, so the bottom number is ${p.d}.`, `${p.n} ${p.n === 1 ? 'is' : 'are'} blue, so the top number is ${p.n}.`, `The fraction is ${fr(p.n, p.d)}.`],
  topic: () => 'Naming fractions'
});
KINDS.fequiv = {
  ask: 'Which number makes the fractions equal?', text: p => `${p.n}/${p.d} = ${p.top ? `__/${p.d * p.k}` : `${p.n * p.k}/__`}`,
  html: p => `${fr(p.n, p.d)} = ${p.top ? fr('?', p.d * p.k) : fr(p.n * p.k, '?')}`,
  show: (p, t) => row(fr(p.n, p.d), ' = ', p.top ? fr(gapBox(t[0]), p.d * p.k) : fr(p.n * p.k, gapBox(t[0]))),
  nudge: p => p.top ? `What do you multiply ${p.d} by to get ${p.d * p.k}? Do the same to the top.` : `What do you multiply ${p.n} by to get ${p.n * p.k}? Do the same to the bottom.`,
  picture: p => `<p>${p.top ? `Both bars have the same amount colored. How many small parts is that?` : `Cut each part into equal pieces until ${p.n * p.k} are colored.`}</p>${bars(p.top ? [[p.n, p.d, BLU], [p.n * p.k, p.d * p.k, RED]] : [[p.n, p.d, BLU]])}`,
  work: p => [p.top ? `${p.d} × ${p.k} = ${p.d * p.k}, so the bottom was multiplied by ${p.k}.` : `${p.n} × ${p.k} = ${p.n * p.k}, so the top was multiplied by ${p.k}.`, p.top ? `Do the same to the top: ${p.n} × ${p.k} = ${p.ans[0]}.` : `Do the same to the bottom: ${p.d} × ${p.k} = ${p.ans[0]}.`, `So ${fr(p.n, p.d)} = ${fr(p.n * p.k, p.d * p.k)}.`],
  topic: () => 'Equal fractions'
};
KINDS.fcmp = signs({
  text: p => `${p.n1}/${p.d1} or ${p.n2}/${p.d2}`, html: p => `${fr(p.n1, p.d1)} or ${fr(p.n2, p.d2)}`,
  show: (p, t) => row(fr(p.n1, p.d1), gapBox(esc(t[0])), fr(p.n2, p.d2)),
  nudge: p => p.d1 === p.d2 ? 'The parts are the same size. Which one has more parts?' : p.n1 === p.n2 ? 'Both have the same number of parts. Which parts are bigger? More cuts make smaller parts.' : `Give both fractions the same bottom number. Try ${lcm(p.d1, p.d2)}.`,
  picture: p => `<p>Which bar has more colored in? The open side of the sign faces the bigger one.</p>${bars([[p.n1, p.d1, BLU, `${p.n1}/${p.d1}`], [p.n2, p.d2, RED, `${p.n2}/${p.d2}`]])}`,
  work: p => { const D = lcm(p.d1, p.d2), a = p.n1 * D / p.d1, b = p.n2 * D / p.d2, w = {'<': 'less than', '>': 'greater than', '=': 'equal to'}[p.ans[0]]; return [...(p.d1 === p.d2 ? [] : [`Use the same bottom number, ${D}: ${fr(p.n1, p.d1)} = ${fr(a, D)} and ${fr(p.n2, p.d2)} = ${fr(b, D)}.`]), `${a} parts is ${w} ${b} parts.`, `So ${fr(p.n1, p.d1)} ${esc(p.ans[0])} ${fr(p.n2, p.d2)}.`]; },
  topic: () => 'Comparing fractions'
});
KINDS.fadd = frac({
  text: p => `${p.n1}/${p.d1} ${p.op} ${p.n2}/${p.d2}`, html: p => `${fr(p.n1, p.d1)} ${p.op} ${fr(p.n2, p.d2)}`,
  show: p => row(fr(p.n1, p.d1), p.op, fr(p.n2, p.d2), '='),
  nudge: p => p.d1 === p.d2 ? `The parts are the same size, so keep the bottom number. Only ${p.op === '+' ? 'add' : 'subtract'} the tops.` : `The parts are different sizes. Change both fractions so the bottom number is ${p.D}.`,
  picture: p => `<p>${p.op === '+' ? 'Put the colored parts together.' : 'Take the red amount away from the blue.'}${p.d1 === p.d2 ? '' : ` Cut both bars into ${p.D} equal parts first.`}</p>${bars([[p.n1, p.d1, BLU, `${p.n1}/${p.d1}`], [p.n2, p.d2, RED, `${p.n2}/${p.d2}`]])}`,
  work: p => [...(p.d1 === p.d2 ? [`Both have ${p.D} on the bottom, so the bottom stays ${p.D}.`] : [`Both ${p.d1} and ${p.d2} go into ${p.D}, so use ${p.D} on the bottom.`, `${fr(p.n1, p.d1)} = ${fr(p.a, p.D)} and ${fr(p.n2, p.d2)} = ${fr(p.b, p.D)}.`]), `${p.op === '+' ? 'Add' : 'Subtract'} the tops: ${p.a} ${p.op} ${p.b} = ${p.ans[0]}.`, `The answer is ${fr(...p.ans)}. Any equal fraction is right too.`],
  topic: p => `${p.op === '+' ? 'Adding' : 'Subtracting'} fractions${p.d1 === p.d2 ? '' : ' with different bottoms'}`
});
KINDS.fmix = {
  ask: 'Which number goes on top?', text: p => `${p.w} ${p.n}/${p.d} = __/${p.d}`, html: p => `${p.w} ${fr(p.n, p.d)} = ${fr('?', p.d)}`,
  show: (p, t) => row(`<span>${p.w}${fr(p.n, p.d)}</span>`, '=', fr(gapBox(t[0]), p.d)),
  nudge: p => `One whole is ${fr(p.d, p.d)}. How many parts are in ${p.w === 1 ? '1 whole' : p.w + ' wholes'}?`,
  picture: p => `<p>Count every colored part.</p>${bars([[p.w * p.d + p.n, p.d, BLU]])}`,
  work: p => [`Each whole has ${p.d} parts: ${p.w} × ${p.d} = ${p.w * p.d}.`, `Add the extra parts: ${p.w * p.d} + ${p.n} = ${p.ans[0]}.`, `So it is ${fr(p.ans[0], p.d)}.`],
  topic: () => 'Mixed numbers'
};
KINDS.fwhole = frac({
  text: p => `${p.w} × ${p.n}/${p.d}`, html: p => `${p.w} × ${fr(p.n, p.d)}`, show: p => row(p.w, '×', fr(p.n, p.d), '='),
  nudge: p => `This is ${p.w} groups of ${fr(p.n, p.d)}. How many parts is that? The size of the parts stays the same.`,
  picture: p => `<p>Count the colored parts in all ${p.w} bars. The bottom number stays ${p.d}.</p>${bars(Array.from({length: p.w}, () => [p.n, p.d, BLU]))}`,
  work: p => [`Multiply the top by ${p.w}: ${p.w} × ${p.n} = ${p.ans[0]}.`, `The bottom stays ${p.d}.`, `The answer is ${fr(...p.ans)}. A top bigger than the bottom is fine.`],
  topic: () => 'Multiplying fractions'
});
KINDS.fmul = frac({
  text: p => `${p.n1}/${p.d1} × ${p.n2}/${p.d2}`, html: p => `${fr(p.n1, p.d1)} × ${fr(p.n2, p.d2)}`, show: p => row(fr(p.n1, p.d1), '×', fr(p.n2, p.d2), '='),
  nudge: () => 'Multiply the tops together. Then multiply the bottoms together.',
  picture: p => { const w = 300 / p.d1, h = 150 / p.d2; let s = ''; for (let i = 0; i < p.d1; i++) for (let j = 0; j < p.d2; j++) { const a = i < p.n1, b = j < p.n2; s += `<rect x="${32 + i * w}" y="${3 + j * h}" width="${w}" height="${h}" fill="${a && b ? '#8a3f9e' : a ? '#a9c4fa' : b ? '#f6b7b3' : '#fff'}" stroke="#1c2233" stroke-width="2"/>`; } return `<p>Blue shows ${p.n1}/${p.d1} across and red shows ${p.n2}/${p.d2} down. The answer is the purple part of the whole box.</p><svg viewBox="0 0 364 156" role="img" aria-label="Overlapping fractions">${s}</svg>`; },
  work: p => [`Tops: ${p.n1} × ${p.n2} = ${p.ans[0]}.`, `Bottoms: ${p.d1} × ${p.d2} = ${p.ans[1]}.`, `The answer is ${fr(...p.ans)}. Any equal fraction is right too.`],
  topic: () => 'Multiplying fractions'
});
KINDS.fsplit = frac({
  text: p => `1/${p.d} ÷ ${p.w}`, html: p => `${fr(1, p.d)} ÷ ${p.w}`, show: p => row(fr(1, p.d), '÷', p.w, '='),
  nudge: p => `Take one piece that is ${fr(1, p.d)} and share it into ${p.w} equal parts. How many of those tiny parts fill the whole bar?`,
  picture: p => `<p>Share the blue piece into ${p.w} equal parts. Cut every other piece the same way.</p>${bars([[1, p.d, BLU]])}`,
  work: p => [`Cut each of the ${p.d} pieces into ${p.w} parts: ${p.d} × ${p.w} = ${p.ans[1]} parts in the whole.`, `One of those parts is ${fr(...p.ans)}.`],
  topic: () => 'Dividing fractions'
});

/* Decimals. Answers are stored as ten-thousandths. */
SKILLS.dec = ['Decimals', '0.5', 4];
const D4 = x => Math.round(x * 1e4), dz = (n, d) => (n / 10 ** d).toFixed(d), tidyNum = x => String(+x.toFixed(4));
const decAns = x => ({dp: 4, ans: [D4(x)]});
const notTen = (lo, hi) => { let n; do n = R(lo, hi); while (n % 10 === 0); return n; };
GEN.dec = {
  4: [() => { const den = pick([10, 100]), n = den === 10 ? R(1, 9) : R(1, 99); return {kind: 'dfrac', n, den, ...decAns(n / den)}; },
      () => two(() => { const dx = R(1, 2), dy = R(1, 2), x = R(1, 10 ** dx - 1); let y = R(1, 10 ** dy - 1); if (Math.random() < .5) y = dy === 1 ? Math.max(1, Math.min(9, Math.floor(x / 10 ** (dx - 1)))) : Math.max(1, Math.min(99, x * 10 ** (2 - dx) + pick([0, -3, 4, 9]))); return (x !== y || dx !== dy) && {kind: 'dcmp', x, dx, y, dy, ans: [less(x * 10 ** (2 - dx), y * 10 ** (2 - dy))], box: 'cmp'}; }),
      () => { const t = R(1, 9), h = R(1, 9); return {kind: 'dcomb', t, h, ...decAns(t / 10 + h / 100)}; }],
  5: [() => { const up = Math.random() < .5, m = pick([10, 100]), d = up ? R(1, 2) : R(0, 1), x = notTen(11, 999); return {kind: 'dshift', x, d, m, up, ...decAns(up ? x * m / 10 ** d : x / 10 ** d / m)}; },
      () => { const w = R(2, 9), d = R(1, 2), x = notTen(d === 1 ? 2 : 101, d === 1 ? 99 : 499); return {kind: 'dmul', w, dw: 0, x, d, ...decAns(w * x / 10 ** d)}; },
      () => { if (Math.random() < .5) { const w = notTen(2, 29), x = notTen(2, 9); return {kind: 'dmul', w, dw: 1, x, d: 1, ...decAns(w * x / 100)}; } const w = R(2, 9), d = R(1, 2), q = notTen(d === 1 ? 3 : 101, d === 1 ? 99 : 250); return {kind: 'ddiv', x: w * q, d, w, q, ...decAns(q / 10 ** d)}; }]
};
const decimal = o => ({solution: p => p.ans.map(a => tidyNum(a / 1e4)), ...o});
const squares = (n, color, x0 = 0) => Array.from({length: 100}, (_, i) => `<rect x="${x0 + 3 + Math.floor(i / 10) * 16}" y="${3 + i % 10 * 16}" width="16" height="16" fill="${i < n ? color : '#fff'}" stroke="#1c2233" stroke-width="1"/>`).join('');
const grid = (n, color = BLU) => `<svg viewBox="-100 0 364 166" role="img" aria-label="Hundred squares">${squares(n, color)}</svg>`;
const placeRow = list => { const P = [['Hundreds', 100], ['Tens', 10], ['Ones', 1], ['Tenths', .1], ['Hundredths', .01], ['Thousandths', .001]].filter(([, v]) => list.some(x => v <= 1 ? D4(x) % D4(v * 10) || v === 1 : x >= v)); return `<div class="scroll"><table><tr>${P.map(c => `<th>${c[0]}</th>`).join('')}</tr>${list.map(x => `<tr>${P.map(([, v]) => `<td>${v > 1 && x < v ? '' : Math.floor(D4(x) / D4(v) + 1e-6) % 10}</td>`).join('')}</tr>`).join('')}</table></div>`; };
const unit = d => ['ones', 'tenths', 'hundredths', 'thousandths'][d];
const say100 = 'Each square is one hundredth, and each full column is one tenth.';
KINDS.dfrac = decimal({
  ask: 'Write it as a decimal.', text: p => `${p.n}/${p.den} as a decimal`, html: p => `${fr(p.n, p.den)} as a decimal`, show: p => row(fr(p.n, p.den), '='),
  nudge: p => p.den === 10 ? 'Tenths go in the first place after the decimal point.' : 'Hundredths need two places after the decimal point.',
  picture: p => `<p>${say100}</p>${grid(p.n * 100 / p.den)}`,
  work: p => [`${p.n}/${p.den} means ${p.n} ${p.den === 10 ? 'tenths' : 'hundredths'}.`, `${p.den === 10 ? 'Tenths take one place' : 'Hundredths take two places'} after the point${p.den === 100 && p.n < 10 ? ', so put a 0 in the tenths place' : ''}.`, `The answer is ${dz(p.n, p.den === 10 ? 1 : 2)}.`],
  topic: () => 'Fractions as decimals'
});
KINDS.dcmp = signs({
  text: p => `${dz(p.x, p.dx)} or ${dz(p.y, p.dy)}`, show: (p, t) => row(dz(p.x, p.dx), gapBox(esc(t[0])), dz(p.y, p.dy)),
  nudge: () => 'Give both numbers two places after the point by adding a 0 if you need to. Compare the tenths first.',
  picture: p => { const a = p.x * 10 ** (2 - p.dx), b = p.y * 10 ** (2 - p.dy); return `<p>${say100} Which has more colored in?</p><svg viewBox="0 0 364 190" role="img" aria-label="Two hundred-square grids">${squares(a, BLU)}${squares(b, RED, 195)}<text x="83" y="184" text-anchor="middle" font-size="18" font-weight="700" fill="#1c2233">${dz(p.x, p.dx)}</text><text x="278" y="184" text-anchor="middle" font-size="18" font-weight="700" fill="#1c2233">${dz(p.y, p.dy)}</text></svg>`; },
  work: p => { const a = p.x * 10 ** (2 - p.dx), b = p.y * 10 ** (2 - p.dy); return [`Give both two places: ${dz(a, 2)} and ${dz(b, 2)}.`, `That is ${a} hundredths and ${b} hundredths.`, `So ${dz(p.x, p.dx)} ${esc(p.ans[0])} ${dz(p.y, p.dy)}.`]; },
  topic: () => 'Comparing decimals'
});
KINDS.dcomb = decimal({
  ask: 'Write the total as a decimal.', text: p => `${p.t}/10 + ${p.h}/100 as a decimal`, html: p => `${fr(p.t, 10)} + ${fr(p.h, 100)} as a decimal`, show: p => row(fr(p.t, 10), '+', fr(p.h, 100), '='),
  nudge: () => 'Tenths go in the first place after the point. Hundredths go in the second.',
  picture: p => `<p>${say100} There are ${p.t} full column${p.t > 1 ? 's' : ''} and ${p.h} more square${p.h > 1 ? 's' : ''}.</p>${grid(p.t * 10 + p.h)}`,
  work: p => [`${p.t} tenth${p.t > 1 ? 's' : ''} is 0.${p.t}.`, `${p.h} hundredth${p.h > 1 ? 's' : ''} is 0.0${p.h}.`, `0.${p.t} + 0.0${p.h} = 0.${p.t}${p.h}.`],
  topic: () => 'Tenths and hundredths'
});
KINDS.dshift = decimal({
  text: p => `${dz(p.x, p.d)} ${p.up ? '×' : '÷'} ${p.m}`, show: p => row(`${text(p)} =`),
  nudge: p => `${p.up ? 'Multiplying' : 'Dividing'} by ${p.m} moves every digit ${p.m === 10 ? '1 place' : '2 places'} to the ${p.up ? 'left, so the number gets bigger' : 'right, so the number gets smaller'}.`,
  picture: p => `<p>Move every digit ${p.m === 10 ? '1 place' : '2 places'} to the ${p.up ? 'left' : 'right'}. Which places do they land in?</p>${placeRow([p.x / 10 ** p.d])}`,
  work: p => [`${p.m} has ${p.m === 10 ? 'one zero' : 'two zeros'}, so move each digit ${p.m === 10 ? '1 place' : '2 places'} to the ${p.up ? 'left' : 'right'}.`, `${text(p)} = ${tidyNum(p.ans[0] / 1e4)}.`],
  topic: () => 'Multiplying and dividing by 10 and 100'
});
KINDS.dmul = decimal({
  text: p => `${dz(p.w, p.dw)} × ${dz(p.x, p.d)}`, show: p => row(`${text(p)} =`),
  nudge: p => p.dw ? 'Multiply as if there were no decimal points. Then count how many digits come after the points in both numbers.' : `${dz(p.x, p.d)} is ${p.x} ${unit(p.d)}. How many ${unit(p.d)} are in ${p.w} groups of that?`,
  picture: p => !p.dw && p.d === 1 && p.x <= 10 ? `<p>Each bar is one whole cut into tenths. Count all the blue tenths. Ten tenths make a whole.</p>${bars(Array.from({length: p.w}, () => [p.x, 10, BLU]))}` : `<p>Look at the place of each digit. Then multiply as if there were no decimal points.</p>${placeRow([p.w / 10 ** p.dw, p.x / 10 ** p.d])}`,
  work: p => { const n = p.dw + p.d; return [`Leave out the points: ${p.w} × ${p.x} = ${p.w * p.x}.`, `There ${n === 1 ? 'is 1 digit' : `are ${n} digits`} after the point${p.dw ? 's in both numbers together' : ''}, so ${p.w * p.x} becomes ${dz(p.w * p.x, n)}.`, `The answer is ${tidyNum(p.ans[0] / 1e4)}.`]; },
  topic: () => 'Multiplying decimals'
});
KINDS.ddiv = decimal({
  text: p => `${dz(p.x, p.d)} ÷ ${p.w}`, show: p => row(`${text(p)} =`),
  nudge: p => `${dz(p.x, p.d)} is ${p.x} ${unit(p.d)}. Share those ${unit(p.d)} into ${p.w} equal groups.`,
  picture: p => `<p>Share each place in turn, starting on the left. The decimal point stays in the same spot.</p>${placeRow([p.x / 10 ** p.d])}`,
  work: p => [`Leave out the point: ${p.x} ÷ ${p.w} = ${p.q}.`, `Those are ${unit(p.d)}, so ${p.q} ${unit(p.d)} is ${dz(p.q, p.d)}.`, `The answer is ${tidyNum(p.ans[0] / 1e4)}.`],
  topic: () => 'Dividing decimals'
});
