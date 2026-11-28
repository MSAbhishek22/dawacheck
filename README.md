# DawaCheck

**Will this medicine box finish before it expires?**

Almost every home keeps a drawer of medicine strips. Some expired months ago.
Some hold far more tablets than can ever be taken before the date printed on
the strip — and nobody finds out until the tablets are wasted, or worse, taken.

DawaCheck is for one person: **Arjun, who looks after his father Ramesh's
daily medicines.** Once a month he stands at that drawer and guesses.
DawaCheck replaces the guess with counting:

- **Set aside today** — strips already past their date, and how many tablets.
- **Use first, or return** — strips that cannot be finished before they
  expire, with the exact number of tablets that would be left over.
- **Fine as planned** — strips that finish in time, with the finish date.
- **Cannot plan yet** — strips where the date has rubbed off or no daily
  dose is known. DawaCheck says so plainly instead of guessing.

## How it works

Plain date arithmetic. For each strip: tablets in the box, dose per day,
expiry date. Doses that fit between today and the expiry date (inclusive)
are compared with the tablets in the box. Strips print a month and a year,
so a month counts to its last day. No language model, no network, no
account — the same box always gives the same plan.

The engine is one dependency-free file (`engine.js`) that runs unchanged
in the browser and in Node, so the tests exercise the exact code the page
uses.

## Checked, not claimed

- **DawaBench-24** — 24 boxes whose right answers were worked out by hand
  from a calendar: finishes that land exactly on the expiry date, boxes one
  tablet over, half-tablet doses, a strip that expired yesterday, a box
  with no date. **24/24 pass**, in Node and live in the browser on the
  demo page. Cases and expectations: `data.js`; runner: `bench/run-bench.js`;
  results: `bench/results.json`.
- **Engine tests: 30/30 pass** (`tests/run-tests.js`).

On the sample box (28 Nov 2026), DawaCheck finds: 40 expired metformin
tablets to set aside, 134 tablets (92 aspirin + 42 vitamin D3) that will be
left over at expiry if nothing changes, and 2 strips it cannot plan yet.

## Honest limits

- It never says take a dose or skip a dose. It compares dates and counts;
  dosing decisions stay with the doctor.
- It plans daily medicines. As-needed medicines are listed, not planned.
- Tablets and strips only in this version — no syrups, insulin units or
  inhalers.
- The demo box is sample data, labelled as sample. Entries a visitor adds
  never leave the page.

## Run it

Open `index.html` in any browser — no build step, no server.

```sh
node tests/run-tests.js   # 30 engine tests
node bench/run-bench.js   # DawaBench-24
```

## Why no 3D

3D is not used in this project, plainly: the product is a list of dates and
counts that an older caregiver must read quickly and trust. A 3D scene
would show nothing the table does not show better, and would get in the
way of reading it. The design effort went into type size, contrast and
grouping instead.

## Licence

MIT — see `LICENSE`.

Built for **Code for Change** (HackathonForEveryone, Devpost), solo,
inside the event window (5 Nov – 1 Dec 2026). Built with AI assistance
(Claude); all project code is new for this event.
