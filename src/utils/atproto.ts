/**
 * Build-time lookup of the standard.site document published for a state page.
 * `npm run sync:atproto` writes atproto-state.json (DID + record key per path);
 * before the first sync there is no file and pages render without the tag.
 */
import { readFileSync } from 'node:fs';
import { generateDocumentLinkTag } from '@scottnath/devx/atproto';

interface State {
  did: string;
  documentRkeys: Record<string, string>;
}

let cached: State | null | undefined;

const readState = (): State | null => {
  if (cached !== undefined) return cached;
  try {
    cached = JSON.parse(readFileSync('atproto-state.json', 'utf8')) as State;
  } catch {
    cached = null;
  }
  return cached;
};

/** `<link rel="site.standard.document" …>` for `/locations/{slug}`, or null. */
export function documentLinkTag(slug: string): string | null {
  const state = readState();
  const rkey = state?.documentRkeys?.[`/locations/${slug}`];
  return state?.did && rkey ? generateDocumentLinkTag(state.did, rkey) : null;
}
