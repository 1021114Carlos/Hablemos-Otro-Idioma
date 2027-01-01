'use strict';
const el = id => document.getElementById(id);
const COLORS = ['#1f4e9c', '#00a36c', '#ff8c00'];
const money = n => isFinite(n) ? (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US') : '—';
const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const pick2 = pair => pair[window.siteLang === 'en' ? 0 : 1];
const labels = [];

for (const group in FIELDS) for (const [id, value, name, help, options] of FIELDS[group]) {
    const label = document.createElement('label'), title = document.createElement('span');
    const input = document.createElement(options ? 'select' : 'input'), note = document.createElement('small');
    input.id = id;
    if (options) options.forEach((o, i) => input.add(new Option(o[0], i)));
    else { input.type = id === 'wy' ? 'range' : 'number'; input.step = id === 'wy' ? 1 : 'any'; if (id === 'wy') { input.min = 1; input.max = 1200; } }
    input.value = value;
    label.append(title, input, note);
    el(id === 'wy' ? 'wdbox' : group).append(label);
    labels.push({ title, note, input, name, help, options });
}

function calc() {
    const W = WORDS[window.siteLang === 'en' ? 'en' : 'es'];
    const slider = el('wy'), months = (Math.round(+el('T').value) || 1) * 12, atEnd = +slider.value >= +slider.max;
    slider.max = months; if (atEnd) slider.value = months;
    labels.forEach(l => {
        l.title.textContent = pick2(l.name); l.note.textContent = l.help ? pick2(l.help) : '';
        if (l.options) [...(l.input.options || [])].forEach((o, i) => o.textContent = pick2(l.options[i]));
    });
    const p = {};
    for (const group in FIELDS) for (const [id] of FIELDS[group]) p[id] = parseFloat(el(id).value);
    const bad = Object.values(p).some(x => !isFinite(x)) || p.T < 1 || p.T > 70 || p.inf <= -100 || p.r <= -100
        || ['X','S','er','to','tc','sp','com','load','red','adv','tax','inc','pen','pf'].some(k => p[k] < 0)
        || p.load + p.sp / 2 >= 100 || p.tax > 100 || p.inc > 100 || p.pen > 100;
    if (bad) { el('story').textContent = W.bad; ['sum','chart','wd'].forEach(i => el(i).innerHTML = ''); el('warn').hidden = true; return; }

    const years = p.T = Math.round(p.T), c = solve(p), goal = p.X * Math.pow(1 + p.inf / 100, years);
    const zero = { er:0, to:0, sp:0, com:0, load:0, red:0, adv:0, acct:0, pf:0 };
    const at = y => {
        const q = { ...p, T: y }, r = end(c, q), put = r.put + p.S, free = end(c, { ...q, ...zero }).n;
        return { put, keep: r.n, growth: r.n - put, cost: Math.max(0, free - r.n) };
    };
    const h = []; for (let y = 1; y <= years; y++) h.push(at(y));
    const m = Math.max(1, Math.min(Math.round(p.wy), years * 12)), early = m < years * 12, e = at(m / 12), pick = Math.ceil(m / 12);
    const when = m < 12 ? W.when(m, true) : W.when(+(m / 12).toFixed(1), false);

    const saved = Math.round(e.put), keep = Math.round(e.keep), costs = Math.round(e.cost);
    el('sum').innerHTML = row(W.saved, money(saved)) + row(W.grew, money(keep + costs)) + row(W.minus, money(-costs))
        + row(`<b>${W.keep}</b>`, `<b>${money(keep)}</b>`) + row(W.made, money(keep - saved));

    el('story').innerHTML = early
        ? (e.put == 0 ? W.nothing(when) : W.early(when, money(keep + costs), money(keep), money(e.keep / Math.pow(1 + p.inf / 100, m / 12))))
        : c === 0 ? W.enough(years, money(p.X)) : W.plan(years, money(p.X), money(keep + costs), money(c));

    const parts = x => [Math.min(x.put, x.keep), Math.max(0, x.growth), x.cost];
    const top = Math.max(goal, ...h.map(x => parts(x).reduce((a, b) => a + b))) * 1.05 || 1, w = 600 / years, H = v => v / top * 240;
    const bars = h.map((full, i) => {
        let base = 240;
        return `<g opacity="${i < pick ? 1 : .2}">` + parts(i == pick - 1 ? e : full).map((v, k) => {
            base -= H(v); return `<rect x="${i * w + w * .1}" y="${base}" width="${w * .8}" height="${H(v)}" fill="${COLORS[k]}"/>`;
        }).join('') + '</g>';
    }).join('');
    el('chart').innerHTML = [W.saved, W.growth, W.costs].map((t, k) => `<span style="display:inline-block;margin-right:14px"><span style="display:inline-block;width:12px;height:12px;margin-right:6px;background:${COLORS[k]}"></span>${t}</span>`).join('')
        + `<svg viewBox="0 0 600 240" style="width:100%" role="img" aria-label="${W.saved}, ${W.growth}, ${W.costs}">${bars}<line x1="0" x2="600" y1="${240 - H(goal)}" y2="${240 - H(goal)}" stroke="#101827" stroke-width="2" stroke-dasharray="6 5"/></svg><div style="display:flex;justify-content:space-between"><span>${W.year} 1</span><span>${W.year} ${years}</span></div>`;

    labels[labels.length - 1].note.textContent = W.from(when);
    el('wd').textContent = W.wd(money(e.keep), money(e.cost));
    el('warn').hidden = m >= 12;
    el('warn').textContent = W.warn;
}

document.querySelectorAll('[data-p]').forEach(button => button.onclick = () => {
    const preset = PRESETS[button.dataset.p];
    for (const k in preset) el(k).value = preset[k];
    calc();
});
document.querySelector('.finance-page').addEventListener('input', calc);
document.addEventListener('languagechange', calc);
