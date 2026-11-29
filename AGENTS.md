# AGENTS.md — howspotdoing

Guide for humans and AI agents working in this repository.

## What this repo is

The public website [howspotdoing.com](https://howspotdoing.com): a static Astro
site that renders cannabis legality data for all 50 US states, with a score per
state and a cited government quote per answer.

This repo **renders** the data. It does not own it.

```
hpd-research (data source of truth)          howspotdoing (this repo)
───────────────────────────────────          ────────────────────────
content/locations/hpd-<state>.json  ──sync──▶ src/content/locations/hpd-<state>.json
                                                        │
                                                        ▼
                                              Astro build → GitHub Pages
```

`src/content/locations/*.json` arrives via an automated sync PR from
[`scottnath/hpd-research`](https://github.com/scottnath/hpd-research) whenever its
`main` branch changes location data.

**Do not hand-edit `src/content/locations/*.json` here.** Change it in
`hpd-research` and let the sync PR carry it over, or the next sync will overwrite
your edit. If a fix must land here first (for example while a research branch is in
review), make the identical change in `hpd-research` in the same effort.

## The data being rendered

Each `src/content/locations/hpd-<state>.json` answers the **same eight questions**,
validated by `src/content.config.ts`:

| Key                   | Question                                            | Rendered where                           |
| --------------------- | --------------------------------------------------- | ---------------------------------------- |
| `RECREATIONAL`        | adult possession                                    | location page + comparison table + score |
| `RECREATIONAL_STORE`  | adult purchase in a store                           | location page + comparison table + score |
| `RECREATIONAL_GROW`   | adult home cultivation                              | location page + comparison table + score |
| `RECREATIONAL_PUBLIC` | consumption in parks/sidewalks/outdoor public space | location page only                       |
| `RECREATIONAL_ONSITE` | on-site consumption at public businesses            | location page only                       |
| `MEDICAL`             | patient possession                                  | location page + comparison table + score |
| `MEDICAL_STORE`       | patient purchase in a store                         | location page + comparison table + score |
| `MEDICAL_GROW`        | patient home cultivation                            | location page + comparison table + score |

Definitions live in `hpd-research/docs/questions.md`. Two of the eight are
intentionally informational: `RECREATIONAL_PUBLIC` and `RECREATIONAL_ONSITE` are
shown on the location page but are excluded from the score and from the comparison
table on `/locations`.

Per-question fields: `answer`, `gov_quote` (rendered as the blockquote),
`gov_section` (stored context, not rendered), `url` (the citation link),
`question` (the rendered heading), `validation`, `validation_notes`,
`requires_browser` (audit-only; not rendered). Per-location:
`primaryGovUrl` renders as the "Official cannabis information" link.

There is no `summary` field. Do not add one to the schema.

## Legality score

`calculateLegality()` in `src/utils/legality.ts`, applied by the collection transform in `src/content.config.ts`:

```
RECREATIONAL yes          → 80   (+10 store, +10 grow)
else MEDICAL yes          → 30   (+10 store, +10 grow)
```

The transform in the collection schema also derives `title`, `answer`, `legality`,
and formats `lastResearch`/`lastUpdate` for display. Changing the formula changes
every page and every social card, so treat it as a product decision.

## Layout

```
src/content.config.ts        collection schema, answer/validation unions
src/utils/legality.ts        legality score (calculateLegality)
src/content/locations/       synced data (do not hand-edit)
src/pages/index.astro        home
src/pages/locations/         index (comparison table) + [...location] detail route
src/pages/about.astro        about
src/pages/social-card.astro  offscreen page Puppeteer screenshots
src/components/Location.astro  one state: score, official link, all eight questions
src/components/Question.astro  one question: heading, answer, quote, citation
src/components/Locations.astro comparison table of the six scoring answers
src/styles/global.css        global styles
utils/generate-social-cards.ts  Puppeteer social card generator
atproto.config.ts            ATProto publication + post-build sync config
docs/gov-quote-exists.json   latest exact-match quote audit snapshot
```

Location pages are generated twice per state: `/locations/<slug>` and
`/locations/united-states/<slug>`. Slugs are the filename minus the `hpd-` prefix.

## Tooling

Shared tooling comes from [`@scottnath/devx`](https://github.com/scottnath/devx)
(GitHub Packages; `.npmrc` maps the `@scottnath` scope). Astro, astro-seo,
Storybook, semantic-release, tsx, commander and the ATProto sync install
transitively from it — do not add them to `package.json` here. This repo
declares only what it alone uses. Node is 26 (`.nvmrc`). Commits use
[gitmoji](https://gitmoji.dev); `release.config.mjs` extends the devx preset
and `.github/workflows/release.yml` cuts GitHub releases from `main`.

Stories live beside components as `*.stories.ts`, use `preview.meta()` /
`meta.story()`, pass the component without a type cast, and give every story a
`play` function (`expect` from `storybook/test`).

## AT Protocol

Each built state page is also published to the atmosphere as a
[standard.site](https://standard.site/) `site.standard.document` record under the
`howspotdoing.com` account (`did:plc:3hlstnlnfz5ejjzpgdcinptg`), by the devx
sync reading the build output (`html` source in `atproto.config.ts`).

- The sync runs **after** `npm run build:full`, so the record carries the final
  page: title, description, the social card as `coverImage` (from `og:image`),
  `article:published_time`/`modified_time` (from `lastUpdate`/`lastResearch`),
  and the text of `<main>` as `textContent`.
- It writes each page's `<link rel="site.standard.document">` tag and
  `.well-known/site.standard.publication` into `dist/`, then deploy ships them.
- No state files: records are matched to pages by path and only rewritten when
  something changed. Nothing is committed back.
- Only `/locations/{slug}/` pages are published; the `united-states/` aliases are
  left out. Bluesky announcements are not made.

```bash
npm run build:full && npm run sync:atproto:dry-run   # preview what would publish
npm run sync:atproto                                 # needs ATPROTO_APP_PASSWORD
```

In CI, `.github/workflows/astro.yml` runs the sync between the build and the
deploy, once the `ATPROTO_APP_PASSWORD` secret exists.

## Commands

```bash
npm install
npm run dev          # dev server
npm run build        # site build
npm run build:full   # social cards + build (what CI deploys)
npm run typecheck    # astro check
npm test             # devx node:test runner with coverage (src/**/*.test.ts)
npm run storybook    # Storybook on port 6006
npm run build-storybook && npm run check:storybook  # every story pre-renders
npm run lint
npm run format
```

`npm run build` is the real check here: the content collection schema in
`src/content.config.ts` validates all 50 location files at build time, so a bad
synced JSON file fails the build rather than a test.

Deployment: `.github/workflows/astro.yml` runs `build:full` on push to `main` and
publishes `dist/` to the `gh-pages` branch. `.github/workflows/ci.yml` runs
typecheck, tests, the site build and the Storybook build on pull requests.

## Conventions

- TypeScript and ES modules; `.astro` components with scoped `<style>` blocks.
- Prettier config includes `prettier-plugin-astro`; `*.json` is in `.prettierignore`,
  so synced data keeps the formatting `hpd-research` wrote.
- Structured data matters here: location pages use schema.org `FAQPage`/`Question`
  markup. Keep `itemprop`/`itemtype` attributes intact when editing components.
- A quote is a legal citation. `gov_quote` may be paraphrased for a reader;
  `gov_section` is the verbatim excerpt that has to appear on `url`. Never
  render a quote without its `url`.

## Related documentation

| File                                    | What it covers                                           |
| --------------------------------------- | -------------------------------------------------------- |
| `README.md`                             | Orientation, build, content overview                     |
| `AGENTS.md`                             | This file                                                |
| `docs/research-process.md`              | Pointer to the research/audit process and audit snapshot |
| `hpd-research/AGENTS.md`                | Data rules, CLI, and research pipeline                   |
| `hpd-research/docs/questions.md`        | The eight questions and scoring                          |
| `hpd-research/docs/research-process.md` | Research and audit lifecycle                             |
