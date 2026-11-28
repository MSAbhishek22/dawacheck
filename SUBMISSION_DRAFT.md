# SUBMISSION DRAFT — Code for Change (HackathonForEveryone, Devpost)

Status: build complete and verified locally on 28 Nov 2026. **Not filed.**
The parent creates the public repo, deploys, records the video and files
this on Devpost before **2 Dec 2026, 06:30 IST** (1 Dec, 20:00 ET).

Verified brief (official Devpost page, read in the 27 Nov 2026 sweep and
corroborated by the organiser's listings): build a technology project
addressing a real social-impact challenge; judged on **impact,
originality, technical execution, usability, presentation** (no weights
published); students above the age of majority, worldwide, solo allowed,
free; project must be created inside the event window **5 Nov – 1 Dec
2026**. ⚠️ At filing time, confirm on the live form whether the video
field is set to required for this event — the draft below includes one
either way.

## Fields

- **Project name:** DawaCheck
- **Tagline:** Will this medicine box finish before it expires? A date-counting plan for the family medicine drawer — what to set aside today, what to use first, and what is fine as planned.
- **Team:** M S Abhishek (solo, Devpost MSAbhishek22)
- **Live demo URL:** PENDING — parent deploys (GitHub Pages) and fills in.
- **Repo URL:** PENDING — parent creates the public repo (MIT) and fills in.
- **Video:** PENDING — parent records from the live UI (sample box plan → the 134 at-risk tablets → add a medicine → DawaBench-24 result on the page). ~2 minutes.
- **Built with:** HTML, CSS, JavaScript (vanilla, no dependencies), Node.js (tests and bench only)

## Inspiration

My father takes daily medicines for diabetes and blood pressure, and like
most homes, ours keeps them in one drawer — strips bought at different
times, some half-finished, dates printed small. Twice we have found strips
that expired months earlier. Once, the opposite: a strip of 100 tablets
for a one-a-day dose that expired in ten days. Nobody had done the simple
count. The information is all printed on the strip; what is missing is
someone doing the arithmetic for every strip, every month.

## What it does

DawaCheck is for one named person: Arjun, who looks after his father
Ramesh's daily medicines. He enters each strip once — tablets in the box,
dose per day, the expiry month printed on the strip. DawaCheck counts the
days and hands back a plan in four groups:

- **Set aside today** — strips past their date, with the tablet count.
- **Use first, or return** — strips that cannot be finished before they
  expire, with the exact leftover count.
- **Fine as planned** — strips that finish in time, with the finish date.
- **Cannot plan yet** — a rubbed-off date or an unknown dose. It says so
  plainly instead of guessing.

On the sample box it finds 40 expired tablets to set aside and 134
tablets that will be left over at expiry if nothing changes.

## How I built it

One dependency-free JavaScript engine (`engine.js`) does all the
counting: doses that fit between today and the expiry date, inclusive,
compared with the tablets in the box. Strips print a month and year, so
a month counts to its last day. The same file runs in the browser and in
Node, so the tests exercise the exact code the page ships. The page is
plain HTML, CSS and JavaScript — no build step, no server, no account,
and entries never leave the page.

It is checked, not claimed: **DawaBench-24** is 24 boxes whose right
answers were worked out by hand from a calendar — finishes landing
exactly on the expiry date, one-tablet-over boxes, half-tablet doses, a
strip that expired yesterday. The engine passes **24/24**, and the bench
also runs live on the demo page. Engine tests: **30/30**.

## Challenges I ran into

The boundary cases are the product. A box that finishes exactly on the
expiry date must be "fine", and one tablet more must flip it — that
forced the counting to be inclusive of both today and the expiry date,
and the bench carries both cases side by side. The other hard part was
honesty: an as-needed medicine like paracetamol has no daily dose, and
the easy move would have been to invent one. Instead it is listed as
"cannot plan yet", next to the strips whose dates rubbed off.

## Accomplishments that I'm proud of

The leftover number. Other expiry reminders say "expires soon";
DawaCheck says "92 of these 100 tablets will still be in the box when
the strip expires" — a number a family can act on the same day, by using
that strip first or asking the pharmacy about a return.

## What I learned

That the valuable step in a household health tool is often not a model
but a count nobody was doing — and that designing for the person who
reads it (large type, one colour per state, plain words in English and
Hindi) matters as much as the arithmetic.

## What's next for DawaCheck

- Count syrups, insulin units and inhaler doses, which this version
  honestly leaves out.
- A monthly re-check reminder list a caregiver can print for the drawer.
- Reading the expiry month from a photo of the strip, for dates that
  are hard to read — with the same rule: if it cannot be read, it says so.

## AI-use disclosure

Built with AI assistance (Claude) inside the event window. All project
code is new for this event (first commit 28 Nov 2026); the static-site
pattern (plain JS + bench + tests) is a working style, not reused
project code.
