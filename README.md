# Nest — Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/gentle-walrus-31/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/gentle-walrus-31/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for a fictional family, built as a static site with
no build step and no network requests. Open it, plan the month, track what
goes out, save toward goals, keep bills on time, and read the story of the
money in the reports.

## The household

The Alvarez family, November 2026. Income $4,850 (salaries $3,600 plus
freelance $1,250). The plan assigns $3,700 across ten categories and leaves
$1,150 ready to assign. By 28 November they have spent $3,405, have $1,445
left, and have saved $540 — an 11% savings rate.

Every figure on the site is **demo data — example figures**. Nothing here is
a real household's money. The numbers are fictional, and anything you change
is stored only in your own browser (localStorage).

## Sections

- **Dashboard** — the month at a glance: income, spent, left, saved, a
  donut of planned spending, spent-vs-planned bars for every category
  (Fun is $23 over plan), the five latest expenses, and the next three bills.
- **Planner** — sliders and number inputs for each of the ten planned
  categories. The planned total, "ready to assign", and the donut update as
  you move them; the donut refreshes when you release a slider or confirm
  a typed amount. Changes persist, and "Reset to example plan" restores
  the starting plan.
- **Tracker** — the November expense list (29 example expenses), with a
  form to add one, edit and delete buttons on each row, a category filter,
  and a running total. Changes persist.
- **Goals** — three savings goals with progress bars (emergency fund
  $3,150 of $5,000; family holiday $720 of $1,800; new fridge $410 of
  $950), "Add funds" controls, and a form to start a new goal.
- **Bills** — recurring bills in due-date order with paid, upcoming,
  due-today and overdue states. "Mark paid" toggles persist. "Today" in
  the demo is 28 November 2026.
- **Reports** — six months of income vs spending bars (July–December,
  December shown as planned) and November's category totals, plus insight
  lines computed from the live figures.

## How to open it

Any static server with `app/` at its root. For example, from inside `app/`:

```sh
python3 -m http.server
```

then open <http://localhost:8000> in a desktop browser or on a phone.
The site also works by opening `app/index.html` directly, but a local
server is the way it is meant to be served.

## Design notes

The look is warm, not ledger-like: cream paper (`#FAF6EF`), deep pine
green (`#1E4D3B`), apricot and terracotta highlights (`#E07856`), ink text
(`#22302A`). Big readable numbers, cards, one clear hierarchy.

The site is plain HTML, CSS and JavaScript in one file per job:
`index.html` is the shell, `style.css` all the styling, `data.js` the
example household, `format.js` currency and date helpers, `charts.js`
hand-rolled SVG charts (donut and bars), `store.js` state and localStorage
persistence, `views.js` the six view renderers, `main.js` the hash router
and control wiring. System font stack only — no external fonts, libraries,
CDN, cookies, service worker, or network requests of any kind.

## Handing in

`main.ts` at the repository root copies `app/` and `screenshots/` into the
output directory (`/output`, or `$MAKEFUN_OUTPUT_DIR`) and writes
`output/dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts`. Run it with Node 22+:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Two runs over the same repository produce byte-identical output.
