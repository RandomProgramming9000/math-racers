/* The page for grown-ups: progress, difficulty settings, backup */
const LEVELS = ['Adjust for me', 'Level 1 (easier)', 'Level 2 (medium)', 'Level 3 (harder)'];
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : 'None yet';
const ones = r => r.split('1').length - 1;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
VIEWS.adults = () => {
  const days = Array.from({length: 14}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
  const count = days.map(d => cfg.days[today(d)] || [0, 0]), week = count.slice(7).reduce((a, d) => a + d[0], 0), top = Math.max(10, ...count.map(c => c[0]));
  $('sums').innerHTML = [[cfg.total, 'problems finished'], [pct(cfg.clean, cfg.total), 'right first try, no tips'], [week, 'finished in the last 7 days'], [`${cfg.wins} of ${cfg.races}`, 'races won'], [finished(), 'puzzles finished']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  $('days').innerHTML = days.map((d, i) => { const n = count[i][0], label = d.toLocaleDateString('en-US', {weekday: 'long', month: 'short', day: 'numeric'}); return `<div tabindex="0" aria-label="${label}: ${plural(n, 'problem')}, ${count[i][1]} right first try"><i style="height:${n / top * 100}%"></i><span>${d.toLocaleDateString('en-US', {weekday: 'short'})[0]}</span><em>${label}<br>${plural(n, 'problem')}, ${count[i][1]} right first try</em></div>`; }).join('');
  $('daysNote').textContent = cfg.total ? `Most in one day: ${Math.max(...count.map(c => c[0]))}. Tap a bar for details.` : 'Bars appear here once your child starts playing.';
  const ids = Object.keys(cfg.stats).filter(id => SKILLS[id.slice(0, -1)]).sort((a, b) => IDS.indexOf(a.slice(0, -1)) - IDS.indexOf(b.slice(0, -1)) || a.slice(-1) - b.slice(-1));
  $('skillRows').innerHTML = ids.length ? ids.map(id => { const s = id.slice(0, -1), g = id.slice(-1), st = cfg.stats[id], share = Math.round(100 * ones(st.r) / st.r.length);
    return `<div class="sk"><b>${SKILLS[s][0]}, grade ${g}</b><span>${mastered(id) || puzzle(id).own.includes(STAR) ? 'Mastered' : `Level ${cfg[s].grade === +g ? level(s) : cfg.auto[id] || 1}`}</span><div class="bar"><i style="width:${share}%"></i></div><small>${share}% right first try in the last ${st.r.length}. ${plural(st.n, 'problem')} in all.</small></div>`; }).join('') : '<p>Nothing to show yet. Results appear after the first problem.</p>';
  const weak = Object.entries(cfg.topics).filter(([, r]) => r.length >= 4 && ones(r) / r.length <= .6).sort((a, b) => ones(a[1]) / a[1].length - ones(b[1]) / b[1].length).slice(0, 5);
  $('weak').innerHTML = weak.length ? `<ul>${weak.map(([t, r]) => `<li><b>${esc(t)}</b>: right first try ${ones(r)} of the last ${r.length} times</li>`).join('')}</ul>` : `<p>${cfg.total < 10 ? 'After about 10 problems, topics that need practice are listed here.' : 'No trouble spots right now.'}</p>`;
  $('missed').innerHTML = cfg.missed.length ? `<ul>${cfg.missed.slice(0, 8).map(m => `<li><b>${esc(m.t)}</b> <span>Answer: ${esc(m.a)}</span></li>`).join('')}</ul>` : '<p>Problems missed more than once are listed here, so you can go over them together.</p>';
  $('synced').hidden = !cloudReady;
  drawSettings(); $('wipe').textContent = 'Erase all progress'; $('wipe').dataset.sure = ''; $('backNote').textContent = '';
};
function drawSettings() {
  $('grades').innerHTML = [1, 2, 3, 4, 5].map(g => `<button data-grade="${g}" aria-pressed="${ALL.every(s => cfg[s].grade === (g >= SKILLS[s][2] ? g : 0))}" aria-label="Grade ${g}">${g}</button>`).join('');
  $('sets').innerHTML = ALL.map(s => { const on = cfg[s].grade, min = SKILLS[s][2]; return `<div class="set"><strong>${SKILLS[s][0]}</strong>
    <select id="g-${s}" data-set="${s}" data-f="grade" aria-label="${SKILLS[s][0]} grade"><option value="0" ${on ? '' : 'selected'}>Hidden</option>${[1, 2, 3, 4, 5].filter(g => g >= min).map(g => `<option value="${g}" ${on === g ? 'selected' : ''}>Grade ${g}</option>`).join('')}</select>
    <select id="l-${s}" data-set="${s}" data-f="level" aria-label="${SKILLS[s][0]} difficulty" ${on ? '' : 'disabled'}>${LEVELS.map((l, i) => `<option value="${i}" ${cfg[s].level === i ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <small>${on ? `Example: ${html(gen(s, on, level(s)))}` : `Not shown to your child. Choose a grade to turn it on${min > 1 ? ` (starts at grade ${min})` : ''}.`}</small></div>`; }).join('');
}
function regrade(s, g) { cfg[s].grade = g >= SKILLS[s][2] ? g : 0; }
function settled() { if (!cfg[cfg.skill].grade) cfg.skill = ALL.find(s => cfg[s].grade); save(); drawSettings(); }
tap('grades', '[data-grade]', b => { const g = +b.dataset.grade; ALL.forEach(s => regrade(s, g)); settled(); refocus(`[data-grade="${g}"]`); });
$('sets').onchange = e => {
  const {set, f} = e.target.dataset, id = e.target.id, v = +e.target.value;
  if (f === 'grade' && !v && ALL.filter(s => cfg[s].grade).length < 2) { drawSettings(); $(id).focus(); $('setNote').textContent = 'At least one exercise has to stay on.'; return; }
  $('setNote').textContent = ''; cfg[set][f] = v; settled(); $(id).focus();
};
$('copy').onclick = async () => {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  $('code').value = code;
  try { await navigator.clipboard.writeText(code); $('backNote').textContent = 'Copied. Paste it somewhere safe, such as an email to yourself.'; }
  catch { $('code').select(); $('backNote').textContent = 'The code is in the box. Select it and copy it.'; }
};
$('restore').onclick = () => {
  try {
    const c = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));
    if (!c || !c.add || !c.puzzles) throw 0;
    const e = cfg.epoch; cfg = tidy(c); cfg.epoch = e + 1; save(); VIEWS.adults(); $('code').value = ''; $('backNote').textContent = 'Progress restored.';
  } catch { $('backNote').textContent = 'That code did not work. Paste the whole code into the box and try again.'; }
};
$('wipe').onclick = () => {
  const b = $('wipe');
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; $('backNote').textContent = 'This erases puzzles, racers and results, and cannot be undone. Difficulty settings are kept.'; return; }
  const keep = Object.fromEntries(ALL.map(s => [s, cfg[s]])), e = cfg.epoch;
  cfg = tidy({...keep, epoch: e + 1}); save(); VIEWS.adults(); $('backNote').textContent = 'Progress erased.';
};
