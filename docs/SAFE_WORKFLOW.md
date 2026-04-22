# Safe edit workflow

This project still keeps the downloaded Tilda pages as the visual baseline. Do not remove the Tilda baseline in one step. Replace editable or fragile areas gradually with normal data-driven HTML/CSS/JS blocks.

## 1. Use the smallest useful build

For text, CSS, or one-page edits, avoid a full rebuild first.

```bash
npm run quick:home
npm run quick:services
npm run quick:price
npm run quick:contact
npm run quick:key
npm run quick:css
```

Run the full build after a group of edits:

```bash
npm run quick:build
npm run check:links
npm run qa:key
```

## 2. Keep frequently edited content in data

Put repeated or client-edited content in `_data/site.js`: phone, brand name, hero text, service cards, reviews, CTA text, page headings, QA gates, and Tilda record ids.

Do not hardcode new business copy inside `scripts/prepare-pages.js` unless it is a temporary migration rule for old Tilda HTML.

## 3. New blocks are normal components

New or replaced blocks should be rendered as normal HTML from `scripts/prepare-pages.js`, styled in `assets/app.css`, and enhanced in `assets/app.js` only when needed.

Current normal blocks:

- home services grid
- home reviews slider
- consultation CTA
- stable text replacement for the former logo position
- home contact block
- bottom footer links block

## 3a. Delete means delete fully

When the user asks to delete a Tilda/Zero element, do not only clear its text and do not hide it with CSS. Remove the whole `.tn-elem` from the record and remove matching CSS rules for its `data-elem-id`.

This is especially important for Zero elements that are split into text, link icons, images, hover shapes, and separate responsive CSS rules. A visible "tail" usually means another sibling `data-elem-id` still exists.

## 4. Check only the key pages during work

Use `npm run qa:key` to verify the high-risk areas without manually scanning every page. It checks:

- main page component order
- services page search removal
- price page search removal
- contact/header presence
- service page links
- forbidden old text and tracking fragments
- Tilda baseline still present

## 5. Replace fragile Tilda areas first

When a block keeps taking time or visually jumps, make it data-driven before adding more visual changes. The priority order is:

1. header text and navigation
2. home services
3. reviews
4. consultation CTA
5. price intro and class notes
6. contact details and forms

## 6. Commit only after verified stable groups

Before a commit:

```bash
npm run quick:build
npm run check:links
npm run qa:key
git status --short
```

Commit only after the user asks for it. Keep generated folders and local QA artifacts ignored.
