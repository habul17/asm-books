---
version: 1
slug: "src-app-app-invoices-page-tsx"
primary_target: "src/app/(app)/invoices/page.tsx"
related_targets: []
---

# Invoices list

Scope: the invoice list screen (`/invoices`), mode Operate. Printed invoice layouts are out of scope.
Audience/job: the owner on an iPhone, between customers, finding a recent bill, seeing who has not paid, or starting a new bill.
Constraints: keep every filter (all, money to come, overdue, active, cancelled), search, Custom fields link and the return-picker reuse of the list. Example figures only in reviews.

## Direction contract

THESIS: The invoice list reads like a day book: bills fall under the day they were made, each row answering "who, how much, paid or not" at a glance. It refuses the generic table-with-badges row where status hides in a grey pill.

OWN-WORLD: The established glass world from Customers: soft glow background, frosted rounded-3xl groups, system font, Apple blue tint, large bold page title on laptop. Status speaks in plain coloured words (red overdue, amber unpaid or partly paid, green paid, muted cash), never colour alone.

STORY: She sees today's bills first, spots what is still owed, taps one to open it, or taps New invoice.

FIRST VIEWPORT: Phone: full-width blue New invoice pill with glow, pill search, a row of filter chips, one summary line, then the first date heading and its glass group of rows. Laptop: big title left, Custom fields and New invoice pills right, same stack below at max-w-4xl.

FORM: Extension of the Customers grouped glass list (position 1 of 1). seed: none (pinned) The user approved the glass Customers design ("Looks good to me ... do it to homepage also", 26 Nov 2026) and then asked to "design every page in the app now", one group at a time starting with Invoices, "only the web page dont design the actual invoice bill".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
