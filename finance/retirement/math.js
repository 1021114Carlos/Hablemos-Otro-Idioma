'use strict';
// Retirement math. Deposits are made at the end of each year.
function simulate(deposit, p) {
    const months = Math.round(p.T * 12), taxed = p.acct === 1, t = p.tax / 100, half = p.sp / 200;
    const growth = Math.pow(1 + p.r / 100, 1 / 12) - 1, drag = (p.er + p.adv + p.to * p.tc / 100) / 1200;
    let v = p.S, basis = p.S, put = 0;
    const added = [];
    for (let i = 0; i < months; i++) {
        const k = i % 12 === 11 ? deposit : 0;
        const net = k ? Math.max(0, k * (1 - p.load / 100 - half) - p.com) : 0;
        added.push(net);
        v *= (1 + growth) * (1 - drag);
        put += k; v += net; basis += k;
        if (taxed) { const gain = Math.min(1, p.to / 1200) * Math.max(0, v - basis); v -= gain * t; basis += gain * (1 - t); }
    }
    let n = Math.max(0, v - v * (half + p.red / 100) - (v > 0 ? p.com : 0));
    const early = months / 12 < p.pf ? p.pen / 100 : 0, inc = p.inc / 100;
    let due = 0;
    if (taxed) {
        const factor = (1 + growth) * (1 - drag), gain = Math.max(0, n - basis);
        let short = 0;
        for (let j = 1; j <= Math.min(12, months); j++) short += added[months - j] * (Math.pow(factor, j - 1) - 1);
        short = Math.min(gain, Math.max(0, short));
        due = short * inc + (gain - short) * t;
    } else if (p.acct === 2) due = n * Math.min(1, inc + early);
    else if (early) due = Math.max(0, n - basis) * Math.min(1, inc + early);
    return { net: n - due, put };
}
const target = p => p.X * Math.pow(1 + p.inf / 100, p.T);
function yearlyDeposit(p) {
    const goal = target(p);
    if (simulate(0, p).net >= goal) return 0;
    let lo = 0, hi = 100;
    while (simulate(hi, p).net < goal) { hi *= 2; if (hi > 1e12) return NaN; }
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (simulate(mid, p).net < goal) lo = mid; else hi = mid; }
    return hi;
}
function outcome(deposit, p, years) {
    const q = { ...p, T: years }, r = simulate(deposit, q), put = r.put + p.S;
    const free = simulate(deposit, { ...q, er: 0, to: 0, sp: 0, com: 0, load: 0, red: 0, adv: 0, acct: 0, pf: 0 }).net;
    return { put, keep: r.net, cost: Math.max(0, free - r.net) };
}
