/**
 * Turns one synced location JSON file into the Markdown document that
 * `snath-devx atproto sync` publishes as a `site.standard.document`.
 * Pure and deterministic: the same JSON always produces the same file, so the
 * sync's content hash only changes when the data does.
 */
import {
  MEDICAL_KEYS,
  RECREATIONAL_KEYS,
  calculateLegality,
  type AnswerKey,
  type Answers,
} from './legality.ts';
import { longDate } from './marks.ts';

interface Result {
  answer?: unknown;
  gov_quote?: string;
  url?: string;
  question: string;
}

export interface LocationData {
  location: string;
  lastResearch: string;
  lastUpdate: string;
  primaryGovUrl?: string;
  results: Record<AnswerKey, Result>;
  answers: Answers;
}

/** "https://www.amcc.alabama.gov/faq/" → "amcc.alabama.gov" (as the page shows it). */
export const hostOf = (url: string): string =>
  url
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];

/** The answer line the location page shows (empty or null reads as NO). */
export const answerText = (answer: unknown): string =>
  answer == null || answer === '' ? 'NO' : String(answer);

/** Frontmatter values are single-line scalars in devx's parser. */
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

const question = (r: Result): string => {
  const lines = [
    `### ${oneLine(r.question)}`,
    '',
    `**${answerText(r.answer)}**`,
  ];
  if (r.gov_quote) {
    lines.push(
      '',
      ...r.gov_quote
        .trim()
        .split('\n')
        .map((l) => `> ${l}`.trimEnd())
    );
    if (r.url) lines.push('>', `> — [${hostOf(r.url)}](${r.url})`);
  }
  return lines.join('\n');
};

/** Path of the location page a document belongs to, e.g. `/locations/new-york/`. */
export const pagePath = (slug: string) => `/locations/${slug}/`;

/** Build the Markdown file (frontmatter + body) for one location. */
export function locationDocument(data: LocationData, slug: string): string {
  const name = data.location;
  const legality = calculateLegality(data.answers);
  const host = data.primaryGovUrl
    ? hostOf(data.primaryGovUrl)
    : 'official .gov sources';

  const frontmatter = [
    '---',
    `title: How's Pot Doing in ${oneLine(name)}?`,
    `description: Cannabis is ${legality}% legal in ${oneLine(name)}. Verified on ${host}.`,
    `date: ${data.lastUpdate}`,
    `tags: [cannabis, ${oneLine(name)}]`,
    // One Bluesky announcement per state would be 50 skeets on the first run.
    'crosspost: false',
    `ogImage: public/social-cards/${slug}.png`,
    '---',
  ];

  const intro = [
    `**Cannabis is ${legality}% legal in ${name}.**`,
    '',
    `Last researched ${longDate(data.lastResearch)}; last changed ${longDate(data.lastUpdate)}.`,
  ];
  if (data.primaryGovUrl) {
    intro.push(
      '',
      `Official cannabis information: [${host}](${data.primaryGovUrl})`
    );
  }

  const body = [
    intro.join('\n'),
    '## Recreational',
    ...RECREATIONAL_KEYS.map((k) => question(data.results[k])),
    '## Medical',
    ...MEDICAL_KEYS.map((k) => question(data.results[k])),
    `[Full report on How's Pot Doing](${pagePath(slug)})`,
  ];

  return `${frontmatter.join('\n')}\n${body.join('\n\n')}\n`;
}
