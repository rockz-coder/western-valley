# Dhaka Western Valley — website

Website + admin for **Dhaka Western Valley** (gold infinity-heart logo), a planned town on the west bank of the Turag in Bongaon Union, Savar, opposite Mirpur. A project of Goldeneye Consortium Ltd. (GCL). The company sells **land only**: residential and commercial plots.

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied on 2026-12-22 from the Pushpodhara Properties website (`D:\Pushpodhara Properties Ltd`, land-only with the Bangla front end; itself from Pushpo Homes → GCL Property `D:\goldeneye-website` → the Payload **website** template). "Goldeneye" stays only as the internal code name (`ge-` classes, `// Goldeneye:` markers); older changes are marked `// Pushpo:` and `// Pushpodhara:`, new changes `// Western Valley:`.

## Rules
- Work in phases (see `docs/PROGRESS.md`). After each phase: stop, commit, tag `phase-N`, wait for "go on".
- Report in short, easy English: what was built, where to click in the admin, what was assumed. The owner is a WordPress developer.
- **Keep everything from the default template** (Pages, Posts, Media, Categories, Users, Header/Footer, plugins, folder layout). Only ADD. Mark changes inside template files with a `// Western Valley:` comment.
- **No extra packages** without asking. Allowed: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (builder), `@payloadcms/storage-vercel-blob` (Media in Blob when `BLOB_READ_WRITE_TOKEN` is set, `npm run media:to-blob`).
- Single website. No multi-site, no `SITE_ID`.
- Localization: `en` (default) and `bn`, fallback to `en`. All human-readable text fields `localized: true`. Numbers, images, status and codes are not localized. Bangla front end (Phase 2): `/bn/…` routes in `app/(bangla)` sharing `src/views`; helpers in `src/i18n` (server: `setRequestLocale` / `getRequestLocale`; client: `useLocale`, `useT`, `Link` from `@/i18n/client` keeps /bn). Fixed labels: `t('English', 'বাংলা')` pairs; queries pass `locale`; `getCachedGlobal(slug, depth, locale)`. Every page exists in both languages.
- TypeScript. After changing collections/fields/admin components run `npm run generate:types` and `npm run generate:importmap`; `npm run build` must pass, `npm run lint` must have no errors.
- Windows, npm. Node `^22.23.5 || ^24.22.3` (Payload requirement).
- `project-sources/` = design files and prompts. Git-ignored. Read only for ideas, never commit.
- Git: commit + tag each phase on `main`. **Never push unless the owner asks.** Never commit `.env`.
- Env var names come from the template: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `PREVIEW_SECRET`. The owner pastes the database URL into `.env` — never ask for it in chat.
- Never touch the owner's own documents; prefix temporary test data with TEST and delete it.

## The website (complete since 30 Dec 2026)
- Design **"The town across the river"**: river teal, mustard yellow, rice green, white; the real master plan (17 March 2024) as a 3D town. One design for every page, own header (sailing boat = how far you have read) and footer. Styles only inside `.st`: `src/app/(frontend)/home-stone.css` (basics, home sections) and `pages-stone.css` (sections of the other pages, menu panels, footer). Fonts Funnel Display / Funnel Sans, Bangla Anek Bangla.
- Pages are Payload **Pages** made of blocks `geStone…` (config `src/blocks/page/stone.ts`, front `src/components/relief/index.tsx`, one case per block) + `geAccordion` + `geText`. Slugs: `home, the-town, master-plan, plots-and-prices, location, site-today, how-to-buy, about, questions, careers, contact, privacy-policy, terms`; guides = Posts at `/blog`. Old addresses are redirected in `redirects.ts`.
- 3D home: `relief/world.js` (three.js r128 from CDN with checksum, data `public/model/town.json`), `Scene.tsx`, size finder `Picker.tsx` (they talk through `events.ts`; finder and town must always show the same choice). Without 3D a still picture stays.
- **Prices live in one place**: Pages → Home → block "Plot prices (calculator)". The calculator and the price table on other pages read them (`relief/priceData.ts`) when their own rows are empty.
- Forms: "Site visit request", "Contact message", "Job request" → Form Submissions. The dashboard counts the field `size`.
- Content script: `npm run website` (looks), `-- --write` (creates what is missing), `-- --write --replace=about,location` or `--replace=all` (writes again: overwrites edits made in the admin!). Texts `scripts/website/{home,pages,posts}.ts`, pictures `scripts/website/pictures` + `photos.ts`. `npm run website:clean` lists the old demo, `-- --delete` removes it (backup first).
- Hidden leftovers of the first demo (collections `projects`, `property-types`, `property-categories`, `gallery-tags`, global `properties-page`) stay in the config but are not in the menu and have no page.
- Two older home designs only in git: `home-drive-v1` (tag), "The living master plan" (before 30 Dec 2026), "Carved in stone" (`home-stone-v1`).

## Content rules
- The competitor's website (westernvalleybd.com) is a source of facts only. Never copy its texts or design; no stock or AI pictures from it.
- Never claim: approval of the project by RAJUK (only the company registration RAJUK/DC/REDMR-001262/24 is known), opening date of the bridge, plot counts of the drawing (10,289 drawn, the company says about 19,000), testimonials, profit.
- The RAJUK letter about the bridge is shown with its conditions. It says that land at the western approach is marked as water, farmland and flood-flow area in the detailed area plan.
- Idea pictures (3D town, bridge film, street picture) are always marked as ideas. Photos of people are not edited.
- In headings a new line is a new line and `*word*` is coloured. Bangla numbers from the server need `num(x, locale)`.

## Technical notes
- Schema changes in dev: never drop and add a column/table in the same push (drizzle asks a question and the server hangs). The live website does not change the schema by itself: run a script or `npm run dev` against that database first.
- Block `dbName` must include the parent table.
- Admin: light theme `src/app/(payload)/goldeneye-admin.scss`; sidebar `src/components/admin/Nav` (add new collections there); dashboard `src/components/admin/Dashboard`.
- Vercel keeps cached data between deploys; cache keys contain the deployment id (`src/utilities/deployKey.ts`).
- Logo `src/components/WesternValleyLogo`, copy `public/brand/western-valley-logo.svg`, favicon `public/favicon.*`, share picture `public/western-valley-og.png`.
