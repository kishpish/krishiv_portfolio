// Loads src/data/canonical.yaml once at build time and validates it, so a typo
// in the data file fails the build loudly instead of shipping a broken page.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { load as parseYaml } from 'js-yaml';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.url() });

const schema = z.object({
  person: z.object({
    name: z.string(),
    given_name: z.string(),
    family_name: z.string(),
    tagline: z.string(),
    location: z.string(),
    email: z.email(),
    affiliation: z.object({
      role: z.string(),
      group: z.string(),
      group_url: z.url(),
      institute: z.string(),
      institute_short: z.string(),
      institute_url: z.url(),
      university: z.string(),
      university_short: z.string(),
      advisor: z.string(),
      since: z.string(),
    }),
    education: z.object({
      school: z.string(),
      place: z.string(),
      class_of: z.number(),
      coursework_beyond: z.string(),
    }),
    profiles: z.object({
      github: z.url(),
      github_handle: z.string(),
      linkedin: z.url(),
      orcid: z.url(),
      orcid_id: z.string(),
      scholar: z.url().nullable(),
      x: z.url().nullable(),
    }),
  }),
  images: z.record(
    z.string(),
    z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() }),
  ),
  me_page: z.object({
    photo_caption: z.string(),
    /** one paragraph per item */
    passage: z.array(z.string()),
    /** the note saying the page is not finished */
    wip: z.string(),
  }),
  cv: z.object({ path: z.string(), updated_fallback: z.string(), label: z.string() }),
  site: z.object({ title: z.string(), description: z.string(), repo: z.url() }),
  research_statement: z.object({
    hero: z.string(),
    short: z.string(),
    interests: z.array(z.string()),
  }),
  current_work: z.array(z.object({ title: z.string(), note: z.string() })),
  publications: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      authors: z.array(z.string()),
      venue: z.string(),
      /** the venue's full name, for the publication list */
      venue_long: z.string().optional(),
      year: z.number(),
      status: z.enum(['preprint', 'accepted', 'published']),
      /** where a preprint has been sent, if it has */
      submitted_to: z.string().optional(),
      /** the city it was presented in, once it has been */
      presented: z.string().optional(),
      doi: z.string().optional(),
      links: z.array(link).default([]),
      note: z.string().optional(),
      project: z.string().optional(),
    }),
  ),
  talks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      venue: z.string(),
      year: z.number(),
      kind: z.string(),
      note: z.string().optional(),
      href: z.url().optional(),
    }),
  ),
  honors: z.array(
    z.object({
      year: z.string(),
      title: z.string(),
      org: z.string(),
      detail: z.string().optional(),
      href: z.url().optional(),
      featured: z.boolean().optional(),
    }),
  ),
  positions: z.array(
    z.object({
      org: z.string(),
      role: z.string(),
      advisor: z.string().optional(),
      period: z.string(),
      summary: z.string(),
      href: z.url().optional(),
    }),
  ),
  media: z.array(
    z.object({ id: z.string(), title: z.string(), outlet: z.string(), year: z.number(), href: z.url() }),
  ),
});

export type Canonical = z.infer<typeof schema>;
export type Publication = Canonical['publications'][number];

const file = path.join(process.cwd(), 'src/data/canonical.yaml');
const parsed = schema.safeParse(parseYaml(fs.readFileSync(file, 'utf8')));
if (!parsed.success) {
  throw new Error(`src/data/canonical.yaml failed validation:\n${parsed.error.message}`);
}

export const data: Canonical = parsed.data;

/** Collapse folded YAML whitespace in long strings. */
export const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

export function publication(id: string): Publication {
  const pub = data.publications.find((p) => p.id === id);
  if (!pub) throw new Error(`Unknown publication id "${id}" (check src/data/canonical.yaml)`);
  return pub;
}

export const statusLabel: Record<Publication['status'], string> = {
  preprint: 'Preprint',
  accepted: 'Accepted',
  published: 'Published',
};

/** Where a paper is, for the cards: "Preprint on bioRxiv, 2025". */
export function standing(p: Publication): string {
  if (p.status === 'preprint') return `Preprint on ${p.venue}, ${p.year}`;
  return `${statusLabel[p.status]} at ${p.venue}${p.presented ? ` and presented in ${p.presented}` : ''}`;
}

/** First letter up, rest untouched. For free-text status values such as "in progress". */
export const sentence = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * The first sentence of a block of prose, for the places with a character
 * budget: meta descriptions and Open Graph cards. The project summaries open
 * with a concrete problem statement, which is what belongs there; the
 * technical detail that follows does not fit and would be truncated anyway.
 */
export function firstSentence(s: string, max = 240): string {
  const t = clean(s);
  const m = /[.!?](?=\s+[A-Z(\u00C0-\u024F]|$)/.exec(t);
  const out = m ? t.slice(0, m.index + 1) : t;
  return out.length <= max ? out : `${out.slice(0, max - 1).replace(/[\s,;:]+\S*$/, '')}\u2026`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * When the CV PDF was last changed, from git history (so the marker can never
 * go stale), falling back to cv.updated_fallback in the data file.
 */
function cvUpdated(): { iso: string; short: string; long: string } {
  let iso = data.cv.updated_fallback;
  try {
    const out = execSync('git log -1 --format=%cs -- public/cv.pdf', {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) iso = out;
  } catch {
    /* no git available: use the fallback */
  }
  const [y, m] = iso.split('-').map(Number);
  return { iso, short: `${MONTHS[m - 1]} ${y}`, long: `${MONTHS_LONG[m - 1]} ${y}` };
}

export const cv = { ...data.cv, updated: cvUpdated() };
