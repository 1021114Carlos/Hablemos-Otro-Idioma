'use strict';
// deferred: if anything is left when the offer ends, all the earlier interest is charged.
function payOff(balance, { pay, apr, intro = apr, months = 0, annual = 0, deferred = false }) {
    let b = balance, interest = 0, fees = 0, waiting = 0, m = 0;
    while (b > 0.005 && m < 600) {
        if (annual && m % 12 === 0) { b += annual; fees += annual; }
        if (deferred && m === months) { b += waiting; interest += waiting; waiting = 0; }
        if (deferred && m < months) waiting += b * apr / 1200;
        const i = b * (m < months ? intro : apr) / 1200;
        interest += i; b += i;
        b -= Math.min(pay, b);
        m++;
    }
    return { interest: Math.round(interest), fees: Math.round(fees), months: m, done: b <= 0.005 };
}
function transferCompare(p) {
    const fee = p.pct || p.min ? Math.max(p.bal * p.pct / 100, p.min) : 0;
    const keep = payOff(p.bal, { pay: p.pay, apr: p.apr });
    const move = payOff(p.bal + fee, { pay: p.pay, apr: p.after, intro: p.intro, months: p.months, annual: p.ann, deferred: p.deferred });
    const balance = Math.round(p.bal), rounded = Math.round(fee);
    keep.fee = 0; move.fee = rounded;
    for (const s of [keep, move]) s.total = balance + s.fee + s.fees + s.interest;
    return { keep, move, balance, needed: balance + rounded, tooSmall: p.limit > 0 && p.bal + fee > p.limit };
}
