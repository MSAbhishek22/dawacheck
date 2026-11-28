/* DawaCheck engine tests — run: node tests/run-tests.js */
'use strict';
var E = require('../engine.js');

var passed = 0, failed = 0;
function eq(label, got, want) {
  if (got === want) { passed++; }
  else { failed++; console.log('FAIL ' + label + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }
}
function ok(label, cond) { eq(label, !!cond, true); }

var T = '2026-11-28';

// Date helpers
eq('parseDay basic', E.parseDay('2026-11-28') - E.parseDay('2026-11-27'), 1);
eq('parseDay rejects Feb 31', E.parseDay('2026-02-31'), null);
eq('parseDay rejects junk', E.parseDay('next Tuesday'), null);
eq('parseDay rejects empty', E.parseDay(''), null);
eq('formatDay roundtrip', E.formatDay(E.parseDay('2027-02-28')), '2027-02-28');
eq('leap day ok', E.formatDay(E.parseDay('2028-02-29')), '2028-02-29');

// Expiry month -> last day of month (how strips are printed)
eq('month 2026-12', E.expiryFromMonth('2026-12'), '2026-12-31');
eq('month 2027-02', E.expiryFromMonth('2027-02'), '2027-02-28');
eq('month 2028-02 leap', E.expiryFromMonth('2028-02'), '2028-02-29');
eq('month junk', E.expiryFromMonth('Dec 2026'), null);

// Statuses
eq('expired', E.assess({ name: 'x', qty: 10, dosePerDay: 1, expiry: '2026-11-01' }, T).status, 'expired');
eq('expired yesterday note', /1 day ago/.test(E.assess({ name: 'x', qty: 10, dosePerDay: 1, expiry: '2026-11-27' }, T).note), true);
eq('no-expiry', E.assess({ name: 'x', qty: 10, dosePerDay: 1, expiry: null }, T).status, 'no-expiry');
eq('unreadable expiry', E.assess({ name: 'x', qty: 10, dosePerDay: 1, expiry: 'soon' }, T).status, 'no-expiry');
eq('no-dose', E.assess({ name: 'x', qty: 10, dosePerDay: 0, expiry: '2027-01-01' }, T).status, 'no-dose');
eq('empty', E.assess({ name: 'x', qty: 0, dosePerDay: 1, expiry: '2027-01-01' }, T).status, 'empty');
eq('ok simple', E.assess({ name: 'x', qty: 10, dosePerDay: 1, expiry: '2027-01-01' }, T).status, 'ok');

// The core comparison: finishes exactly on the expiry date is ok;
// one tablet more is expires-first with leftover 1.
var exact = E.assess({ name: 'x', qty: 31, dosePerDay: 1, expiry: '2026-12-28' }, T);
eq('exact boundary ok', exact.status, 'ok');
eq('exact boundary finish', exact.finishDate, '2026-12-28');
var over = E.assess({ name: 'x', qty: 32, dosePerDay: 1, expiry: '2026-12-28' }, T);
eq('one over', over.status, 'expires-first');
eq('one over leftover', over.leftover, 1);

// Fractional dose (half a tablet a day)
var half = E.assess({ name: 'x', qty: 15, dosePerDay: 0.5, expiry: '2026-12-26' }, T);
eq('half dose leftover', half.leftover, 0.5);
eq('half dose finish days', E.assess({ name: 'x', qty: 14, dosePerDay: 0.5, expiry: '2026-12-26' }, T).daysToFinish, 28);

// planBox grouping + summary on the sample box
var D = require('../data.js');
var plan = E.planBox(D.SAMPLE_BOX, T);
eq('sample total', plan.summary.total, 7);
eq('sample expired count', plan.summary.expiredCount, 1);
eq('sample expired tablets', plan.summary.expiredTablets, 40);
eq('sample at-risk count', plan.summary.atRiskCount, 2);
eq('sample needs-info count', plan.summary.needsInfoCount, 2);
ok('useFirst sorted by expiry', plan.groups.useFirst[0].expiry <= plan.groups.useFirst[1].expiry);
eq('next expiry is the aspirin', plan.summary.nextExpiry, '2026-12-05');

console.log('tests: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
