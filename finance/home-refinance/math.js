'use strict';
function payment(balance, rate, months) {
    const q = rate / 1200;
    return q ? balance * q / (1 - Math.pow(1 + q, -months)) : balance / months;
}
function owedAfter(balance, rate, months, k) {
    if (k >= months) return 0;
    const q = rate / 1200, m = payment(balance, rate, months);
    return q ? balance * Math.pow(1 + q, k) - m * (Math.pow(1 + q, k) - 1) / q : balance - m * k;
}
function homeCompare(p) {
    const cost = Math.round(p.fee + p.pen), upfront = p.roll ? 0 : cost, loan = p.bal + (p.roll ? cost : 0);
    const n1 = Math.round(p.left * 12), n2 = Math.round(p.ny * 12);
    const a = payment(p.bal, p.rate, n1), b = payment(loan, p.nr, n2);
    const m1 = Math.round(a), m2 = Math.round(b), saving = m1 - m2;
    const out = { m1, m2, saving, cost, upfront, t1: Math.round(a * n1), t2: Math.round(b * n2) + upfront,
        recover: upfront && saving > 0 ? Math.ceil(upfront / saving) : null };
    if (p.stay > 0) {
        const k = Math.round(p.stay * 12), at = (pay, bal, rate, n, extra) => {
            const paid = Math.round(pay * Math.min(k, n)), owe = Math.round(owedAfter(bal, rate, n, k));
            return { paid, owe, total: paid + owe + extra };
        };
        out.stayKeep = at(a, p.bal, p.rate, n1, 0);
        out.stayNew = at(b, loan, p.nr, n2, upfront);
    }
    return out;
}
