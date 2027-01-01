'use strict';
const el = id => document.getElementById(id);
const COLORS = ['#2456b8', '#d93025', '#f5c400'];
const money = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
const lang = () => window.siteLang === 'en' ? 0 : 1;
const labels = [];

for (const group in FIELDS) for (const [id, value, name] of FIELDS[group]) {
    const label = document.createElement('label'), title = document.createElement('span'), input = document.createElement('input');
    input.id = id; input.type = 'number'; input.step = 'any'; input.min = 0; input.value = value;
    label.append(title, input);
    el(group).append(label);
    labels.push({ title, name });
}

function calc() {
    const W = WORDS[lang() ? 'es' : 'en'];
    labels.forEach(l => l.title.textContent = l.name[lang()]);
    const p = {};
    for (const group in FIELDS) for (const [id] of FIELDS[group]) p[id] = parseFloat(el(id).value);
    if (!Object.values(p).every(x => isFinite(x) && x >= 0) || p.owed <= 0 || [p.left, p.newMonths].some(m => !Number.isInteger(m) || m < 1 || m > 120)) {
        el('story').textContent = W.bad; el('chart').innerHTML = ''; return;
    }
    const { keep, refi } = compare(p);
    const saving = Math.round(keep.total - refi.total), change = Math.round(refi.monthly - keep.monthly);
    const verdict = saving > 0 ? W.save(money(saving)) : saving < 0 ? W.cost(money(saving)) : W.same;
    const note = change < 0 ? W.lower(money(change)) : change > 0 ? W.higher(money(change)) : W.level;
    el('story').textContent = `${verdict} ${note}`;

    const top = Math.max(keep.total, refi.total);
    const names = [W.owed, W.interest, W.fees];
    const bar = (title, s) => `<p style="margin:16px 0 4px"><b>${title}</b>: ${W.summary(money(s.monthly), money(s.total))}</p><div style="display:flex;height:28px">`
        + [p.owed, s.interest, s.fees].map((v, i) => `<div title="${names[i]}: ${money(v)}" style="width:${v / top * 100}%;background:${COLORS[i]}"></div>`).join('') + '</div>';
    el('chart').innerHTML = bar(W.keep, keep) + bar(W.refi, refi) + '<p style="margin-top:12px">'
        + names.map((n, i) => `<span style="display:inline-block;margin-right:14px"><span style="display:inline-block;width:12px;height:12px;margin-right:6px;background:${COLORS[i]}"></span>${n}</span>`).join('') + '</p>';
}

document.querySelector('.finance-page').addEventListener('input', calc);
document.addEventListener('languagechange', calc);
