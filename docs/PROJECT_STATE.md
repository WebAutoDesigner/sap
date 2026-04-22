# Current project state

Last updated: 2026-04-23.

## Project

- Working folder: `D:\CodexSait\detailing\codex_projects\sappodetailing`
- Local site: `http://127.0.0.1:8093/`
- Stack: Eleventy, npm scripts, static HTML/CSS/JS.
- Tilda is still the baseline source, but fragile or frequently edited blocks are being replaced with normal data-driven components.
- Brooklands is only a technical reference and must not be edited.

## Main rule

Do not make new user-facing blocks in Tilda Zero. New or replaced blocks should be normal HTML rendered from `scripts/prepare-pages.js`, styled in `assets/app.css`, and driven by `_data/site.js`.

When deleting Tilda/Zero content, delete the actual `.tn-elem` and its related CSS rules. Do not just empty the text or hide it.

## Important data

Frequently edited content lives in `_data/site.js`:

- `brandName`
- `contacts`
- `contactBlock`
- `footerLinks`
- `consultation`
- `home`
- `services`
- `reviews`
- `pages`
- `qa`
- `tildaRecords`

Current temporary public data:

- Phone: `+70000000000`
- Email: `centre@sappodetailing.ru`
- Address: `Самара`
- Hours: `Пн–Вс: 9:00 – 20:00`

## Normal components already introduced

- Home services block with 10 service cards.
- Home reviews slider.
- Consultation CTA on `/vse-uslugi/` and `/price/`.
- Home contact block.
- Bottom footer links block.
- Stable text replacement for the former logo position: `Название студии`.

## Recent visual/content decisions

- Remove old Санкт-Петербург references. Do not replace with a final city yet unless the user asks; test address is `Самара`.
- Search widgets on services and price pages are removed.
- Training/education content is removed from services.
- Footer bottom block contains only:
  - left column: `Услуги`, `Прайс-лист`, `Контакты`
  - right column: `Политика конфиденциальности`, `Пользовательское соглашение`
- Contact page main block no longer has the `Напишите нам` column. It shows phone/email on the left and address/hours in the middle.

## Useful commands

```bash
npm run quick:build
npm run quick:home
npm run quick:services
npm run quick:price
npm run quick:contact
npm run quick:key
npm run quick:css
npm run check:links
npm run qa:key
npm run verify:key
npm run qa:snapshot -- http://127.0.0.1:8093/contact/ "#rec351450099"
```

## Migration direction

The next major task should be a careful migration away from Tilda Zero, starting with a full normal component replacement for the contact page and then moving through header, footer, home hero, gallery, price, services, and service detail pages.

For each replacement:

1. Capture the current visual baseline.
2. Map the relevant Tilda records and `data-elem-id` elements.
3. Build a normal component using `_data/site.js`.
4. Replace the record during `prepare-pages`.
5. Run build, link checks, QA checks, and visual snapshots.
6. Only then remove the old Tilda record from output.
