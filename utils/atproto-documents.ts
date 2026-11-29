/**
 * Writes one Markdown document per state into `.atproto/locations/` for
 * `snath-devx atproto sync` to publish as `site.standard.document` records.
 * The folder is generated and gitignored; atproto-state.json keeps the record
 * keys and content hashes between runs.
 *
 *   npm run atproto:documents
 */
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import config from '../atproto.config.ts';
import { slugOf } from '../src/utils/states.ts';
import {
  locationDocument,
  type LocationData,
} from '../src/utils/location-document.ts';

const SOURCE = 'src/content/locations';
const out = config.contentDir;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const files = readdirSync(SOURCE).filter((f) => /^hpd-.+\.json$/.test(f));
for (const file of files) {
  const data = JSON.parse(
    readFileSync(join(SOURCE, file), 'utf8')
  ) as LocationData;
  const slug = slugOf(file.replace(/\.json$/, ''));
  writeFileSync(join(out, `${slug}.md`), locationDocument(data, slug));
}
console.log(`Wrote ${files.length} documents to ${out}`);
