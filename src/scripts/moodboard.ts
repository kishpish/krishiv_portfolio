// Plays the songs on the moodboard: Apple's 30-second previews, one at a time.
import { choose, question, type Track } from '../lib/itunes';

/** Fifty milliseconds of nothing, as a WAV file. */
const SILENCE = `data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA${'gICA'.repeat(133)}`;

/** Ask iTunes. Apple answers other websites through a script that calls back. */
function ask(address: string): Promise<Track[]> {
  return new Promise((resolve, reject) => {
    const callbacks = window as unknown as Record<string, (answer: { results: Track[] }) => void>;
    const name = `itunes${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    const finish = () => {
      clearTimeout(timer);
      script.remove();
      // An answer that turns up late still needs something to call.
      callbacks[name] = () => {};
    };
    const fail = () => {
      finish();
      reject(new Error('No answer from iTunes'));
    };
    const timer = setTimeout(fail, 8000);
    callbacks[name] = ({ results }) => {
      finish();
      resolve(results);
    };
    script.onerror = fail;
    script.src = `${address}&callback=${name}`;
    document.head.append(script);
  });
}

/** Find the clip for a song that doesn't have one, or whose clip has gone. */
async function findClip(box: HTMLElement): Promise<string | undefined> {
  const { title = '', artist = '', apple } = box.dataset;
  const song = { title, artist, apple };
  return choose(await ask(question(song)), song)?.previewUrl;
}

export function initMoodboard(): void {
  const board = document.querySelector<HTMLElement>('[data-moodboard]');
  if (!board || board.dataset.ready) return;
  board.dataset.ready = 'true';

  const part = <T extends HTMLElement>(box: HTMLElement, name: string) => box.querySelector<T>(`[data-${name}]`)!;
  const status = document.querySelector<HTMLElement>('[data-status]')!;
  const done = new AbortController();
  const { signal } = done;

  const clip = new Audio();
  clip.preload = 'none';
  /** the box that's playing */
  let playing: HTMLElement | undefined;
  /** the last box that did, which keeps its links after the clip runs out */
  let last: HTMLElement | undefined;
  /** Whether that song's own clip is going yet. Until then the player holds the
      one before it, or silence. */
  let going = false;
  let frame = 0;

  const stop = () => {
    if (!playing) return;
    const box = playing;
    playing = undefined;
    going = false;
    cancelAnimationFrame(frame);
    clip.pause();
    box.classList.remove('is-on');
    part(box, 'play').setAttribute('aria-pressed', 'false');
    part(box, 'bar').style.transform = '';
  };
  /** Put the last box back to how it was before anyone touched it. */
  const tidy = () => {
    if (!last) return;
    part(last, 'links').hidden = true;
    part(last, 'by').textContent = last.dataset.artist!;
    status.textContent = '';
    last = undefined;
  };

  const tick = () => {
    if (!playing) return;
    // A clip that has started and is paused has either finished or been paused
    // from outside the page, on a phone's lock screen for one.
    if (going && clip.paused) return stop();
    const played = going ? clip.currentTime / clip.duration : 0;
    part(playing, 'bar').style.transform = `scaleX(${Math.min(1, played || 0).toFixed(4)})`;
    frame = requestAnimationFrame(tick);
  };

  /** Play an address. False if it can't be played. */
  const start = async (src: string) => {
    clip.src = src;
    try {
      await clip.play();
      return true;
    } catch {
      return false;
    }
  };

  async function press(box: HTMLElement) {
    const again = playing === box;
    stop();
    tidy();
    if (again) return;

    playing = last = box;
    box.classList.add('is-on');
    part(box, 'play').setAttribute('aria-pressed', 'true');
    part(box, 'links').hidden = false;
    frame = requestAnimationFrame(tick);

    // Safari on a phone only lets a player start from inside the tap itself, so
    // nothing may be waited for before this. Once it has started it can play
    // anything, so a song that has to be looked up starts on silence.
    clip.volume = 0.65;
    const saved = box.dataset.clip;
    const first = await start(saved ?? SILENCE);
    if (playing !== box) return;
    going = first && saved !== undefined;
    if (going) return;

    // No saved address, or it has stopped working.
    const found = await findClip(box).catch(() => undefined);
    if (playing !== box) return;
    const second = found !== undefined && (await start(found));
    if (playing !== box) return;
    going = second;
    if (going) box.dataset.clip = found;
    else {
      stop();
      part(box, 'by').textContent = status.textContent = "The clip didn't load.";
    }
  }

  board.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('[data-play]');
    if (button) void press(button.closest<HTMLElement>('[data-song]')!);
  });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      stop();
      tidy();
    },
    { signal },
  );
  document.addEventListener(
    'astro:before-swap',
    () => {
      stop();
      done.abort();
    },
    { signal },
  );
}
