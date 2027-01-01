'use strict';
function payment(balance, rate, months) {
    const q = rate / 1200;
    return q ? balance * q / (1 - Math.pow(1 + q, -months)) : balance / months;
}
function carCompare(p) {
    const side = (rate, months, fees) => {
        const m = payment(p.owed, rate, months), total = Math.round(m * months) + Math.round(fees);
        return { monthly: Math.round(m), fees: Math.round(fees), total, interest: total - Math.round(fees) - Math.round(p.owed) };
    };
    return { keep: side(p.rate, p.left, 0), refi: side(p.newRate, p.newMonths, p.fees + p.penalty) };
}
