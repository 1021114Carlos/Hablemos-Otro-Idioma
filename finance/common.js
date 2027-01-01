'use strict';
// Screen helpers shared by every calculator.
const el = id => document.getElementById(id);
const es = () => window.siteLang !== 'en';
const T = (en, sp) => es() ? sp : en;
const money = n => (Math.round(n) < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const line = (a, b, cls = '') => `<div class="l ${cls}"><span>${a}</span><span>${b}</span></div>`;
const box = (title, html) => `<section><h2>${title}</h2>${html}</section>`;
function span(months) {
    const y = Math.floor(months / 12), m = months % 12;
    return [y ? `${y} ${y === 1 ? T('year', 'año') : T('years', 'años')}` : '', m ? `${m} ${m === 1 ? T('month', 'mes') : T('months', 'meses')}` : ''].filter(Boolean).join(' ') || T('0 months', '0 meses');
}
function text(tag, [en, sp]) {
    const node = document.createElement(tag);
    node.textContent = T(en, sp); node.dataset.en = en; node.dataset.es = sp;
    return node;
}
function field(where, id, name, { help, amount, choices } = {}) {
    const label = document.createElement('label');
    const input = document.createElement(choices ? 'select' : 'input');
    label.id = 'l_' + id; input.id = id;
    if (choices) choices.forEach(([value, ...words]) => { const o = text('option', words); o.value = value; input.append(o); });
    else { input.type = 'text'; input.inputMode = 'decimal'; input.autocomplete = 'off'; input.placeholder = '0'; if (amount) input.dataset.amount = '1'; }
    label.append(text('span', name), input);
    if (help) label.append(text('small', help));
    el(where).append(label);
}
// Empty box: null. Accepts 500,000 and also a decimal comma such as 6,5.
function parse(raw) {
    let s = raw.replace(/[$%\s]/g, '');
    if (s === '') return null;
    s = /^-?\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
    return Number(s);
}
const value = id => { const n = parse(el(id).value); return n > 0 ? n : 0; };
// Returns { p } when ready, or { message } explaining what is missing.
function read(required, optional = [], signed = []) {
    const p = {};
    for (const id of [...required, ...optional]) {
        const n = parse(el(id).value);
        if (n !== null && (!isFinite(n) || (n < 0 && !signed.includes(id)))) return { message: T('Check your numbers. Use digits only, with no negative amounts.', 'Revisa tus números. Usa solo cifras, sin cantidades negativas.') };
        p[id] = n;
    }
    if (required.some(id => p[id] === null)) return { message: T('Enter your numbers to see the result.', 'Escribe tus números para ver el resultado.') };
    for (const id of optional) p[id] ??= 0;
    return { p };
}
function start(calc, onClear = () => {}) {
    const bar = document.createElement('div');
    bar.className = 'toolbar';
    const clear = text('button', ['Clear all', 'Borrar todo']);
    clear.type = 'button'; clear.id = 'clear';
    bar.append(clear, text('small', ['Your numbers stay on your device. They are not sent anywhere.', 'Tus números se quedan en tu dispositivo. No se envían a ningún lado.']));
    document.querySelector('.finance-page h1').after(bar);
    clear.addEventListener('click', () => {
        document.querySelectorAll('.finance-page input:not([type=range])').forEach(i => i.value = '');
        document.querySelectorAll('.finance-page select').forEach(s => s.selectedIndex = 0);
        onClear(); calc();
    });
    const amounts = e => e.target.dataset && e.target.dataset.amount;
    document.addEventListener('focusin', e => { if (amounts(e)) e.target.value = e.target.value.replace(/,/g, ''); });
    document.addEventListener('focusout', e => { if (amounts(e)) { const n = parse(e.target.value); if (n !== null && isFinite(n)) e.target.value = n.toLocaleString('en-US'); } });
    document.addEventListener('input', calc);
    document.addEventListener('change', calc);
    document.addEventListener('languagechange', calc);
    calc();
}
