// Finding a song's 30-second clip on iTunes, for songs that don't have one
// saved in src/data/soundboard.ts.
export interface Track {
  trackName?: string;
  artistName?: string;
  /** the clip */
  previewUrl?: string;
  /** the song's page on Apple Music */
  trackViewUrl?: string;
}
interface Wanted {
  title: string;
  artist: string;
  apple?: string;
}

const songId = (apple?: string) => (apple ? new URL(apple).searchParams.get('i') : null);

/** Where to ask: by song id if the Apple Music address has one, by name if not. */
export function question({ title, artist, apple }: Wanted): string {
  const id = songId(apple);
  return `https://itunes.apple.com/${id ? `lookup?id=${id}` : `search?media=music&entity=song&limit=25&term=${encodeURIComponent(`${title} ${artist}`)}`}`;
}

/** The right one of the answers: by this artist, with the closest title. */
export function choose(tracks: Track[], { title, artist, apple }: Wanted): Track | undefined {
  const playable = tracks.filter((t) => t.previewUrl);
  if (songId(apple)) return playable[0];
  const plain = (s = '') => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const wanted = plain(title);
  const off = (t: Track) => (plain(t.trackName) === wanted ? 0 : plain(t.trackName).startsWith(wanted) ? 1 : 2);
  return playable.filter((t) => plain(t.artistName).includes(plain(artist).slice(0, 8))).sort((a, b) => off(a) - off(b))[0];
}

/**
 * Ask while GitHub is building the site, so the clip is in the page and nobody's
 * browser has to. An iPhone can't: Apple sends its question to the Music app.
 * If Apple doesn't answer, the site is still published, without the clip.
 */
export async function askFromBuild(song: Wanted): Promise<Track | undefined> {
  for (const wait of [0, 2000, 6000]) {
    await new Promise((done) => setTimeout(done, wait));
    // Not AbortSignal.timeout(): Node may exit, half-way through the build,
    // when that is the only thing left to wait for.
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 6000);
    try {
      const reply = await fetch(question(song), { signal: abort.signal });
      if (reply.ok) return choose(((await reply.json()) as { results: Track[] }).results, song);
    } catch {
      // try again
    } finally {
      clearTimeout(timer);
    }
  }
  return undefined;
}
