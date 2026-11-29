import type { AtprotoSyncConfig } from '@scottnath/devx/atproto';

/**
 * Publishes each built state page (dist/locations/{slug}/index.html) as a
 * standard.site document under the howspotdoing.com account. Run after
 * `npm run build:full`, before deploy: `npm run sync:atproto`.
 *
 * The /locations/united-states/{slug}/ aliases are one level deeper, so the
 * include pattern leaves them out.
 */
export default {
  siteUrl: 'https://howspotdoing.com',
  // CI passes ATP_IDENTIFIER as '' when that secret is unset, so use || not ??.
  identifier: process.env.ATP_IDENTIFIER || 'howspotdoing.com',
  html: {
    dir: 'dist',
    include: ['locations/*/index.html'],
    contentSelector: 'main',
    // Prev/next links, the larger duplicate badge, and the marks summary that
    // the questions below repeat.
    contentExclude: ['nav.prevnext', '.badge-d', '.marks'],
  },
  publication: {
    name: "How's Pot Doing?",
    description:
      'Cannabis legality for every US state, scored 0–100 from official .gov sources, with a cited government quote for every answer.',
    iconPath: 'public/hows-pot-doing-square.png',
    theme: {
      accent: '#004d00',
      background: '#ffffff',
      foreground: '#111111',
      accentForeground: '#ffffff',
    },
  },
} satisfies AtprotoSyncConfig;
