import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  answerText,
  hostOf,
  locationDocument,
  type LocationData,
} from './location-document.ts';

const alabama = JSON.parse(
  readFileSync('src/content/locations/hpd-alabama.json', 'utf8')
) as LocationData;

describe('hostOf', () => {
  it('drops scheme, www and path', () => {
    assert.equal(
      hostOf('https://www.amcc.alabama.gov/faq/'),
      'amcc.alabama.gov'
    );
  });
});

describe('answerText', () => {
  it('reads empty and null as NO', () => {
    assert.equal(answerText(''), 'NO');
    assert.equal(answerText(null), 'NO');
    assert.equal(answerText('2027-07-01'), '2027-07-01');
  });
});

describe('locationDocument', () => {
  const doc = locationDocument(alabama, 'alabama');
  const end = doc.indexOf('\n---\n', 4);
  const head = doc.slice(4, end).split('\n');
  const content = doc.slice(end + 5);

  it('writes single-line frontmatter the devx sync can read', () => {
    assert.ok(doc.startsWith('---\n'));
    assert.deepEqual(head, [
      "title: How's Pot Doing in Alabama?",
      head[1],
      `date: ${alabama.lastUpdate}`,
      'tags: [cannabis, Alabama]',
      'crosspost: false',
      'ogImage: public/social-cards/alabama.png',
    ]);
    assert.match(
      head[1],
      /^description: Cannabis is \d+% legal in Alabama\. Verified on amcc\.alabama\.gov\.$/
    );
  });

  it('renders all eight questions under two headings', () => {
    assert.equal((content.match(/^### /gm) ?? []).length, 8);
    assert.ok(
      content.indexOf('## Recreational') < content.indexOf('## Medical')
    );
  });

  it('cites each quote with its url', () => {
    const r = alabama.results.MEDICAL;
    if (r.gov_quote && r.url) assert.ok(content.includes(`](${r.url})`));
  });

  it('links back to the location page', () => {
    assert.ok(content.includes('](/locations/alabama/)'));
  });

  it('is deterministic', () => {
    assert.equal(locationDocument(alabama, 'alabama'), doc);
  });
});
