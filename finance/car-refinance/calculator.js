'use strict';
const $a = { amount: true };
field('current', 'owed', ['What you still owe ($)', 'Lo que todavía debes ($)'], $a);
field('current', 'rate', ['Interest rate, % per year', 'Tasa de interés, % anual'], { help: ['The yearly price of borrowing, on your statement.', 'El precio anual del préstamo, en tu estado de cuenta.'] });
field('current', 'left', ['Months left', 'Meses restantes']);
field('new', 'newRate', ['New interest rate, % per year', 'Nueva tasa de interés, % anual']);
field('new', 'newMonths', ['Number of months', 'Número de meses']);
field('new', 'fees', ['Fees for the new loan ($)', 'Comisiones del préstamo nuevo ($)'], $a);
field('new', 'penalty', ['Early payoff penalty ($)', 'Multa por pago anticipado ($)'], { amount: true, help: ['What your lender charges to pay off early.', 'Lo que cobra tu prestamista por pagar antes.'] });
const COLORS = ['#1f4e9c', '#ff8c00', '#00a36c'];
function calc() {
    let { p, message } = read(['owed', 'rate', 'left', 'newRate', 'newMonths'], ['fees', 'penalty']);
    if (p && (!p.owed || [p.left, p.newMonths].some(m => !Number.isInteger(m) || m < 1 || m > 120))) { p = null; message = T('The amount owed must be above 0 and months from 1 to 120.', 'La deuda debe ser mayor que 0 y los meses de 1 a 120.'); }
    if (!p) { el('out').innerHTML = `<section><p id="story">${message}</p></section>`; return; }
    const { keep, refi } = carCompare(p), d = keep.monthly - refi.monthly, s = keep.total - refi.total;
    const top = Math.max(keep.total, refi.total), names = [T('What you owe', 'Lo que debes'), T('Interest', 'Intereses'), T('Fees', 'Comisiones')];
    const bar = (title, x) => `<p><b>${title}</b>: ${money(x.total)}</p><div style="display:flex;height:28px">` + [p.owed, x.interest, x.fees].map((v, i) => `<div style="width:${v / top * 100}%;min-width:${v > 0 ? 8 : 0}px;background:${COLORS[i]}"></div>`).join('') + '</div>';
    el('out').innerHTML = box(T('1. Each month', '1. Cada mes'), line(T('You pay now', 'Ahora pagas'), money(keep.monthly)) + line(T('You would pay after refinancing', 'Pagarías al refinanciar'), money(refi.monthly)) + line(d >= 0 ? T('You save each month', 'Ahorras cada mes') : T('You pay this much more each month', 'Pagas esto de más cada mes'), money(Math.abs(d)), 'res'))
        + box(T('2. Over the whole loan', '2. Durante todo el préstamo'), line(T(`Total if you keep your loan (${p.left} months)`, `Total si mantienes tu préstamo (${p.left} meses)`), money(keep.total)) + line(T(`Total if you refinance (${p.newMonths} months, with fees)`, `Total si refinancias (${p.newMonths} meses, con comisiones)`), money(refi.total)) + line(s >= 0 ? T('Refinancing saves you', 'Refinanciar te ahorra') : T('Refinancing costs you more', 'Refinanciar te cuesta de más'), money(Math.abs(s)), 'res'))
        + `<section>${bar(T('Keep current loan', 'Mantener préstamo'), keep)}${bar(T('Refinance', 'Refinanciar'), refi)}<p class="legend">${names.map((n, i) => `<span><i style="background:${COLORS[i]}"></i>${n}</span>`).join('')}</p></section>`;
}
start(calc);
