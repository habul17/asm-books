# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
One owner runs a small automobile spare-parts shop and is, for now, the only person using the app. She works mostly on an iPhone, in the shop, between customers: billing a buyer at the counter, recording a payment, checking what a customer owes, or looking up a part's price. A laptop at the counter is the second screen. Staff logins and owner-only pages exist in the product but are not in use yet.

## Product Purpose
ASM Books replaces paper bills and spreadsheets for the shop: catalogue and price lists, GST and non-GST invoices, purchases from vendors, stock, payments in and out, expenses, banking and reports. Success is that every bill, payment and stock count is right the first time, and that the owner can answer "who owes me what, what did I earn, what do I need to reorder" from her phone in seconds.

## Positioning
Built for one real shop rather than for every business: its own invoice template, its own price-list rules (markup on the highest purchase price, rounded up to the rupee), FIFO purchase costs behind every sale so profit is real, and Indian money conventions throughout (₹, lakh grouping, GST CGST/SGST/IGST, HSN codes).

## Operating Context
- Used one-handed on an iPhone in a busy shop, often in a hurry; light and dark mode both used.
- Printed and shared documents (invoices, receipts, challans) must match the shop's paper invoice template exactly.
- Vendors' bills arrive as photos or PDFs and are attached to purchase bills.
- Money figures are shown in Indian format with paise; quantities are pieces.

## Capabilities and Constraints
- Next.js App Router app, server-rendered, deployed on a free hosting plan; works on phone and laptop browsers.
- Settings has a Text size picker; every screen must scale with it (no fixed pixel text).
- Existing records are never silently changed; edits and cancellations keep a trail.
- Real customer, vendor and money data must never appear in the public repository, designs or screenshots; design boards use example figures.

## Brand Commitments
- Product name: ASM Books.
- Invoice and receipt print layouts are fixed to the shop's existing template and are out of scope for screen redesigns.
- An established on-screen look (glass panels on a soft glow background, system font, near-black accent with no blue, light and dark) already ships on the app frame, Home and Customers; later pages extend it.

## Evidence on Hand
Real usage data exists only in the private live database and must not be copied into designs. No testimonials, logos or marketing claims exist; none should be invented.

## Product Principles
1. Correct money first: never show a figure that could be misread, rounded wrongly or confused with another.
2. Phone first: the most common job on each page is reachable with one thumb without scrolling sideways.
3. Calm over clever: a familiar, consistent layout on every page beats novelty; the shop owner should never have to relearn a screen.
4. Plain words: labels say what the shop calls things, not accounting jargon.

## Accessibility & Inclusion
Text must stay readable at the larger Text size settings; touch targets suit a thumb; colour is never the only signal for money owed or overdue.
