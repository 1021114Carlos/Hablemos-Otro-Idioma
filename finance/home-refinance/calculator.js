'use strict';
const $a = { amount: true };
field('keep', 'bal', ['What you still owe ($)', 'Lo que todavía debes ($)'], $a);
field('keep', 'rate', ['Interest rate, %', 'Tasa de interés, %']);
field('keep', 'left', ['Years left', 'Años restantes']);
field('keep', 'stay', ['How long will you stay? (years)', '¿Cuánto tiempo te quedarás? (años)'], { help: ['Until you expect to sell or refinance again.', 'Hasta que pienses vender o refinanciar otra vez.'] });
field('new', 'nr', ['New interest rate, %', 'Nueva tasa de interés, %']);
field('new', 'ny', ['New loan length, years', 'Duración del préstamo nuevo, años']);
field('new', 'fee', ['Closing costs ($)', 'Costos de cierre ($)'], { amount: true, help: ['One-time fees to set up the new loan, such as appraisal and title.', 'Cargos únicos del préstamo nuevo, como avalúo y título.'] });
field('new', 'roll', ['How will you pay the closing costs?', '¿Cómo pagarás los costos de cierre?'], { choices: [['0', 'Up front', 'Al inicio'], ['1', 'Added to the loan', 'Sumados al préstamo']] });
field('new', 'pen', ['Early payoff penalty ($)', 'Multa por pago anticipado ($)'], $a);
const saves = s => s >= 0 ? T('Refinancing saves you', 'Refinanciar te ahorra') : T('Refinancing costs you more', 'Refinanciar te cuesta de más');
function calc() {
    let { p, message } = read(['bal', 'rate', 'left', 'nr', 'ny'], ['fee', 'pen', 'stay']);
    if (p && (!p.bal || p.left < 1 / 12 || p.ny < 1 / 12 || p.left > 50 || p.ny > 50 || p.stay > 50)) { p = null; message = T('The balance must be above 0 and years no more than 50.', 'El saldo debe ser mayor que 0 y los años 50 como máximo.'); }
    if (!p) { el('out').innerHTML = `<section><p id="story">${message}</p></section>`; return; }
    p.roll = el('roll').value === '1';
    const r = homeCompare(p), d = r.saving, s = r.t1 - r.t2;
    let html = box(T('1. Each month', '1. Cada mes'), line(T('You pay now', 'Ahora pagas'), money(r.m1)) + line(T('You would pay after refinancing', 'Pagarías al refinanciar'), money(r.m2)) + line(d >= 0 ? T('You save each month', 'Ahorras cada mes') : T('You pay this much more each month', 'Pagas esto de más cada mes'), money(Math.abs(d)), 'res'));
    const q = t => `<p>${t}</p>`;
    html += box(T('2. Closing costs', '2. Costos de cierre'), !r.cost ? q(T('There are no closing costs.', 'No hay costos de cierre.'))
        : p.roll ? q(T(`${money(r.cost)} is added to your new loan. You pay nothing now, but you pay interest on it. This is included in the totals.`, `Se suman ${money(r.cost)} al préstamo nuevo. No pagas nada ahora, pero pagas intereses sobre esa cantidad. Ya está incluido en los totales.`))
        : r.recover ? line(T('You pay once', 'Pagas una vez'), money(r.upfront)) + line(T('You get back each month', 'Recuperas cada mes'), money(d)) + line(T('All of it is back after', 'Lo recuperas todo en'), span(r.recover), 'res')
        : q(T('Your monthly payment does not go down, so it does not pay these costs back.', 'Tu pago mensual no baja, así que no recupera estos costos.')));
    html += box(T('3. Over the whole loan', '3. Durante todo el préstamo'), line(T(`Total if you keep your loan (${p.left} years)`, `Total si mantienes tu préstamo (${p.left} años)`), money(r.t1)) + line(T(`Total if you refinance (${p.ny} years)`, `Total si refinancias (${p.ny} años)`), money(r.t2)) + line(saves(s), money(Math.abs(s)), 'res'));
    if (r.stayKeep) {
        const k = r.stayKeep, n = r.stayNew, x = k.total - n.total;
        const side = (title, o, extra) => `<p><b>${title}</b></p>` + line(T('Payments made', 'Pagos hechos'), money(o.paid)) + line(T('Plus what you still owe', 'Más lo que aún debes'), money(o.owe)) + (extra ? line(T('Plus closing costs paid up front', 'Más costos pagados al inicio'), money(extra)) : '') + line(T('Total', 'Total'), money(o.total), 'res');
        html += box(T(`4. If you stay ${p.stay} years`, `4. Si te quedas ${p.stay} años`), side(T('Keep your loan', 'Mantener tu préstamo'), k, 0) + side(T('Refinance', 'Refinanciar'), n, r.upfront) + line(saves(x), money(Math.abs(x)), 'res'));
    } else html += box(T('4. If you sell early', '4. Si vendes antes'), q(T('Enter how long you will stay to see this result.', 'Escribe cuánto tiempo te quedarás para ver este resultado.')));
    el('out').innerHTML = html;
}
start(calc);
