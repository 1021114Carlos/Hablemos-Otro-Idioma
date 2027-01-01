'use strict';
const $a = { amount: true };
field('cc0', 'count', ['How many credit cards do you have?', '¿Cuántas tarjetas de crédito tienes?']);
const F = (where, list) => list.forEach(([id, en, sp]) => field(where, id, [en, sp], $a));
F('debt', [['car', 'Total car debt ($)', 'Deuda total del auto ($)'], ['stu', 'Total student loan debt ($)', 'Deuda total de estudios ($)']]);
F('two', [['gro', 'Groceries ($)', 'Comida del supermercado ($)'], ['gas', 'Gas ($)', 'Gasolina ($)'], ['dis', 'Discretionary spending ($)', 'Gastos no esenciales ($)'], ['sav', 'Savings ($)', 'Ahorro ($)']]);
F('month', [['tel', 'Telephone ($)', 'Teléfono ($)'], ['tv', 'TV and streaming ($)', 'TV y streaming ($)'], ['auto', 'Auto insurance ($)', 'Seguro de auto ($)'], ['ccp', 'Credit card payments ($)', 'Pagos de tarjetas ($)'], ['cp', 'Car payment ($)', 'Pago del auto ($)'], ['sp', 'Student loan payment ($)', 'Pago del préstamo estudiantil ($)']]);
F('util', [['wat', 'Water ($)', 'Agua ($)'], ['ele', 'Electricity ($)', 'Electricidad ($)'], ['tra', 'Trash ($)', 'Basura ($)']]);
F('house', [['home', 'Monthly payment ($)', 'Pago mensual ($)']]);
field('house', 'hins', ['Home insurance, monthly ($)', 'Seguro de casa, mensual ($)'], { amount: true, help: ['Enter 0 if your mortgage payment already includes it.', 'Escribe 0 si tu pago de hipoteca ya lo incluye.'] });
field('house', 'yrs', ['Years living there', 'Años viviendo allí']);
const IDS = ['car', 'stu', 'gro', 'gas', 'dis', 'sav', 'tel', 'tv', 'auto', 'ccp', 'cp', 'sp', 'wat', 'ele', 'tra', 'home', 'hins', 'yrs'];
function cards() {
    const list = el('cards'), n = Math.min(20, Math.floor(value('count')));
    while (list.children.length > n) list.lastChild.remove();
    while (list.children.length < n) { const k = list.children.length + 1; field('cards', 'card' + k, [`Card ${k} ($)`, `Tarjeta ${k} ($)`], $a); }
}
function bars(title, rows) {
    const top = Math.max(1, ...rows.map(r => r[1]));
    return `<p><b>${title}</b></p>` + rows.map(([n, v, c]) => line(n, money(v)) + `<div class="bar" style="width:${v / top * 100}%;background:${c}"></div>`).join('');
}
function calc() {
    cards();
    const v = { kind: el('kind').value, cards: [...el('cards').querySelectorAll('input')].map(i => value(i.id)) };
    IDS.forEach(id => v[id] = value(id));
    el('l_home').hidden = !v.kind; el('l_hins').hidden = v.kind !== 'mortgage'; el('l_yrs').hidden = el('rent').hidden = v.kind !== 'rent';
    const r = budgetTotals(v), B = '#1f4e9c', O = '#ff8c00';
    for (const [id, n] of [['tc', r.cards], ['tcs', r.car + r.student], ['tbw', r.twoWeeks], ['tmp', r.monthBox], ['tu', r.utilities], ['tr', r.rentPaid]]) el(id).textContent = money(n);
    el('out').innerHTML = bars(T('What you owe', 'Lo que debes'), [[T('Credit card debt', 'Deuda de tarjetas'), r.cards, B], [T('Car debt', 'Deuda del auto'), r.car, B], [T('Student loan debt', 'Deuda de estudios'), r.student, B]])
        + line(T('Total debt', 'Deuda total'), money(r.debt), 'res')
        + bars(T('Where your money goes each month', 'A dónde va tu dinero cada mes'), [[T('Rent or mortgage', 'Alquiler o hipoteca'), r.home, O], [T('Utilities', 'Servicios'), r.utilities, O], [T('Auto and home insurance', 'Seguro de auto y casa'), r.insurance, O], [T('Groceries, gas, discretionary', 'Comida, gasolina, no esenciales'), r.living, O], [T('Phone, TV, streaming', 'Teléfono, TV, streaming'), r.media, O], [T('Loan and card payments', 'Pagos de préstamos y tarjetas'), r.loans, O], [T('Saved', 'Ahorrado'), r.saved, '#00a36c']])
        + line(T('Total monthly cost', 'Costo mensual total'), money(r.cost), 'res') + line(T('Total saved each month', 'Total ahorrado cada mes'), money(r.saved), 'res');
}
start(calc);
