/*
 * DawaCheck data.
 *
 * SAMPLE_BOX is a labelled sample: one household medicine box, the
 * way it might sit in a drawer. Names and dates are written the way
 * strips are printed. It is not anyone's real prescription.
 *
 * BENCH is DawaBench-24: 24 boxes with a fixed "today"
 * (2026-11-28) and the outcome a careful person would reach by
 * counting days on a calendar. The expected values below were
 * worked out by hand from the calendar, not copied from the
 * engine's output.
 */
(function (root) {
  'use strict';

  var SAMPLE_BOX = [
    { name: 'Metformin 500 mg', qty: 40, dosePerDay: 2, expiry: '2026-10-31' },
    { name: 'Aspirin 75 mg', qty: 100, dosePerDay: 1, expiry: '2026-12-05' },
    { name: 'Vitamin D3 1000 IU', qty: 60, dosePerDay: 1, expiry: '2026-12-15' },
    { name: 'Amlodipine 5 mg', qty: 90, dosePerDay: 1, expiry: '2027-02-28' },
    { name: 'Cetirizine 10 mg', qty: 20, dosePerDay: 1, expiry: '2027-06-30' },
    { name: 'Omeprazole 20 mg', qty: 28, dosePerDay: 1, expiry: null },
    { name: 'Paracetamol 650 mg', qty: 16, dosePerDay: 0, expiry: '2027-01-31' }
  ];

  var BENCH_TODAY = '2026-11-28';

  // expect: {status} plus leftover / daysToFinish where they apply.
  var BENCH = [
    { id: 'B01', med: { name: 'B01', qty: 30, dosePerDay: 1, expiry: '2026-12-28' }, expect: { status: 'ok', daysToFinish: 30 } },
    { id: 'B02', med: { name: 'B02', qty: 31, dosePerDay: 1, expiry: '2026-12-28' }, expect: { status: 'ok', daysToFinish: 31 } },
    { id: 'B03', med: { name: 'B03', qty: 32, dosePerDay: 1, expiry: '2026-12-28' }, expect: { status: 'expires-first', leftover: 1 } },
    { id: 'B04', med: { name: 'B04', qty: 10, dosePerDay: 2, expiry: '2026-11-27' }, expect: { status: 'expired' } },
    { id: 'B05', med: { name: 'B05', qty: 10, dosePerDay: 2, expiry: '2025-01-01' }, expect: { status: 'expired' } },
    { id: 'B06', med: { name: 'B06', qty: 5, dosePerDay: 1, expiry: '2026-11-28' }, expect: { status: 'expires-first', leftover: 4 } },
    { id: 'B07', med: { name: 'B07', qty: 1, dosePerDay: 1, expiry: '2026-11-28' }, expect: { status: 'ok', daysToFinish: 1 } },
    { id: 'B08', med: { name: 'B08', qty: 20, dosePerDay: 1, expiry: null }, expect: { status: 'no-expiry' } },
    { id: 'B09', med: { name: 'B09', qty: 20, dosePerDay: 0, expiry: '2027-01-01' }, expect: { status: 'no-dose' } },
    { id: 'B10', med: { name: 'B10', qty: 0, dosePerDay: 1, expiry: '2027-01-01' }, expect: { status: 'empty' } },
    { id: 'B11', med: { name: 'B11', qty: 60, dosePerDay: 2, expiry: '2027-03-31' }, expect: { status: 'ok', daysToFinish: 30 } },
    { id: 'B12', med: { name: 'B12', qty: 100, dosePerDay: 3, expiry: '2026-12-10' }, expect: { status: 'expires-first', leftover: 61 } },
    { id: 'B13', med: { name: 'B13', qty: 14, dosePerDay: 0.5, expiry: '2026-12-26' }, expect: { status: 'ok', daysToFinish: 28 } },
    { id: 'B14', med: { name: 'B14', qty: 15, dosePerDay: 0.5, expiry: '2026-12-26' }, expect: { status: 'expires-first', leftover: 0.5 } },
    { id: 'B15', med: { name: 'B15', qty: 90, dosePerDay: 1, expiry: '2027-02-28' }, expect: { status: 'ok', daysToFinish: 90 } },
    { id: 'B16', med: { name: 'B16', qty: 94, dosePerDay: 1, expiry: '2027-02-28' }, expect: { status: 'expires-first', leftover: 1 } },
    { id: 'B17', med: { name: 'B17', qty: 7, dosePerDay: 7, expiry: '2026-11-29' }, expect: { status: 'ok', daysToFinish: 1 } },
    { id: 'B18', med: { name: 'B18', qty: 8, dosePerDay: 7, expiry: '2026-11-28' }, expect: { status: 'expires-first', leftover: 1 } },
    { id: 'B19', med: { name: 'B19', qty: 365, dosePerDay: 1, expiry: '2027-11-28' }, expect: { status: 'ok', daysToFinish: 365 } },
    { id: 'B20', med: { name: 'B20', qty: 400, dosePerDay: 1, expiry: '2027-11-28' }, expect: { status: 'expires-first', leftover: 34 } },
    { id: 'B21', med: { name: 'B21', qty: 3, dosePerDay: 1, expiry: '2026-11-01' }, expect: { status: 'expired' } },
    { id: 'B22', med: { name: 'B22', qty: 50, dosePerDay: 5, expiry: '2026-12-08' }, expect: { status: 'ok', daysToFinish: 10 } },
    { id: 'B23', med: { name: 'B23', qty: 56, dosePerDay: 5, expiry: '2026-12-08' }, expect: { status: 'expires-first', leftover: 1 } },
    { id: 'B24', med: { name: 'B24', qty: 21, dosePerDay: 2, expiry: '2026-12-31' }, expect: { status: 'ok', daysToFinish: 11 } }
  ];

  var api = { SAMPLE_BOX: SAMPLE_BOX, BENCH: BENCH, BENCH_TODAY: BENCH_TODAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DawaData = api;
})(typeof window !== 'undefined' ? window : globalThis);
