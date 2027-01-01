'use strict';
const $a = { amount: true };
field('both', 'bal', ['Balance you owe ($)', 'Saldo que debes ($)'], $a);
field('both', 'pay', ['Monthly payment ($)', 'Pago mensual ($)'], $a);
field('keep', 'apr', ['Interest rate (APR), %', 'Tasa de interés (APR), %'], { help: ['APR is the yearly price of borrowing, on your statement.', 'APR es el precio anual del crédito, en tu estado de cuenta.'] });
field('move', 'pct', ['Transfer fee, %', 'Comisión por transferencia, %'], { help: ['A share of the balance, charged to move it.', 'Un porcentaje del saldo que se cobra por moverlo.'] });
field('move', 'min', ['Minimum transfer fee ($)', 'Comisión mínima ($)'], $a);
field('move', 'intro', ['Introductory rate, %', 'Tasa de introducción, %'], { help: ['The temporary low rate. It may be 0.', 'La tasa baja temporal. Puede ser 0.'] });
field('move', 'months', ['Introductory period, months', 'Periodo de introducción, meses']);
field('move', 'after', ['Rate after that, %', 'Tasa después, %']);
field('move', 'ann', ['Yearly card fee ($)', 'Anualidad ($)'], $a);
field('move', 'limit', ['New card credit limit ($)', 'Límite de crédito de la tarjeta nueva ($)'], $a);
field('move', 'deferred', ['If you don’t pay it all in time', 'Si no pagas todo a tiempo'], { choices: [['0', 'Interest starts from then', 'El interés empieza desde entonces'], ['1', 'All earlier interest is charged', 'Se cobra todo el interés anterior']] });
function column(x, balance) {
    const v = n => x.done ? money(n) : '—';
    return line(T('Balance', 'Saldo'), money(balance)) + line(T('Plus transfer fee', 'Más comisión por transferencia'), money(x.fee)) + line(T('Plus yearly card fees', 'Más anualidades'), v(x.fees)) + line(T('Plus interest', 'Más intereses'), v(x.interest)) + line(T('Total you pay', 'Total que pagas'), v(x.total), 'res') + line(T('Time to pay off', 'Tiempo para pagar'), x.done ? span(x.months) : T('Never', 'Nunca'));
}
// Two bars, as in the car refinance calculator. They stay on screen, empty, until there are totals.
function bars(keep, move, balance) {
    const colors = ['#1f4e9c', '#ff8c00', '#00a36c'], names = [T('What you owe', 'Lo que debes'), T('Interest', 'Intereses'), T('Fees', 'Comisiones')];
    const shown = x => x && x.done, top = Math.max(1, ...[keep, move].filter(shown).map(x => x.total));
    const bar = (title, x) => `<p><b>${title}</b>${shown(x) ? ': ' + money(x.total) : ''}</p><div style="display:flex;height:28px;${shown(x) ? '' : 'border:2px solid #d9dee5;box-sizing:border-box'}">`
        + (shown(x) ? [balance, x.interest, x.fee + x.fees].map((v, i) => `<div style="width:${v / top * 100}%;min-width:${v > 0 ? 8 : 0}px;background:${colors[i]}"></div>`).join('') : '') + '</div>';
    el('bars').innerHTML = bar(T('Keep it on the same card', 'Dejarlo en la misma tarjeta'), keep) + bar(T('Transfer the balance', 'Transferir el saldo'), move)
        + `<p class="legend">${names.map((n, i) => `<span><i style="background:${colors[i]}"></i>${n}</span>`).join('')}</p>`;
}
function calc() {
    let { p, message } = read(['bal', 'pay', 'apr', 'pct', 'months', 'after'], ['intro', 'min', 'ann', 'limit']);
    if (p && (!p.bal || !p.pay)) { p = null; message = T('The balance and monthly payment must be above 0.', 'El saldo y el pago mensual deben ser mayores que 0.'); }
    if (!p) { el('ko').innerHTML = el('mo').innerHTML = ''; el('story').textContent = message; bars(); return; }
    p.deferred = el('deferred').value === '1';
    const { keep, move, balance, needed, tooSmall } = transferCompare(p), d = keep.total - move.total;
    el('ko').innerHTML = column(keep, balance);
    el('mo').innerHTML = tooSmall ? '' : column(move, balance);
    bars(keep, tooSmall ? null : move, balance);
    el('story').textContent = tooSmall ? T(`The new card’s limit is too low. You need at least ${money(needed)} to move the whole balance and the fee.`, `El límite de la tarjeta nueva es muy bajo. Necesitas al menos ${money(needed)} para mover todo el saldo y la comisión.`)
        : !keep.done && !move.done ? T('With this monthly payment, neither choice pays off the balance.', 'Con este pago mensual, ninguna opción termina de pagar el saldo.')
        : !keep.done ? T('Only the transfer pays off the balance with this monthly payment.', 'Con este pago mensual, solo la transferencia termina de pagar el saldo.')
        : !move.done ? T('Only keeping your card pays off the balance with this monthly payment.', 'Con este pago mensual, solo tu tarjeta actual termina de pagar el saldo.')
        : d > 0 ? T(`${money(keep.total)} − ${money(move.total)}: transferring saves you ${money(d)}.`, `${money(keep.total)} − ${money(move.total)}: transferir te ahorra ${money(d)}.`)
        : d < 0 ? T(`${money(move.total)} − ${money(keep.total)}: transferring costs you ${money(-d)} more.`, `${money(move.total)} − ${money(keep.total)}: transferir te cuesta ${money(-d)} más.`)
        : T('Both choices cost the same.', 'Las dos opciones cuestan lo mismo.');
}
start(calc);
