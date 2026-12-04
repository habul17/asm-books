---
name: ASM Books
description: Phone-first books for one spare-parts shop, in frosted glass over a soft glow.
colors:
  primary: "#1d1d1f"
  primary-dark: "#f5f5f7"
  primary-foreground: "#ffffff"
  tint: "#1d1d1f"
  tint-dark: "#f5f5f7"
  good: "#1b7a35"
  good-dark: "#30d158"
  destructive: "#d70015"
  destructive-dark: "oklch(0.704 0.191 22.216)"
  foreground: "oklch(0.145 0 0)"
  foreground-dark: "oklch(0.985 0 0)"
  muted-foreground: "oklch(0.5 0 0)"
  muted-foreground-dark: "oklch(0.708 0 0)"
  canvas: "#ececee"
  canvas-dark: "#050506"
  glass: "rgb(255 255 255 / 0.62)"
  glass-hover: "rgb(255 255 255 / 0.82)"
  glass-border: "rgb(255 255 255 / 0.8)"
  glass-dark: "rgb(32 32 38 / 0.55)"
  glass-hover-dark: "rgb(48 48 56 / 0.7)"
  glass-border-dark: "rgb(255 255 255 / 0.09)"
  bar: "rgb(250 250 252 / 0.72)"
  bar-dark: "rgb(24 24 28 / 0.72)"
  glow-silver: "rgb(170 170 178 / 0.8)"
  glow-stone: "rgb(214 204 192 / 0.8)"
  glow-sage: "rgb(186 200 188 / 0.65)"
  glow-peach: "rgb(255 184 146 / 0.6)"
  border: "oklch(0.922 0 0)"
  ring: "oklch(0.708 0 0)"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro Display\", Inter, \"Segoe UI\", Roboto, system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  display-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro Display\", Inter, \"Segoe UI\", Roboto, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", Inter, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", Inter, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", Inter, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.38
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  lg: "0.625rem"
  xl: "0.875rem"
  2xl: "1.125rem"
  3xl: "1.375rem"
  full: "9999px"
spacing:
  gutter: "1rem"
  gutter-laptop: "1.5rem"
  row-x: "1rem"
  row-y: "0.75rem"
  stack: "1.5rem"
  group: "0.75rem"
  control-h: "2.75rem"
  control-h-laptop: "2.25rem"
  control-h-sm: "2.25rem"
  control-h-sm-laptop: "2rem"
components:
  button-primary-pill:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h-sm}"
    padding: "0 0.75rem"
  button-save-pill:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h}"
    padding: "0 1rem"
  button-outline-pill:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h-sm}"
    padding: "0 0.75rem"
  button-ghost-pill:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h}"
    padding: "0 1rem"
  chip-filter:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h-sm}"
    padding: "0 1rem"
  chip-filter-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
  input-search-pill:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.full}"
    height: "{spacing.control-h}"
    padding: "0.25rem 0.75rem 0.25rem 2.5rem"
  glass-group:
    backgroundColor: "{colors.glass}"
    rounded: "{rounded.3xl}"
  glass-card:
    backgroundColor: "{colors.glass}"
    rounded: "{rounded.3xl}"
    padding: "1rem"
  save-bar:
    backgroundColor: "{colors.bar}"
    rounded: "{rounded.3xl}"
    padding: "0.5rem 0.75rem"
  back-link:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.body-sm}"
  glass-row:
    textColor: "{colors.foreground}"
    padding: "0.75rem 1rem"
    height: "4rem"
  tab-bar:
    backgroundColor: "{colors.bar}"
    rounded: "{rounded.full}"
    padding: "0.25rem"
  sidebar-link-active:
    backgroundColor: "#ffffff"
    textColor: "{colors.tint}"
    rounded: "{rounded.xl}"
    padding: "0.5rem 0.75rem"
---

# Design System: ASM Books

## Overview

**Creative North Star: "The Frosted Day Book"**

ASM Books looks like a native iPhone and Mac app that happens to keep a shop's books. Content sits in frosted glass panels over a soft wash of four soft glows (silver, stone, sage, peach) that repeat down the page, so the shade drifts as the owner scrolls. Everything else is quiet: the system font, one near-black accent (white in the dark), plain-word status, and generous thumb-sized rows. The glass is the only material; there is no second card style.

Density is list-first. A screen is a title, one or two pill actions, a pill search, an optional row of filter chips, a one-line summary in muted text, then grouped glass lists (by day on Invoices, flat on Customers). Each row answers one question at a glance: who, how much, and the state in words. Detail and form pages follow one shape too: a muted back link, a Display small title, glass boxes, and on forms a floating glass Save bar.

Printed documents (invoices, receipts, vouchers, challans) are outside this system. They are fixed to the shop's paper template, keep their own typewriter or Geist faces and fixed sizes, and ignore the on-screen Text size setting. Do not apply glass, glow or the screen type ramp to `.invoice-document` or `.paper`.

**Key Characteristics:**
- Frosted glass groups (rounded-3xl, 30px blur, 180% saturate) over a repeating four-glow backdrop.
- System font stack (SF Pro on Apple devices, Inter elsewhere); no display face.
- One near-black accent for actions and the selected chip (white in dark mode). No blue anywhere.
- Status always in words; red, green and full-weight foreground only back the word up.
- Every button is a full pill, as are search and chips; 44px tall on a phone, 36px on a laptop.
- Every size in rem so the in-app Text size picker (87.5% to 125%) scales the whole screen.
- Light and dark modes are both first-class; dark starts plain black and fades the glows in below the first screen.

## Colors

A near-neutral, see-through palette carried by near-black (white in the dark) and two signal colours. No blue anywhere.

### Primary
- **Counter Black** (`primary`): Primary buttons, the selected filter chip, each page's main action pill (New invoice, New bill) and every form's Save, with a soft shadow beneath. Near-black with white text in light mode; in dark mode it flips to near-white with black text so it still stands out.
- **Link Ink** (`tint`, `tint-dark`): The current page in the sidebar and tab bar, text links on glass, the sidebar's active icon. The same ink as the text; weight and the raised pill mark them, not colour.

### Secondary
- **Paid Green** (`good`, `good-dark`): Good news only: "Paid", "To pay" (money the shop owes a customer back), upward-good change pills on Home.
- **Owed Red** (`destructive`, `destructive-dark`): Overdue, Cancelled, negative figures, destructive buttons. A deeper red in light mode so red figures stay readable on tinted glass (5:1 on white).

### Neutral
- **Ink** (`foreground`, `foreground-dark`): Names, amounts, and "Unpaid" / "Partly paid" status (full weight, so money still owed stands out without colour).
- **Pencil Grey** (`muted-foreground`, `muted-foreground-dark`): Summary lines, day headings, invoice numbers, "Cash", "Settled", chevrons (at 70%). Darkened to L 0.5 in light mode so it holds on see-through glass.
- **Shop Floor** (`canvas`, `canvas-dark`): The page colour under the glows.
- **Glow Wash** (`glow-silver`, `glow-stone`, `glow-sage`, `glow-peach`): Only inside the app backdrop. Dark mode is frosted black: graphite, smoke and a faint ember glow at 35-55% under dark smoked glass.
- **Frost** (`glass`, `glass-hover`, `glass-border` and dark twins): Every card, list group, chip at rest and the sidebar panel.
- **Bar Frost** (`bar`, `bar-dark`): The phone top bar and bottom tab bar; a little more solid than a card.
- **Hairline**: Row dividers are foreground at 7%; dashed empty states are foreground at 15%; the top bar's bottom edge is foreground at 5%.

### Named Rules
**The Word First Rule.** Every status is a word ("Paid", "Overdue · ₹1,200.00 due", "Cancelled", "Cash"). Colour only reinforces it; never a dot, stripe or badge colour alone.

**The One Dark Rule.** Counter Black marks the one main action and the selected chip on a screen; on a form that action is Save. Secondary actions are outline pills on glass; Cancel is a ghost pill.

## Typography

**Display Font:** System stack: -apple-system / SF Pro, then Inter, Segoe UI, Roboto, system-ui
**Body Font:** Same stack
**Label/Mono Font:** Geist Mono, for document numbers only

**Character:** Native and unremarkable on purpose: the same letters as the phone's own apps, with weight and size doing all the hierarchy.

### Hierarchy
- **Display** (700, 2.125rem, leading-tight, tight tracking): The title of every list page ("Invoices", "Bills", "Home"). Hidden visually on a phone (screen-reader only), where the top bar names the section.
- **Display small** (700, 1.75rem on a phone, Display from md up): The visible title of a detail or form page ("New bill", a bill number) and the not-found card, which stays on screen on a phone because the top bar only names the section.
- **Headline** (600, 1.5rem, tight tracking): The selected record's name in a detail panel; big figures on Home tiles (up to 1.875rem on wider screens).
- **Title** (600, 1.25rem): The phone top bar's section name; card headings on Home.
- **Body** (400 / 500 / 600, 1rem): Row names (500) and row amounts (600, tabular figures). Inputs use 1rem on a phone so iOS does not zoom.
- **Body small** (400, 0.9375rem): Summary lines, day headings (600, muted), chip labels, buttons, laptop inputs.
- **Label** (500, 0.8125rem): Row meta lines (number · status · Non-GST), tab bar labels, sidebar group titles.

### Named Rules
**The Scale With Her Rule.** All screen text is in rem and follows the Text size setting (87.5%, 100%, 112.5%, 125% on the root). No px font sizes on screen. Print resets the root to 100%.

**The Title Leads Rule.** Nothing sits above a title except the back link. Supporting lines (Home's date, a record's meta) go below it in sentence case, muted Body small; no eyebrow or small-caps label.

**The Tabular Money Rule.** Every money figure uses tabular numerals so amounts line up down a list.

## Layout

The app frame is a 16rem glass sidebar plus content on a laptop (md, 48rem and up), and a sticky frosted top bar plus a floating pill tab bar on a phone. Content sits in `max-w-7xl` with a 1rem gutter on phone and 1.5rem on laptop; phone pages leave 7rem at the bottom for the tab bar.

List pages use a single centred column (`max-w-4xl`) with a 1.5rem vertical stack: header row, toolbar, list. On a laptop the header row puts the Display title left and the pill actions right; on a phone the actions go full width and grow equally, and set-up links (Custom fields, Groups) move to the bottom of the page.

Detail and form pages stack, top to bottom: the back link, the Display small title, then glass boxes. Forms end in a sticky Save bar that floats over the content: on a phone it rides 4.25rem above the safe-area bottom so it clears the tab bar; on full-screen forms, where the tab bar is hidden, it drops to the bottom edge (0.75rem or the safe area); on a laptop it sits 0.75rem from the bottom.

Inside lists, groups are 0.75rem apart, a day heading sits 0.5rem above its group, and rows are at least 4rem tall with 1rem horizontal padding (1.25rem from sm up). The chip row scrolls sideways on a phone instead of wrapping, so the list always starts at the same height.

Control heights are variables: 2.75rem (44px) on a phone, 2.25rem on a laptop, with sm / xs / lg steps.

## Elevation & Depth

Depth comes from translucency, not stacked shadows. Glass panels blur and saturate the glow behind them and carry one soft ambient shadow; nothing sits on top of glass except popovers and a form's floating Save bar, which uses Bar Frost so it reads as a layer above the boxes it passes over.

### Shadow Vocabulary
- **Glass ambient** (light: `0 1px 2px rgb(15 23 42 / 0.04), 0 10px 40px rgb(15 23 42 / 0.06)`; dark: `inset 0 1px 0 rgb(255 255 255 / 0.06), 0 12px 40px rgb(0 0 0 / 0.45)`): Every glass surface.
- **Primary shadow** (`0 6px 20px rgb(0 0 0 / 0.22)`): Under the one main pill on every page (the list's New action, a form's Save, Go to Home on the not-found card).
- **Tab bar float** (light `0 10px 30px rgb(15 23 42 / 0.12)`, dark `0 10px 30px rgb(0 0 0 / 0.5)`): The phone's floating tab bar.
- **Sidebar selection** (`0 1px 3px rgb(15 23 42 / 0.08)`): The raised white current-page pill in the light sidebar.

### Named Rules
**The One Material Rule.** A surface is either the backdrop or glass. Don't add bordered opaque cards inside glass screens.

**The Calm Look.** Settings → Look offers Colourful glass (default) or Calm glass, each in light or dark. Calm glass is a `.plain` class on `<html>` that only swaps tokens: the same frosted cards and blur, over soft grey glows instead of colours. Build every screen with `glass`, `glass-bar` and the tokens, never hard-coded colours, so it works in all four. A white highlight that sits on a card needs a `plain:` fill (selected rows and the sidebar use `plain:bg-tint/10`).

**Breathing Space.** Cards pad 16px on phones and 20px from 640px up; page sections sit 20px apart (24px from 768px); the page edge is 16px on phones, 24px on tablets and 40px on laptops.

## Shapes

Soft and continuous. Groups, cards, the Save bar and empty states use rounded-3xl (1.375rem); sidebar links use rounded-xl; every button (the base Button is a full pill), search field, chip and the tab bar is a full pill. Row hover is a 4% foreground wash clipped by the group's radius. Empty states are dashed rounded-3xl outlines. The base radius is 0.625rem with the scale derived from it.

## Components

### Buttons
Calm, round, thumb-sized.
- **Shape:** Full pill, always; the base Button is rounded-full.
- **Primary pill:** Counter Black, white text (inverted in the dark), primary shadow (the shared `PRIMARY_PILL` class). One per screen. In a list header it is the small size (control-h-sm, 0.75rem sides) with a leading icon, full width on a phone. On a form's Save bar it is the default size (control-h, 1rem sides).
- **Outline:** Hairline border on the page fill; for set-up links like Custom fields.
- **Ghost:** No fill until hover (muted wash); Cancel on every Save bar.
- **Hover / Focus:** Primary dims to 80%; outline shifts to the muted fill. Focus is a 3px ring at ring/50. Pressed nudges down 1px.
- **Destructive:** Red text on a 10% red wash, never a solid red fill.

### Chips
Tap chips are the default filter on every list; a dropdown appears only where a list opts out of chips.
- **Style:** Full pill, glass at rest with foreground text, 0.9375rem medium, 1rem side padding.
- **State:** Selected is Counter Black with white text (`aria-pressed`). Hover at rest brightens the glass.

### Cards / Containers
Every Card and every boxed section on a detail or form page is glass; there is no opaque card left in the base components.
- **Corner Style:** rounded-3xl.
- **Background:** Frost, with the frost border.
- **Shadow Strategy:** Glass ambient only.
- **Internal Padding:** 1rem on a phone, 1.5rem / 1.25rem from sm up for tiles; list groups have no padding, their rows do.

### Inputs / Fields
- **Style:** Transparent fill, hairline input border, control-h tall. Every list's search box is a full pill with the search icon inset 1rem and 2.5rem left padding.
- **Focus:** Border turns to ring colour plus a 3px ring at ring/50.
- **Error / Disabled:** Red border with a 20% red ring; disabled at 50% opacity.

### Navigation
- **Laptop sidebar:** A glass rounded-3xl panel inset 0.75rem from the window. Links are 0.9375rem medium with a muted icon; the current page is a raised white pill with Link Ink text and icon (dark: white at 10%, white text and icon). Small muted group titles sit above each group, as in a Mac sidebar.
- **Phone top bar:** Sticky Bar Frost, 3.5rem tall, section name in Title on the left, reminders on the right. No refresh button: in the installed app, pull down from the top of a page to reload.
- **Back link:** One pattern everywhere: muted Body small text with a leading 1rem left arrow, above the title, naming the destination ("← All bills", "← Reports", "← Users"). It turns Ink on hover and keeps a taller tap area on a phone. Never a chevron icon button.
- **Phone tab bar:** A floating Bar Frost pill inset 0.75rem from the sides and safe-area bottom, five equal tabs with a 1.25rem icon over a Label; the current tab is Link Ink and semibold.

### Glass List Group (signature)
A rounded-3xl glass `ul` with 7% hairline dividers. Each row is a full-width link, min 4rem tall: name (500, truncates) left and amount (600, tabular) right on the first line; a muted Label meta line below (mono number · status word · extra tags). A muted chevron shows on a phone only. Cancelled rows grey the name and strike the amount. On Invoices, groups fall under muted semibold day headings ("Today", "Yesterday", a date); a one-line muted summary with bold figures sits above all groups. Row hover is a 4% foreground wash.

### Save Bar (signature)
A sticky rounded-3xl bar of Frost plus Bar Frost, 0.5rem by 0.75rem padding, floating as described in Layout. Order is fixed: Save (primary pill) first, Cancel (ghost pill) second, the total right-aligned (muted label, large semibold tabular figure, a muted breakdown line below). Errors take their own row. The stock check is the one known variant: a summary on the left and Save on the right, with no Cancel.

### Empty State
A rounded-3xl dashed outline at foreground 15%, centred muted Body small text, 1.5 to 2rem padding. No glass fill, no illustration.

### Not-found Card
A centred glass rounded-3xl card (max 28rem): "Page not found" in Display small, one plain muted sentence, and a "Go to Home" primary pill. It sits on the app backdrop glow outside the app, and inside the frame within it.

## Do's and Don'ts

### Do:
- **Do** put lists in glass groups (rounded-3xl, 7% dividers) over the app backdrop.
- **Do** write status as a word and back it with colour: red overdue/cancelled, green paid, full-weight Ink for unpaid and partly paid, muted for cash.
- **Do** use pills for actions, search and filters, with one Counter Black main action carrying the primary shadow.
- **Do** size all screen text in rem so it follows the Text size setting.
- **Do** use tabular numerals and Indian money formatting for every figure; use example figures in any design board or doc.
- **Do** keep the phone's main job reachable with one thumb: full-width primary pill, sideways-scrolling chips, rows at least 4rem tall.
- **Do** open every detail and form page with the muted arrow back link above the title, and end every form with the Save bar in Save, Cancel, total order.

### Don't:
- **Don't** show status by colour alone (no coloured dots or badge colour as the only signal).
- **Don't** use px font sizes on screen, or let a screen ignore the Text size setting.
- **Don't** put opaque bordered rounded-xl cards or native selects on a glass screen; that is the older look being migrated away.
- **Don't** apply glass, glow or the screen type ramp to printed invoices, receipts or vouchers.
- **Don't** add a second accent colour; green and red are signals, not decoration.
- **Don't** put real customer names, vendor names or business figures in this file, mocks or screenshots.
- **Don't** use chevron icon buttons for back navigation, or put a date or label above a title.

**Known drift (migration state, not system):** the Items page still uses a segmented control and a table-style list; the Notes list is not a glass group and its back navigation still uses chevrons; wide report tables clip on a phone; the laptop Users header puts Add user on its own row; the small button size uses 0.875rem, off the type ramp. New screens follow the rules above, not these.
