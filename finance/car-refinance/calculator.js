'use strict';
// The math only: no screen code here.
function payment(balance, yearlyRate, months) {
    const r = yearlyRate / 1200;
    return r === 0 ? balance / months : balance * r / (1 - Math.pow(1 + r, -months));
}
function compare(p) {
    const side = (rate, months, fees) => {
        const monthly = payment(p.owed, rate, months), total = monthly * months + fees;
        return { monthly, months, fees, total, interest: monthly * months - p.owed };
    };
    return { keep: side(p.rate, p.left, 0), refi: side(p.newRate, p.newMonths, p.fees + p.penalty) };
}
