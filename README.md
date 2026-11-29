# How's Pot Doing

Static Astro site that tracks cannabis legality by US state using official
government sources. Location pages are generated from JSON content files and
include a calculated legality score and shareable social cards.

Contributor guide: [AGENTS.md](AGENTS.md).

## Where the data comes from

```
hpd-research  ──sync PR──▶  howspotdoing  ──Astro build──▶  howspotdoing.com
(data owner)                (this repo)
```

The location JSON in `src/content/locations/` is **generated and owned by
[scottnath/hpd-research](https://github.com/scottnath/hpd-research)**, which
researches each answer, cites an official government page, and audits every quote.
When its `main` branch changes location data, a sync PR opens here.

Do not hand-edit files in `src/content/locations/` — the next sync overwrites them.
Fix the data in `hpd-research` instead. The research process, question definitions,
and quote rules are documented there:

- [Question definitions and scoring](https://github.com/scottnath/hpd-research/blob/main/docs/questions.md)
- [Research and audit process](https://github.com/scottnath/hpd-research/blob/main/docs/research-process.md)

## Quick start

Requires Node 26 (`.nvmrc`) and a GitHub token that can read packages, because
the shared tooling package `@scottnath/devx` is published to GitHub Packages
(`.npmrc` points the `@scottnath` scope there).

```bash
npm install
npm run dev
```

## Tooling

Astro, Storybook, semantic-release, the TypeScript checker and the test runner
all come from [`@scottnath/devx`](https://github.com/scottnath/devx); this repo
only declares the dependencies it alone uses (map data, Puppeteer, lint/format).

```bash
npm run typecheck        # astro check
npm run storybook        # component stories on port 6006
npm run build-storybook  # static Storybook (then npm run check:storybook)
```

## Build

```bash
npm run build
```

Full build including social card generation:

```bash
npm run build:full
```

## Social cards

Social card images are generated via Puppeteer from the `/social-card` page.
Images are written to `public/social-cards`.

```bash
# start a dev server automatically
npm run social-cards -- --with-server

# or run with an already running dev server
npm run dev
npm run social-cards
```

The generator uses port `4399` to avoid collisions with other dev servers.

## Content data

Location data lives in `src/content/locations/hpd-*.json` and is validated via
`src/content.config.ts`. Each file includes:

- `location` (string)
- `lastResearch` / `lastUpdate` (ISO timestamps)
- `primaryGovUrl` (optional official state cannabis site)
- `answers` (question key → `YES` / `NO` / future date, used to score legality)
- `results` (one report per question: `answer`, `gov_quote`, `gov_section`, `url`,
  `question`, `validation`, `validation_notes`)

Every state answers the same eight questions:

| Key                   | Question                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `RECREATIONAL`        | Is it legal for adults to possess cannabis?                                                                         |
| `RECREATIONAL_STORE`  | Is it legal for adults to buy cannabis in a store?                                                                  |
| `RECREATIONAL_GROW`   | Is it legal for adults to grow cannabis?                                                                            |
| `RECREATIONAL_PUBLIC` | Is it legal to consume cannabis in parks, on sidewalks, or similar outdoor public spaces?                           |
| `RECREATIONAL_ONSITE` | Is it legal for public businesses such as cafes, bars, or conference centers to allow on-site cannabis consumption? |
| `MEDICAL`             | Is it legal for medical marijuana patients to possess cannabis?                                                     |
| `MEDICAL_STORE`       | Is it legal for medical marijuana patients to buy cannabis in a store?                                              |
| `MEDICAL_GROW`        | Is it legal for medical marijuana patients to grow cannabis?                                                        |

Location pages render all eight. The comparison table on `/locations` shows the six
that affect the level of legality you're dealing with as it equates to alcohol.

Legality scoring:

- 80 points for recreational legal
- 30 points for medical-only legal
- +10 points if store purchases are allowed
- +10 points if home grow is allowed

The two public-consumption questions (`RECREATIONAL_PUBLIC`,
`RECREATIONAL_ONSITE`) are informational and score zero — they describe where you
may consume, not how legal the state is.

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

## Tests

```bash
npm test   # devx test runner with coverage (src/**/*.test.ts)
```

## Lint and format

```bash
npm run lint
npm run format
```
