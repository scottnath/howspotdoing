import type { AtprotoSyncConfig } from '@scottnath/devx/atproto';

/**
 * Publishes each state page as a standard.site document under the
 * howspotdoing.com account. `npm run sync:atproto` generates the documents
 * (utils/atproto-documents.ts) and runs the devx sync.
 */
export default {
  siteUrl: 'https://howspotdoing.com',
  identifier: process.env.ATP_IDENTIFIER ?? 'howspotdoing.com',
  contentDir: '.atproto/locations',
  postPathPrefix: '/locations',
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
  statePath: 'atproto-state.json',
  syndicationPath: 'atproto-syndication.json',
  wellKnownDir: 'public/.well-known',
  defaultOgPath: 'public/social-cards/site.png',
} satisfies AtprotoSyncConfig;
