/* DawaBench-24 runner — run: node bench/run-bench.js
 * Writes bench/results.json and prints the score. */
'use strict';
var fs = require('fs');
var path = require('path');
var E = require('../engine.js');
var D = require('../data.js');

var rows = D.BENCH.map(function (c) {
  var a = E.assess(c.med, D.BENCH_TODAY);
  var pass = a.status === c.expect.status;
  if (pass && c.expect.leftover !== undefined) pass = a.leftover === c.expect.leftover;
  if (pass && c.expect.daysToFinish !== undefined) pass = a.daysToFinish === c.expect.daysToFinish;
  return {
    id: c.id,
    med: c.med,
    expected: c.expect,
    got: { status: a.status, leftover: a.leftover, daysToFinish: a.daysToFinish },
    pass: pass
  };
});

var passed = rows.filter(function (r) { return r.pass; }).length;
var out = {
  bench: 'DawaBench-24',
  today: D.BENCH_TODAY,
  passed: passed,
  total: rows.length,
  rows: rows
};
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(out, null, 2) + '\n');
rows.forEach(function (r) {
  if (!r.pass) console.log('MISS ' + r.id + ': expected ' + JSON.stringify(r.expected) + ', got ' + JSON.stringify(r.got));
});
console.log('DawaBench-24: ' + passed + '/' + rows.length + ' passed');
process.exit(passed === rows.length ? 0 : 1);
