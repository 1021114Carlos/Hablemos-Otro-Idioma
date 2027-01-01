'use strict';
// Every label and sentence: [English, Spanish].
const FIELDS = {
    current: [
        ['owed', 20000, ['What you still owe ($)', 'Lo que todavía debes ($)']],
        ['rate', 9, ['Interest rate, % per year', 'Tasa de interés, % anual']],
        ['left', 48, ['Months left', 'Meses restantes']]
    ],
    new: [
        ['newRate', 6, ['New interest rate, % per year', 'Nueva tasa de interés, % anual']],
        ['newMonths', 48, ['Number of months', 'Número de meses']],
        ['fees', 300, ['Fees for the new loan ($)', 'Comisiones del préstamo nuevo ($)']],
        ['penalty', 0, ['Penalty for paying off the old loan early ($)', 'Multa por pagar antes el préstamo actual ($)']]
    ]
};
const WORDS = {
    en: {
        keep: 'Keep current loan', summary: (m, t) => `${m} a month, ${t} in total`, refi: 'Refinance', monthly: 'Monthly payment', months: 'Months', interest: 'Interest', fees: 'Fees', total: 'Total still to pay', owed: 'What you owe',
        bad: 'Fill every field. The amount owed must be above 0, months from 1 to 120, and rates and fees 0 or more.',
        save: x => `Refinancing saves you ${x}.`, cost: x => `Refinancing costs you ${x} more.`, same: 'Both choices cost about the same.',
        lower: x => `Your monthly payment goes down by ${x}.`, higher: x => `Your monthly payment goes up by ${x}.`, level: 'Your monthly payment stays about the same.'
    },
    es: {
        keep: 'Mantener préstamo', summary: (m, t) => `${m} al mes, ${t} en total`, refi: 'Refinanciar', monthly: 'Pago mensual', months: 'Meses', interest: 'Intereses', fees: 'Comisiones', total: 'Total por pagar', owed: 'Lo que debes',
        bad: 'Completa cada campo. La deuda debe ser mayor que 0, los meses de 1 a 120, y las tasas y comisiones 0 o más.',
        save: x => `Refinanciar te ahorra ${x}.`, cost: x => `Refinanciar te cuesta ${x} más.`, same: 'Las dos opciones cuestan casi lo mismo.',
        lower: x => `Tu pago mensual baja ${x}.`, higher: x => `Tu pago mensual sube ${x}.`, level: 'Tu pago mensual queda casi igual.'
    }
};
