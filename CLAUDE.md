# Dhaka Western Valley — website

Website + admin for **Dhaka Western Valley** (gold infinity-heart logo), a planned town of residential plots at Hemayetpur, Savar, west of Dhaka. The company sells **land only** (residential plots) — no flats, no hotel shares.

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied on 2026-12-22 from the Pushpodhara Properties website (`D:\Pushpodhara Properties Ltd`, land-only with the Bangla front end; itself from Pushpo Homes → GCL Property `D:\goldeneye-website` → the Payload **website** template). "Goldeneye" stays only as the internal code name (`ge-` classes, `// Goldeneye:` markers); older changes are marked `// Pushpo:` and `// Pushpodhara:`, new changes `// Western Valley:`.

## Rules
- Work in phases (see `docs/PROGRESS.md`). After each phase: stop, commit, tag `phase-N`, wait for "go on".
- Report in short, easy English: what was built, where to click in the admin, what was assumed. The owner is a WordPress developer.
- **Keep everything from the default template** (Pages, Posts, Media, Categories, Users, Header/Footer, plugins, folder layout). Only ADD. Mark changes inside template files with a `// Western Valley:` comment.
- **No extra packages** without asking. Allowed: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (builder), `@payloadcms/storage-vercel-blob` (Media in Blob when `BLOB_READ_WRITE_TOKEN` is set, `npm run media:to-blob`).
- Single website. No multi-site, no `SITE_ID`.
- Localization: `en` (default) and `bn`, fallback to `en`. All human-readable text fields `localized: true`. Numbers, images, status and codes are not localized. Bangla front end (Phase 2): `/bn/…` routes in `app/(bangla)` sharing `src/views`; helpers in `src/i18n` (server: `setRequestLocale` / `getRequestLocale`; client: `useLocale`, `useT`, `Link` from `@/i18n/client` keeps /bn). Fixed labels: `t('English', 'বাংলা')` pairs; queries pass `locale`; `getCachedGlobal(slug, depth, locale)`. Bangla demo texts for globals / forms / page SEO: `npm run seed:bangla` (`scripts/seed-bangla-data.ts`).
- TypeScript. After changing collections/fields/admin components run `npm run generate:types` and `npm run generate:importmap`; `npm run build` must pass, `npm run lint` must have no errors.
- Windows, npm. Node `^22.23.5 || ^24.22.3` (Payload requirement).
- `project-sources/` = design files and prompts. Git-ignored. Read only for ideas, never commit. The approved home design (owner's **Option 3**) is in the GCL folder: `D:\goldeneye-website\project-sources\land-western-valley-options\option-3-charcoal-gold.html`.
- Git: commit + tag each phase on `main`. **Never push unless the owner asks.** Never commit `.env`.
- Env var names come from the template: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `PREVIEW_SECRET`. The owner pastes the database URL into `.env` — never ask for it in chat.
- Never touch the owner's own documents; prefix temporary test data with TEST and delete it.

## Land only
- `src/lib/property/constants.ts`: `SITE_BASE_TYPE = 'land'`, `baseTypeOptions` = Land only. The `BaseType` union still knows `flat` / `hotel` so the shared code compiles — don't offer them in the admin.
- **Project status** (labels Ready plots / Under development / Launching soon; values `ready` / `construction` / `upcoming`) shows on every property; `syncDerivedFields` keeps it for `SITE_BASE_TYPE`. Listing: Status filter always on; `/projects?status=ready` pre-selects.
- No Services / News / Careers pages or menu links (owner). Posts collection stays (template) but is not linked.
- Virtual tour: every project uses the same demo open-space tour for now (owner); per-property link in Page Sections.

## Data model / front end (inherited)
- Properties (`projects`), Property Types (templates), Property Categories (katha sizes, "chips"), Gallery tags. Plot grid builder (Property Section tab); hidden `baseType` + `handoverYear` set by `syncDerivedFields`.
- Single property page `/projects/<slug>` like GCL (site tour, plot grid, calculator, master plan, layouts, gallery, development progress, location, paperwork, payment plans, hold / enquiry / brochure forms → Form Submissions). All properties page `/projects` (texts in global `properties-page`, data in `src/lib/property/listingData.ts`).
- Page blocks (slugs `ge…`, config `src/blocks/page`, front `src/components/pageBlocks`); home blocks in `src/blocks/page/home.ts` + `src/components/pageBlocks/home`; forms rendered by `src/components/pageBlocks/LeadForm.tsx`. `geFlatSizes` = the **Plot sizes** block (slug kept).
- Page sections: `resolveSections()` in `src/lib/resolveSections.ts`; grid logic in `src/lib/property/section.ts`.
- Interactive property sections are client components: pass `baseType`, never the labels object (it contains functions).
- Admin: light theme `src/app/(payload)/goldeneye-admin.scss`; custom sidebar `src/components/admin/Nav` (add new collections there); dashboard `src/components/admin/Dashboard`.
- Schema changes in dev: never drop and add a column/table in the same push (drizzle asks an interactive question and the dev server hangs).
- Block `dbName` must include the parent table (e.g. ``dbName: ({ tableName }) => `${tableName}_blocks_progress` ``).

## Demo data
- `npm run seed` (`scripts/seed.ts`, data `scripts/seed-data.ts`, pages `seed-home.ts` / `seed-pages.ts` / `seed-more.ts`, generated land projects `seed-extra.ts`, `-- --properties=N`, default 9). Remove with `npm run seed:remove` (`-- --all`, `-- --dry-run`). `npm run user:password` sets an admin password.
- Plot map limit: max 6 rows × 6 columns per block (tab). Database is in Neon us-east-2 (slow from Dhaka): the dev table check takes ~5 min; seed with `$env:PAYLOAD_MIGRATING='true'; npm run seed` when the tables already exist, and don't edit collection/global config while a seed runs (deadlock).
- One template (Land), three sizes (3 / 5 / 10 katha, ৳9.5 Lakh per katha), three detailed projects = the three phases at Hemayetpur, Savar: North Valley (`north-valley`, Phase 1, ready), Lakeside (`lakeside`, Phase 2, under development), Hillview (`hillview`, Phase 3, launching). The 9 generated projects (`seed-extra.ts`) keep other place names.
- **Placeholders the owner must replace:** phone numbers (+880 1700-00000x), `info@dhakawesternvalley.com` and other emails, office addresses, prices, project facts, testimonials.

## Design
- Owner's **Option 3 — charcoal, gold & red**: charcoal sections, logo gold for numbers / main buttons, logo red for the `*word*` in headings and the white-text buttons, stone-white page, **square corners** (radius tokens 0 + `[class*='rounded-[']` rule in globals.css; `rounded-full` circles stay round; add `ge-round` to a `ge-btn` that must stay round).
- Tokens in `src/app/(frontend)/globals.css` (class names `ge-*`): `ink` #1f1d1a, `navy` #161513, `navy-2` #262420, `gold` #d9a521, `gold-light` #f2c64f (on dark), `gold-ink` #8a6107 (gold text on white), `gold-soft` #f6eed6, `brass` = `cta` = red #b0222b, `paper` #f8f7f4, `paper-2` #efede7, `line` #e3e0d8. `.ge-goldbtn` = gold button with charcoal text (button style "Gold").
- Home hero = split (charcoal text panel left, photo right with a white "Now selling" card); numbers strip (`geStats` dark) = gold with charcoal numbers, thin red line above.
- Logo: `src/components/WesternValleyLogo` (`WesternValleyLogo`, `WesternValleyMark`, `HEART_PATH`) — the infinity-heart traced from the owner's sign photo; DHAKA red, WESTERN gold (tall W and N), VALLEY red. Static copy `public/brand/western-valley-logo.svg`; favicon `public/favicon.svg` + `.ico`; share image `public/western-valley-og.png`.
- Fonts: Marcellus (display, no italic — `*word*` is upright and coloured), Manrope (body), Zilla Slab (logo words), Hind Siliguri (Bangla) via `next/font/google`. Admin: Marcellus via `src/components/admin/AdminFonts`.
- **The new design is the Home page since 27 Dec 2026** (owner: "make the new page as home page for all sites"): `npm run home:switch` gave it the slug `home`; the old home page is kept unpublished as `home-old`. `npm run home:switch -- --back` puts the old one back (then redeploy).
- **New home page "Carved in stone"** (30 Dec 2026, waits for the owner's approval; other pages follow only after it): page `/home-3` + `/bn/home-3` (`homeDesign: 'stone'`). The real master plan (17 March 2024) as a model of ivory stone and brass on garnet. Blocks `geStone…` in `src/blocks/page/stone.ts`, front `src/components/relief` (`world.js` = model, `SHOTS` = camera places, `plan.ts` = plot sizes), styles `home-stone.css` (only inside `.st`), texts `npm run home:stone` (`-- --publish`, `-- --refresh` writes the script's texts over the page), model data `public/model` (traced from the plan), films `public/film`, source files `project-sources/western-valley-files` (git-ignored). Facts come from the company flyer and price list of July 2026. **Never copy texts, design or stock pictures from westernvalleybd.com (a competitor built it), never claim RAJUK / environment approval of the project or use its testimonials.** The RAJUK letter there is only about the bridge.
- **Home page design "The living master plan"** (Dec 2026, approved by the owner; it replaced "The drive west", which the owner rejected, tag `home-drive-v1`): page `/` (was `/home-2`), chosen in Pages → sidebar **Home page design** (`homeDesign` = `town`). The whole town in 3D with every real plot from the admin (`plots.ts` reads the Property Sections of the projects): gold = free, houses = sold, fence = reserved. A click on a plot flies down to it and shows size, price and monthly payment. Scrolling moves the camera (`SHOTS` in `world.js`): town, plan from above, street cut open with the pipes, three phases, one plot in real size, gate. three.js r128 from CDN with checksum; without 3D the still picture `public/brand/town-from-the-sky.jpg` is shown. Code `src/components/homeTown`, styles `src/app/(frontend)/home-town.css`, content script `npm run home:town` (`-- --publish`). Own header and footer; the normal ones are hidden by `body:has(...)`. The first home page is not changed. Works at /home-2 and /bn/home-2.
