/* DawaCheck — "The Pharmacy Counter" page logic.
 * The shelf, the box book, the plan and the bench all run on the
 * same engine.js the Node tests exercise. Presentation layer only:
 * engine.js and data.js are untouched. */
(function () {
  'use strict';
  var E = window.DawaEngine;
  var D = window.DawaData;

  function copyBox() {
    return D.SAMPLE_BOX.map(function (m) {
      return { name: m.name, qty: m.qty, dosePerDay: m.dosePerDay, expiry: m.expiry };
    });
  }
  var box = copyBox();
  var pickedName = null;

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── The shelf ─────────────────────────── */
  var BANDS = ['band-a', 'band-b', 'band-c', 'band-d', 'band-e'];
  var BAND_WORDS = ['Daily shelf', 'Daily shelf', 'Daily shelf', 'Daily shelf', 'Daily shelf'];

  function isBottle(m) { return /vitamin|paracetamol/i.test(m.name); }

  function printLine(m) {
    if (!m.expiry) return '<span class="rubbed">date rubbed off</span>';
    var p = m.expiry.split('-');
    return 'EXP ' + p[1] + '/' + p[0];
  }

  function packHtml(m, i) {
    var visual = isBottle(m)
      ? '<span class="bottle-visual" aria-hidden="true"></span>'
      : '<span class="foil" aria-hidden="true"></span>';
    var sub = '×' + m.qty + ' tablets · ' + (m.dosePerDay > 0 ? m.dosePerDay + ' per day' : 'as needed');
    return '<button type="button" class="pack' + (pickedName === m.name ? ' picked' : '') +
      '" data-i="' + i + '" aria-label="Check ' + esc(m.name) + '">' +
      '<span class="pack-frame">' +
      '<span class="pack-band ' + BANDS[i % BANDS.length] + '">' + BAND_WORDS[i % BAND_WORDS.length] + '</span>' +
      '<span class="pack-name">' + esc(m.name) + '</span>' +
      '<span class="pack-sub">' + esc(sub) + '</span>' +
      visual +
      '<span class="pack-print">' + printLine(m) + ' · B.' + (2400 + i * 17) + '</span>' +
      '</span></button>';
  }

  function renderShelf() {
    var rows = '';
    for (var r = 0; r < box.length; r += 7) {
      rows += '<div class="shelf-row">' +
        box.slice(r, r + 7).map(function (m, j) { return packHtml(m, r + j); }).join('') +
        '</div>';
    }
    el('shelf-packs').innerHTML = rows || '<p class="empty-note">The shelf is empty — write a strip at the hatch.</p>';
    var packs = el('shelf-packs').querySelectorAll('button.pack');
    for (var i = 0; i < packs.length; i++) {
      packs[i].addEventListener('click', function (ev) {
        var idx = +ev.currentTarget.getAttribute('data-i');
        pickedName = box[idx].name;
        renderShelf();
        stampFor(box[idx]);
      });
    }
    el('shelf-names').innerHTML = D.SAMPLE_BOX.map(function (m) {
      return '<option value="' + esc(m.name) + '">';
    }).join('');
  }

  /* ── The stamp ─────────────────────────── */
  var STAMPS = {
    'expired':       { word: 'EXPIRED',   cls: 's-red',   sub: 'set aside today' },
    'expires-first': { word: 'EXPIRING',  cls: 's-amber', sub: 'use this box first' },
    'ok':            { word: 'SAFE',      cls: 's-green', sub: 'fine as planned' },
    'no-expiry':     { word: 'NO DATE',   cls: 's-pale',  sub: 'cannot plan this strip' },
    'no-dose':       { word: 'AS NEEDED', cls: 's-pale',  sub: 'listed, not planned' },
    'empty':         { word: 'EMPTY',     cls: 's-pale',  sub: 'nothing left to plan' }
  };

  function stampFor(med) {
    var a = E.assess(med, E.todayStr());
    var st = STAMPS[a.status] || STAMPS['no-expiry'];
    var facts = a.qty + ' tablets' +
      (a.dosePerDay > 0 ? ' · ' + a.dosePerDay + ' per day' : ' · as needed') +
      (a.expiry ? ' · expiry ' + a.expiry : ' · no expiry recorded');
    if (a.status === 'ok' && a.finishDate) facts += ' · finishes ' + a.finishDate;
    if (a.status === 'expires-first') facts += ' · ' + a.leftover + ' left over at expiry';
    if (a.daysToExpiry !== null && a.daysToExpiry >= 0) facts += ' · ' + a.daysToExpiry + ' days to expiry';

    el('stamp-zone').innerHTML =
      '<div class="verdict-wrap">' +
      '<div class="stamp land ' + st.cls + '" aria-hidden="true">' + st.word +
      '<small>' + st.sub + '</small></div>' +
      '<div class="verdict-detail">' +
      '<p class="verdict-name">' + esc(a.name) + '</p>' +
      '<p class="verdict-facts">' + esc(facts) + '</p>' +
      '<p class="verdict-note">' + esc(a.note) + '</p>' +
      '</div></div>';
  }

  /* ── The box book + the plan (unchanged logic) ── */
  function renderBox() {
    var tbody = document.querySelector('#box-table tbody');
    tbody.innerHTML = box.map(function (m, i) {
      return '<tr><td>' + esc(m.name) + '</td>' +
        '<td>' + m.qty + '</td>' +
        '<td>' + (m.dosePerDay > 0 ? m.dosePerDay : 'as needed') + '</td>' +
        '<td>' + (m.expiry || 'not recorded') + '</td>' +
        '<td><button type="button" class="remove" data-i="' + i + '">Remove</button></td></tr>';
    }).join('');
    var btns = tbody.querySelectorAll('button.remove');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (ev) {
        box.splice(+ev.target.getAttribute('data-i'), 1);
        render();
      });
    }
  }

  function medHtml(a) {
    var facts = a.qty + ' tablets' +
      (a.dosePerDay > 0 ? ' · ' + a.dosePerDay + ' per day' : ' · as needed') +
      (a.expiry ? ' · expiry ' + a.expiry : ' · no expiry recorded');
    return '<div class="med"><span class="name">' + esc(a.name) + '</span>' +
      '<div class="facts">' + esc(facts) + '</div>' +
      '<p class="action">' + esc(a.note) + '</p></div>';
  }

  function groupHtml(cls, title, hindi, items, emptyText) {
    var body = items.length ? items.map(medHtml).join('') :
      '<p class="empty-note">' + esc(emptyText) + '</p>';
    return '<section class="group ' + cls + '"><h3>' + esc(title) +
      ' <span class="hindi">' + esc(hindi) + '</span></h3>' + body + '</section>';
  }

  function renderPlan() {
    var plan = E.planBox(box, E.todayStr());
    var s = plan.summary;

    el('kpis').innerHTML =
      '<div class="kpi danger"><div class="num">' + s.expiredTablets + '</div><div class="lbl">expired tablets to set aside today (' + s.expiredCount + ' strip' + (s.expiredCount === 1 ? '' : 's') + ')</div></div>' +
      '<div class="kpi warn"><div class="num">' + s.leftoverTablets + '</div><div class="lbl">tablets that will be left over at expiry if nothing changes</div></div>' +
      '<div class="kpi"><div class="num">' + (s.nextExpiry || '—') + '</div><div class="lbl">next expiry date in this box</div></div>' +
      '<div class="kpi"><div class="num">' + s.needsInfoCount + '</div><div class="lbl">strips the counter cannot plan yet — a date or dose is missing</div></div>';

    el('plan-groups').innerHTML =
      groupHtml('danger', 'Set aside today', 'आज ही अलग करें', plan.groups.removeToday, 'Nothing in this box has expired. Good.') +
      groupHtml('warn', 'Use first, or return', 'पहले यही खत्म करें', plan.groups.useFirst, 'No strip runs out before it can be finished.') +
      groupHtml('ok', 'Fine as planned', 'ठीक है', plan.groups.fine, 'Nothing here yet.') +
      groupHtml('info', 'Cannot plan yet', 'जानकारी अधूरी है', plan.groups.needsInfo, 'Every strip has the date and dose it needs.');
  }

  function render() { renderShelf(); renderBox(); renderPlan(); }

  el('add-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target;
    var month = f.expiryMonth.value;
    var med = {
      name: f.name.value.trim(),
      qty: parseInt(f.qty.value, 10) || 0,
      dosePerDay: parseFloat(f.dose.value) || 0,
      expiry: month ? E.expiryFromMonth(month) : null
    };
    box.push(med);
    pickedName = med.name;
    f.reset();
    render();
    stampFor(med);
    el('stamp-zone').scrollIntoView({ block: 'nearest' });
  });

  el('reset-btn').addEventListener('click', function () {
    box = copyBox();
    pickedName = null;
    render();
  });

  /* ── DawaBench-24, run live in the browser on this page's engine ── */
  (function runBench() {
    var passed = 0;
    D.BENCH.forEach(function (c) {
      var a = E.assess(c.med, D.BENCH_TODAY);
      var pass = a.status === c.expect.status;
      if (pass && c.expect.leftover !== undefined) pass = a.leftover === c.expect.leftover;
      if (pass && c.expect.daysToFinish !== undefined) pass = a.daysToFinish === c.expect.daysToFinish;
      if (pass) passed++;
    });
    el('bench-result').textContent = passed + ' / ' + D.BENCH.length + ' passed in this browser, just now';
    el('bench-line').textContent = 'DawaBench-24 · ' + passed + '/' + D.BENCH.length + ' passed in this browser, just now';
  })();

  render();
})();
