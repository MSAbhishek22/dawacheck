/* DawaCheck page logic — renders the box, the plan and the bench
 * from the same engine.js the Node tests exercise. */
(function () {
  'use strict';
  var E = window.DawaEngine;
  var D = window.DawaData;

  var box = D.SAMPLE_BOX.map(function (m) {
    return { name: m.name, qty: m.qty, dosePerDay: m.dosePerDay, expiry: m.expiry };
  });

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderBox() {
    var tbody = document.querySelector('#box-table tbody');
    tbody.innerHTML = box.map(function (m, i) {
      return '<tr><td>' + esc(m.name) + '</td>' +
        '<td>' + m.qty + '</td>' +
        '<td>' + (m.dosePerDay > 0 ? m.dosePerDay : 'as needed') + '</td>' +
        '<td>' + (m.expiry || 'not recorded') + '</td>' +
        '<td><button class="remove" data-i="' + i + '">Remove</button></td></tr>';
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
    var today = E.todayStr();
    var plan = E.planBox(box, today);
    var s = plan.summary;

    el('kpis').innerHTML =
      '<div class="kpi danger"><div class="num">' + s.expiredTablets + '</div><div class="lbl">expired tablets to set aside today (' + s.expiredCount + ' strip' + (s.expiredCount === 1 ? '' : 's') + ')</div></div>' +
      '<div class="kpi warn"><div class="num">' + s.leftoverTablets + '</div><div class="lbl">tablets that will be left over at expiry if nothing changes</div></div>' +
      '<div class="kpi"><div class="num">' + (s.nextExpiry || '—') + '</div><div class="lbl">next expiry date in this box</div></div>' +
      '<div class="kpi"><div class="num">' + s.needsInfoCount + '</div><div class="lbl">strips DawaCheck cannot plan yet — a date or dose is missing</div></div>';

    el('plan-groups').innerHTML =
      groupHtml('danger', 'Set aside today', 'आज ही अलग करें', plan.groups.removeToday, 'Nothing in this box has expired. Good.') +
      groupHtml('warn', 'Use first, or return', 'पहले यही खत्म करें', plan.groups.useFirst, 'No strip runs out before it can be finished.') +
      groupHtml('ok', 'Fine as planned', 'ठीक है', plan.groups.fine, 'Nothing here yet.') +
      groupHtml('info', 'Cannot plan yet', 'जानकारी अधूरी है', plan.groups.needsInfo, 'Every strip has the date and dose it needs.');

    // The verdict card in the hero: the same plan, as counts a
    // caregiver can read at a glance. Presentation only — the
    // groups above are the plan itself.
    function vrow(cls, n, lbl) {
      return '<li class="vrow ' + cls + '"><span class="vnum">' + n + '</span>' +
        '<span class="vlbl">' + (n === 1 ? 'strip' : 'strips') + ' ' + lbl + '</span></li>';
    }
    el('verdict-list').innerHTML =
      vrow('danger', plan.groups.removeToday.length, 'to set aside today') +
      vrow('warn', plan.groups.useFirst.length, 'to use first, or return') +
      vrow('ok', plan.groups.fine.length, 'fine as planned') +
      vrow('info', plan.groups.needsInfo.length, 'cannot be planned yet');
  }

  function render() { renderBox(); renderPlan(); }

  el('add-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target;
    var month = f.expiryMonth.value;
    box.push({
      name: f.name.value.trim(),
      qty: parseInt(f.qty.value, 10) || 0,
      dosePerDay: parseFloat(f.dose.value) || 0,
      expiry: month ? E.expiryFromMonth(month) : null
    });
    f.reset();
    render();
  });

  el('reset-btn').addEventListener('click', function () {
    box = D.SAMPLE_BOX.map(function (m) {
      return { name: m.name, qty: m.qty, dosePerDay: m.dosePerDay, expiry: m.expiry };
    });
    render();
  });

  // DawaBench-24, run live in the browser on this page's own engine.
  (function runBench() {
    var passed = 0;
    D.BENCH.forEach(function (c) {
      var a = E.assess(c.med, D.BENCH_TODAY);
      var pass = a.status === c.expect.status;
      if (pass && c.expect.leftover !== undefined) pass = a.leftover === c.expect.leftover;
      if (pass && c.expect.daysToFinish !== undefined) pass = a.daysToFinish === c.expect.daysToFinish;
      if (pass) passed++;
    });
    var line = 'DawaBench-24: ' + passed + ' / ' + D.BENCH.length + ' passed in this browser, just now.';
    el('bench-result').textContent = line;
    el('bench-line').textContent = line;
  })();

  render();
})();
