// Finding a song's 30-second clip on iTunes, for songs that don't have one
// saved in src/data/moodboard.ts.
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
  if (id) return `https://itunes.apple.com/lookup?id=${id}`;
  // explicit=No leaves the clean version of a song that has two
  return `https://itunes.apple.com/search?media=music&entity=song&explicit=No&limit=25&term=${encodeURIComponent(`${title} ${artist}`)}`;
}

/** The right one of the answers: by this artist, with the closest title. */
export function choose(tracks: Track[], { title, artist, apple }: Wanted): Track | undefined {
  const playable = tracks.filter((t) => t.previewUrl);
  if (songId(apple)) return playable[0];
  const plain = (s = '') => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const [song, singer] = [plain(title), plain(artist)];
  // The artist himself before a band that has his name in theirs, and the
  // plain recording before the live one.
  const off = (t: Track) =>
    (plain(t.artistName) === singer ? 0 : 4) + (plain(t.trackName) === song ? 0 : plain(t.trackName).startsWith(song) ? 1 : 2);
  return playable
    .filter((t) => plain(t.artistName).includes(singer.slice(0, 8)) && plain(t.trackName).startsWith(song.slice(0, 8)))
    .sort((a, b) => off(a) - off(b))[0];
}

/**
 * Ask while GitHub is building the site, so the clip is in the page and nobody's
 * browser has to. An iPhone can't: Apple sends its question to the Music app.
 * If Apple doesn't answer, the site is still published, without the clip.
 */
export async function askFromBuild(song: Wanted, turn = 0): Promise<Track | undefined> {
  // Apple turns away anyone who asks for a lot at once, so the songs take turns.
  for (const wait of [turn * 500, 3000, 9000, 20000]) {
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
