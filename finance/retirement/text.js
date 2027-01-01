'use strict';
// Every label and sentence, in both languages: [English, Spanish].
const FIELDS = { goal: [
 ['X', 500000, ['Goal, in today’s money ($)', 'Meta, en dinero de hoy ($)']],
 ['T', 30, ['Years until you need it', 'Años hasta que lo necesites']],
 ['inf', 3, ['Inflation, % per year', 'Inflación, % anual']],
 ['r', 7, ['Expected return before costs, % per year', 'Rendimiento esperado antes de costos, % anual']],
 ['S', 0, ['Already saved ($)', 'Ya ahorrado ($)']]
], fund: [
 ['er', .05, ['Expense ratio, % per year', 'Ratio de gastos, % anual'], ['Yearly fund fee, taken from your balance.', 'Comisión anual del fondo, tomada de tu saldo.']],
 ['to', 5, ['Turnover ratio, % per year', 'Rotación de cartera, % anual'], ['How much of the fund is replaced each year.', 'Qué parte del fondo se reemplaza cada año.']],
 ['tc', .4, ['Cost of the fund’s own trading, %', 'Costo de transacciones del fondo, %']],
 ['sp', .03, ['Bid-ask spread, %', 'Diferencial compra-venta, %']],
 ['com', 0, ['Commission per trade ($)', 'Comisión por operación ($)']],
 ['load', 0, ['Purchase fee or front load, %', 'Comisión de compra, %']],
 ['red', 0, ['Exit fee, %', 'Comisión de salida, %']],
 ['adv', 0, ['Advisory fee, % per year', 'Comisión de asesoría, % anual']],
 ['acct', 1, ['Account type', 'Tipo de cuenta'], null, [['Tax-free withdrawals (Roth)', 'Retiros sin impuestos (Roth)'], ['Taxable account', 'Cuenta sujeta a impuestos'], ['Taxed on withdrawal (401(k), IRA)', 'Con impuestos al retirar (401(k), IRA)']]],
 ['tax', 15, ['Long-term capital gains tax, %', 'Impuesto a ganancias de largo plazo, %']],
 ['inc', 22, ['Income tax rate, %', 'Impuesto sobre la renta, %']],
 ['pen', 10, ['Early withdrawal penalty, %', 'Multa por retiro anticipado, %']],
 ['pf', 30, ['Years until penalty-free', 'Años hasta retirar sin multa']],
 ['wy', 1200, ['Move to see what happens if you withdraw early', 'Desliza para ver qué pasa si retiras antes']]
]};
const PRESETS = [{er:.05,to:5,sp:.03,com:0,load:0,red:0},{er:.1,to:5,sp:0,com:0,load:0,red:0},{er:.75,to:60,sp:0,com:0,load:0,red:0}];
const WORDS = {
 en: { saved:'Total you saved', grew:'Total your investment grew to', minus:'Minus total costs and taxes', keep:'Total you keep', made:'What you made from investing', growth:'Growth you keep', costs:'Costs and taxes', year:'Year', bad:'Fill every field with 0 or more. Years must be 1 to 70.',
  plan:(y,x,g,c)=>`To invest an amount that in ${y} years can buy what ${x} buys today, you need to have invested a total of ${g}.<br>You need to save ${c} every year on average, at the end of each year.`,
  enough:(y,x)=>`Your savings are already enough to buy, in ${y} years, what ${x} buys today.`,
  early:(w,g,k,v)=>`If you withdraw ${w} from today, you will have invested a total of ${g}. After costs and taxes you keep ${k}, which buys what ${v} buys today.`,
  nothing:w=>`Your first deposit is made at the end of year 1, so there is nothing to withdraw ${w} from today.`,
  when:(n,m)=>m?`${n} month${n==1?'':'s'}`:`${n} year${n==1?'':'s'}`, from:w=>`${w} from today`,
  wd:(k,c)=>`If you withdraw then: you keep ${k} and costs and taxes are ${c}.`,
  warn:'Warning: you would be withdrawing in less than a year. This can mean a higher tax rate or a penalty.' },
 es: { saved:'Total que ahorraste', grew:'Total al que creció tu inversión', minus:'Menos costos e impuestos', keep:'Total que conservas', made:'Lo que ganaste al invertir', growth:'Crecimiento que conservas', costs:'Costos e impuestos', year:'Año', bad:'Completa cada campo con 0 o más. Los años deben ser de 1 a 70.',
  plan:(y,x,g,c)=>`Para tener en ${y} años una cantidad que compre lo que ${x} compra hoy, necesitas haber invertido un total de ${g}.<br>Necesitas ahorrar en promedio ${c} cada año, al final de cada año.`,
  enough:(y,x)=>`Tus ahorros ya alcanzan para comprar, en ${y} años, lo que ${x} compra hoy.`,
  early:(w,g,k,v)=>`Si retiras dentro de ${w}, habrás invertido un total de ${g}. Después de costos e impuestos conservas ${k}, que compra lo que ${v} compra hoy.`,
  nothing:w=>`Tu primer depósito es al final del año 1, así que dentro de ${w} no hay nada que retirar.`,
  when:(n,m)=>m?`${n} ${n==1?'mes':'meses'}`:`${n} ${n==1?'año':'años'}`, from:w=>`dentro de ${w}`,
  wd:(k,c)=>`Si retiras entonces: conservas ${k} y los costos e impuestos son ${c}.`,
  warn:'Advertencia: estarías retirando en menos de un año. Esto puede implicar una tasa de impuesto más alta o una multa.' }
};
