'use strict';
// Two-week amounts count twice a month, as the site owner chose.
function budgetTotals(v) {
    const r = {
        cards: v.cards.reduce((a, b) => a + b, 0), car: v.car, student: v.stu,
        home: v.kind ? v.home : 0, utilities: v.wat + v.ele + v.tra,
        insurance: v.auto + (v.kind === 'mortgage' ? v.hins : 0),
        living: (v.gro + v.gas + v.dis) * 2, media: v.tel + v.tv, loans: v.ccp + v.cp + v.sp, saved: v.sav * 2,
        twoWeeks: v.gro + v.gas + v.dis + v.sav, monthBox: v.tel + v.tv + v.auto + v.ccp + v.cp + v.sp,
        rentPaid: v.kind === 'rent' ? v.home * 12 * v.yrs : 0
    };
    r.debt = r.cards + r.car + r.student;
    r.cost = r.home + r.utilities + r.insurance + r.living + r.media + r.loans;
    return r;
}
