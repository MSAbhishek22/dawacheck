/*
 * DawaCheck engine — plain date arithmetic, no model, no network.
 * The same file runs in the browser (window.DawaEngine) and in Node
 * (module.exports) so the bench and tests exercise the exact code
 * the page uses.
 *
 * One question per medicine: starting today, at the stated dose,
 * will this box be finished on or before the date printed on the
 * strip — and if not, how many tablets are left over when the
 * strip expires?
 *
 * Dates are handled as UTC day counts so results never depend on
 * the viewer's timezone.
 */
(function (root) {
  'use strict';

  var DAY = 86400000;

  function parseDay(str) {
    // 'YYYY-MM-DD' -> integer day count (UTC). Returns null if invalid.
    if (!str || typeof str !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (isNaN(t)) return null;
    var d = new Date(t);
    // Reject overflow dates like 2026-02-31.
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return Math.round(t / DAY);
  }

  function formatDay(dayCount) {
    var d = new Date(dayCount * DAY);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
  }

  function todayStr(now) {
    var d = now ? new Date(now) : new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  // Strips print expiry as month + year; the printed month runs to
  // its last day. 'YYYY-MM' -> 'YYYY-MM-DD' (last day of that month).
  function expiryFromMonth(yyyyMm) {
    if (!yyyyMm || typeof yyyyMm !== 'string') return null;
    var m = /^(\d{4})-(\d{2})$/.exec(yyyyMm.trim());
    if (!m) return null;
    var last = new Date(Date.UTC(+m[1], +m[2], 0)); // day 0 of next month
    return formatDay(Math.round(last.getTime() / DAY));
  }

  /*
   * assess(med, today) — med: {name, qty, dosePerDay, expiry}
   * qty = tablets in the box, dosePerDay = tablets taken per day
   * (may be fractional, e.g. 0.5), expiry = 'YYYY-MM-DD' or null.
   *
   * Returns one of:
   *   status 'expired'       expiry is before today
   *   status 'expires-first' box cannot be finished by the expiry
   *                          date; `leftover` tablets would remain
   *   status 'ok'            box finishes on or before expiry
   *   status 'no-expiry'     no expiry date recorded
   *   status 'no-dose'       no daily dose recorded (e.g. as-needed)
   *   status 'empty'         box has no tablets left
   */
  function assess(med, today) {
    var t = parseDay(today);
    var out = {
      name: med.name || '(unnamed)',
      qty: med.qty,
      dosePerDay: med.dosePerDay,
      expiry: med.expiry || null,
      status: null,
      daysToExpiry: null,
      daysToFinish: null,
      finishDate: null,
      leftover: 0,
      note: ''
    };

    if (med.qty === 0) {
      out.status = 'empty';
      out.note = 'The box is empty. Nothing left to plan.';
      return out;
    }
    if (!med.expiry) {
      out.status = 'no-expiry';
      out.note = 'No expiry date recorded. Check the strip and add it — without it, no plan is safe.';
      return out;
    }
    var e = parseDay(med.expiry);
    if (e === null) {
      out.status = 'no-expiry';
      out.note = 'The expiry date could not be read. Check the strip and enter it again.';
      return out;
    }
    out.daysToExpiry = e - t;

    if (out.daysToExpiry < 0) {
      out.status = 'expired';
      out.note = 'Expired ' + (-out.daysToExpiry) + (out.daysToExpiry === -1 ? ' day' : ' days') +
        ' ago. Set the whole box aside today — do not take from it.';
      return out;
    }
    if (!med.dosePerDay || med.dosePerDay <= 0) {
      out.status = 'no-dose';
      out.note = 'No daily dose recorded. DawaCheck plans daily medicines; as-needed medicines are only listed, not planned.';
      return out;
    }

    // Doses that can still be taken from today through the expiry
    // date, inclusive.
    var usableDays = out.daysToExpiry + 1;
    var usableDoses = med.dosePerDay * usableDays;
    out.daysToFinish = Math.ceil(med.qty / med.dosePerDay);
    out.finishDate = formatDay(t + out.daysToFinish - 1);

    if (med.qty <= usableDoses) {
      out.status = 'ok';
      out.note = 'Finishes on ' + out.finishDate + ', before the strip expires.';
    } else {
      out.status = 'expires-first';
      out.leftover = med.qty - usableDoses;
      out.note = 'Only ' + usableDoses + ' of ' + med.qty + ' tablets can be taken before the strip expires on ' +
        med.expiry + '. ' + out.leftover + ' will be left over — use this box first, or ask the pharmacy about returning it.';
    }
    return out;
  }

  /*
   * planBox(meds, today) — group assessments the way a caregiver
   * acts on them, most urgent first.
   */
  function planBox(meds, today) {
    var assessed = meds.map(function (m) { return assess(m, today); });
    function byExpiry(a, b) {
      var ea = a.expiry ? parseDay(a.expiry) : Infinity;
      var eb = b.expiry ? parseDay(b.expiry) : Infinity;
      return ea - eb;
    }
    var groups = {
      removeToday: assessed.filter(function (a) { return a.status === 'expired'; }).sort(byExpiry),
      useFirst: assessed.filter(function (a) { return a.status === 'expires-first'; }).sort(byExpiry),
      fine: assessed.filter(function (a) { return a.status === 'ok' || a.status === 'empty'; }).sort(byExpiry),
      needsInfo: assessed.filter(function (a) { return a.status === 'no-expiry' || a.status === 'no-dose'; })
    };
    var summary = {
      total: assessed.length,
      expiredCount: groups.removeToday.length,
      expiredTablets: groups.removeToday.reduce(function (s, a) { return s + (a.qty || 0); }, 0),
      atRiskCount: groups.useFirst.length,
      leftoverTablets: groups.useFirst.reduce(function (s, a) { return s + a.leftover; }, 0),
      needsInfoCount: groups.needsInfo.length,
      nextExpiry: null
    };
    var dated = assessed.filter(function (a) { return a.expiry && a.daysToExpiry !== null && a.daysToExpiry >= 0; }).sort(byExpiry);
    if (dated.length) summary.nextExpiry = dated[0].expiry;
    return { groups: groups, summary: summary, assessed: assessed };
  }

  var api = {
    parseDay: parseDay,
    formatDay: formatDay,
    todayStr: todayStr,
    expiryFromMonth: expiryFromMonth,
    assess: assess,
    planBox: planBox
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DawaEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
