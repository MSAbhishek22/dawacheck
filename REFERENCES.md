# REFERENCES — DawaCheck

Opened and inspected on 28 Nov 2026, before the UI was written, per the
references-first process (Blueprint Appendix H). Patterns and approach
only — no code, template or asset was copied from any of them. DawaCheck's
identity is its own: a paper-and-ink pharmacy register, deliberately unlike
the dark console of NightClerk and the ruled-paper register of FeeDesk
built the same week.

## Gallery references (Appendix H sources)

1. **godly.website** (godly.website) — Inspected: the recent-work grid.
   Pattern taken: big, confident first screen; one idea per screen.
   Adapted: DawaCheck's first screen is the whole pitch — problem,
   method, outcome in three short paragraphs, then the numbers.
   Not copied: their dark, motion-heavy showcase style; wrong for a
   caregiver reading at a medicine drawer.

2. **minimal.gallery** (minimal.gallery) — Inspected: the gallery grid
   and its category index, including the Healthcare category.
   Pattern taken: restraint — few elements, generous spacing, nothing
   decorative competing with content. Adapted: one column, wide
   margins, cards only where a group needs a boundary.
   Not copied: any listed site's layout or imagery.

3. **land-book.com** (land-book.com) — Inspected: the landing-page grid,
   including the **HuHealth telehealth landing page** entry.
   Pattern taken: health products earn trust with a calm palette, plain
   words and a human tone rather than clinical chrome. Adapted:
   DawaCheck's green-and-paper palette and its "says plainly what it
   cannot do" limits panel. Not copied: HuHealth's branding, copy or
   layout.

4. **onepagelove.com** (onepagelove.com) — Inspected: latest one-page
   sites and the narrow-layout article. Pattern taken: a single page
   can carry a complete product if the order is right — pitch, tool,
   proof, limits. Adapted: DawaCheck is one page in exactly that order.
   Not copied: any template (several are paid products).

5. **dark.design** (dark.design) — Inspected: the dark-theme gallery
   grid (status: studied, then rejected for this product). Pattern
   taken: high-contrast status colour reads instantly. Adapted: the
   idea, inverted — DawaCheck keeps a light paper background (its
   readers are older, often in bright rooms) but borrows the discipline
   of one strong colour per state: red, amber, green.
   Not copied: the dark theme itself.

## Code-side references (UI_REFERENCE_REPOS.md)

6. **ghosh/uiGradients + itmeo/webgradients** (dataset pattern) —
   Studied: how smooth multi-stop gradients are constructed (stop
   positions and angles, not just two colours). Used only as the
   construction lesson; see the background line below.
   **shadcn-ui/ui** — studied for spacing/state discipline in form
   controls; DawaCheck's form spacing follows that discipline in plain
   CSS. No component code copied (this build has no framework).

## Background line

Reference backgrounds studied: the soft colour-field washes behind the
health and minimal entries on land-book and minimal.gallery — a quiet
gradient that gives depth without an image, and never fights the text.
Adapted: DawaCheck's background is a mint-to-paper wash built from its
own palette (pale mint #e3f2e7 easing into the paper #f7f5ee by 480px,
two-stop construction with the long tail the gradient datasets teach),
recalling a pharmacy's pale green walls. No reference image or gradient
preset was used; contrast of body text on the wash was checked to stay
on the paper end of the gradient.
