'use strict';
const H = (en, sp) => ({ help: [en, sp] }), $a = { amount: true };
field('goal', 'X', ['Goal, in today’s money ($)', 'Meta, en dinero de hoy ($)'], $a);
field('goal', 'T', ['Years until you need it', 'Años hasta que lo necesites']);
field('goal', 'inf', ['Inflation, % per year', 'Inflación, % anual'], H('How fast prices rise.', 'Qué tan rápido suben los precios.'));
field('goal', 'r', ['Expected return before costs, % per year', 'Rendimiento esperado antes de costos, % anual']);
field('goal', 'S', ['Already saved ($)', 'Ya ahorrado ($)'], $a);
field('acc', 'acct', ['Account type', 'Tipo de cuenta'], { choices: [['1', 'Taxable account', 'Cuenta sujeta a impuestos'], ['0', 'Tax-free withdrawals (Roth)', 'Retiros sin impuestos (Roth)'], ['2', 'Taxed on withdrawal (401(k), IRA)', 'Con impuestos al retirar (401(k), IRA)']] });
field('tx', 'tax', ['Capital gains tax, %', 'Impuesto a ganancias, %']);
field('tx', 'inc', ['Income tax rate, %', 'Impuesto sobre la renta, %']);
field('tx', 'pen', ['Early penalty, %', 'Multa anticipada, %']);
field('tx', 'pf', ['Years until penalty-free', 'Años hasta retirar sin multa']);
field('fund', 'er', ['Expense ratio, % per year', 'Ratio de gastos, % anual'], H('The fund’s yearly fee, taken from your balance.', 'Comisión anual del fondo, tomada de tu saldo.'));
field('fund', 'to', ['Turnover ratio, % per year', 'Rotación de cartera, % anual'], H('How much of the fund is replaced each year.', 'Qué parte del fondo se reemplaza cada año.'));
field('fund', 'tc', ['Cost of the fund’s own trading, %', 'Costo de transacciones del fondo, %'], H('What the fund pays to trade. An estimate.', 'Lo que el fondo paga por operar. Es una estimación.'));
field('fund', 'sp', ['Bid-ask spread, %', 'Diferencial compra-venta, %'], H('Gap between the buying and selling price.', 'Diferencia entre el precio de compra y de venta.'));
field('fund', 'com', ['Commission per trade ($)', 'Comisión por operación ($)'], $a);
field('fund', 'load', ['Purchase fee or front load, %', 'Comisión de compra, %']);
field('fund', 'red', ['Exit fee, %', 'Comisión de salida, %']);
field('fund', 'adv', ['Advisory fee, % per year', 'Comisión de asesoría, % anual']);
const PRESETS = [{ er: .05, to: 5, sp: .03 }, { er: .1, to: 5, sp: 0 }, { er: .75, to: 60, sp: 0 }];
const COLORS = ['#1f4e9c', '#00a36c', '#ff8c00'];

function calc() {
    const acct = +el('acct').value;
    const need = ['X', 'T', 'inf', 'r'].concat(acct === 1 ? ['tax', 'inc'] : acct === 2 ? ['inc'] : []);
    const all = ['S', 'tax', 'inc', 'pen', 'pf', 'er', 'to', 'tc', 'sp', 'com', 'load', 'red', 'adv'].filter(id => !need.includes(id));
    let { p, message } = read(need, all, ['inf', 'r']);
    if (p && (p.T < 1 || p.T > 70 || p.inf <= -100 || p.r <= -98 || p.tax > 100 || p.inc > 100 || p.pen > 100 || p.load + p.sp / 2 >= 100)) { p = null; message = T('Check your numbers. Years must be 1 to 70 and rates no more than 100%.', 'Revisa tus números. Los años deben ser de 1 a 70 y las tasas de 100% como máximo.'); }
    const slider = el('wy');
    if (!p) { el('story').textContent = message; for (const i of ['low', 'sum', 'chart', 'wd', 'when']) el(i).innerHTML = ''; el('warn').hidden = true; return; }
    p.acct = acct; const years = p.T = Math.round(p.T);
    const months = years * 12, atEnd = +slider.value >= +slider.max;
    slider.max = months; if (atEnd) slider.value = months;
    const deposit = yearlyDeposit(p), goal = target(p);
    const history = []; for (let y = 1; y <= years; y++) history.push(outcome(deposit, p, y));
    const m = Math.max(1, Math.min(+slider.value, months)), early = m < months, now = outcome(deposit, p, m / 12), shown = Math.ceil(m / 12);
    const saved = Math.round(now.put), keep = Math.round(now.keep), cost = Math.round(now.cost), when = span(m);
    el('when').textContent = T(`${when} from today`, `dentro de ${when}`);
    el('story').innerHTML = early
        ? (now.put === 0 ? T(`Your first deposit is made at the end of year 1, so there is nothing to withdraw ${when} from today.`, `Tu primer depósito es al final del año 1, así que dentro de ${when} no hay nada que retirar.`)
            : T(`If you withdraw ${when} from today, you will have invested a total of ${money(keep + cost)}. After costs and taxes you keep ${money(keep)}.`, `Si retiras dentro de ${when}, habrás invertido un total de ${money(keep + cost)}. Después de costos e impuestos conservas ${money(keep)}.`))
        : deposit === 0 ? T(`Your savings are already enough to buy, in ${years} years, what ${money(p.X)} buys today.`, `Tus ahorros ya alcanzan para comprar, en ${years} años, lo que ${money(p.X)} compra hoy.`)
        : T(`To invest an amount that in ${years} years can buy what ${money(p.X)} buys today, you need to have invested a total of ${money(keep + cost)}.<br>You need to save ${money(deposit)} every year on average, at the end of each year.`, `Para tener en ${years} años una cantidad que compre lo que ${money(p.X)} compra hoy, necesitas haber invertido un total de ${money(keep + cost)}.<br>Necesitas ahorrar en promedio ${money(deposit)} cada año, al final de cada año.`);
    if (early || deposit === 0) el('low').innerHTML = '';
    else {
        const lower = { ...p, r: p.r - 2 };
        el('low').innerHTML = `<h2>${T('If returns are lower', 'Si el rendimiento es menor')}</h2>`
            + line(T(`Return of ${lower.r}% instead of ${p.r}%: save each year`, `Rendimiento de ${lower.r}% en vez de ${p.r}%: ahorra cada año`), money(yearlyDeposit(lower)))
            + line(T(`If you still save ${money(deposit)}, you keep`, `Si sigues ahorrando ${money(deposit)}, conservas`), money(simulate(deposit, lower).net))
            + line(T('Amount you need', 'Cantidad que necesitas'), money(goal));
    }
    el('sum').innerHTML = line(T('Total you saved', 'Total que ahorraste'), money(saved)) + line(T('Total your investment grew to', 'Total al que creció tu inversión'), money(keep + cost))
        + line(T('Minus total costs and taxes', 'Menos costos e impuestos'), money(-cost)) + line(T('Total you keep', 'Total que conservas'), money(keep), 'res') + line(T('What you made from investing', 'Lo que ganaste al invertir'), money(keep - saved));
    const parts = x => [Math.min(x.put, x.keep), Math.max(0, x.keep - x.put), x.cost];
    const top = Math.max(goal, ...history.map(x => parts(x).reduce((a, b) => a + b))) * 1.05 || 1, w = 600 / years, h = v => v / top * 240;
    const bars = history.map((full, i) => {
        let base = 240;
        return `<g opacity="${i < shown ? 1 : .2}">` + parts(i === shown - 1 ? now : full).map((v, k) => { base -= h(v); return `<rect x="${i * w + w * .1}" y="${base}" width="${w * .8}" height="${h(v)}" fill="${COLORS[k]}"/>`; }).join('') + '</g>';
    }).join('');
    const names = [T('Total you saved', 'Total que ahorraste'), T('Growth you keep', 'Crecimiento que conservas'), T('Costs and taxes', 'Costos e impuestos')];
    el('chart').innerHTML = '<div class="legend">' + names.map((n, k) => `<span><i style="background:${COLORS[k]}"></i>${n}</span>`).join('') + '</div>'
        + `<svg viewBox="0 0 600 240" style="width:100%" role="img" aria-label="${names.join(', ')}">${bars}<line x1="0" x2="600" y1="${240 - h(goal)}" y2="${240 - h(goal)}" stroke="#101827" stroke-width="2" stroke-dasharray="6 5"/></svg><div class="l"><span>${T('Year', 'Año')} 1</span><span>${T('Year', 'Año')} ${years}</span></div>`;
    el('wd').textContent = T(`If you withdraw then: you keep ${money(keep)} and costs and taxes are ${money(cost)}.`, `Si retiras entonces: conservas ${money(keep)} y los costos e impuestos son ${money(cost)}.`);
    el('warn').hidden = m >= 12;
    el('warn').textContent = T('Warning: you would be withdrawing in less than a year. This can mean a higher tax rate or a penalty.', 'Advertencia: estarías retirando en menos de un año. Esto puede implicar una tasa de impuesto más alta o una multa.');
}
document.querySelectorAll('[data-p]').forEach(button => button.addEventListener('click', () => {
    for (const [k, v] of Object.entries(PRESETS[button.dataset.p])) el(k).value = v;
    for (const k of ['com', 'load', 'red']) el(k).value = 0;
    calc();
}));
start(calc, () => { el('wy').value = el('wy').max; });
