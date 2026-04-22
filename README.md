# SAPPODETAILING static mirror

Independent Eleventy project generated from the allowed reference site `https://sappodetailing.ru/`.

## Run

```bash
npm install
npm run build
npm run start
```

## Fast edit loop

Use targeted commands while editing, then run the full checks when a group of changes is ready.

```bash
npm run quick:home
npm run quick:services
npm run quick:price
npm run quick:contact
npm run quick:key
npm run quick:css
npm run verify:key
```

## Notes

- Brooklands was used only as a technical reference for Eleventy, npm scripts, static assets, `_data`, and Netlify config patterns.
- Directus is not connected. CMS-ready values live in `_data/site.js` and `_data/routes.js`.
- Third-party analytics, pixels, and remote CRM submission are disabled. Forms use a frontend mock-submit in `assets/app.js`.
- Safe edit workflow is documented in `docs/SAFE_WORKFLOW.md`.
- Current project state and migration rules are documented in `docs/PROJECT_STATE.md`.
