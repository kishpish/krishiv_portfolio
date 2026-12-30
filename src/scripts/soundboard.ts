// The soundboard's player. Cards on the left page play sounds made in
// src/lib/sounds.ts. Cards on the right play Apple's 30-second previews, apart
// from the 1908 one, which is played from the notes in src/lib/organ.ts.
import { playOrgan } from '../lib/organ';
import { SOUNDS, type SoundName } from '../lib/sounds';

const RATE = 44100;
const buffers = new Map<SoundName, AudioBuffer>();
function bufferFor(name: SoundName): AudioBuffer {
  let buffer = buffers.get(name);
  if (!buffer) {
    const data = SOUNDS[name](RATE);
    buffer = new AudioBuffer({ length: data.length, numberOfChannels: 1, sampleRate: RATE });
    buffer.copyToChannel(data, 0);
    buffers.set(name, buffer);
  }
  return buffer;
}

let ctx: AudioContext | undefined;
let out: AudioNode;
/** Browsers only allow sound after a press, so this is called from one. */
function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    // keeps a pile of sounds on top of each other from distorting
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -5;
    limit.knee.value = 4;
    limit.ratio.value = 14;
    limit.attack.value = 0.002;
    limit.release.value = 0.12;
    limit.connect(ctx.destination);
    out = limit;
    // On iPhones, play even with the ringer switched off, the way music does.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
  }
  if (ctx.state !== 'running') void ctx.resume();
  return ctx;
}

/** Fifty milliseconds of nothing, as a WAV file. */
const SILENCE = `data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA${'gICA'.repeat(133)}`;

interface ITunesResult {
  previewUrl?: string;
  artistName?: string;
}

/** Ask iTunes for a song's preview, by id if there is one and by name if not. */
async function findClip(card: HTMLElement): Promise<string | undefined> {
  const { apple, title = '', artist = '' } = card.dataset;
  const id = apple && new URL(apple).searchParams.get('i');
  const query = id ? `lookup?id=${id}` : `search?media=music&entity=song&limit=10&term=${encodeURIComponent(`${title} ${artist}`)}`;
  const reply = await fetch(`https://itunes.apple.com/${query}`);
  if (!reply.ok) return undefined;
  const { results } = (await reply.json()) as { results: ITunesResult[] };
  const plain = (s = '') => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const match = id ? results[0] : results.find((r) => r.previewUrl && plain(r.artistName).includes(plain(artist).slice(0, 8)));
  return match?.previewUrl;
}

export function initSoundboard(): void {
  const board = document.querySelector<HTMLElement>('[data-soundboard]');
  const player = document.querySelector<HTMLElement>('[data-player]');
  if (!board || !player || board.dataset.ready) return;
  board.dataset.ready = 'true';

  const said = player.querySelector<HTMLElement>('[data-said]')!;
  const bar = player.querySelector<HTMLElement>('[data-progress]')!;
  const stopButton = player.querySelector<HTMLButtonElement>('[data-stop]')!;
  const cards = [...board.querySelectorAll<HTMLButtonElement>('[data-card]')];
  const byCode = new Map(cards.map((card) => [card.dataset.code, card]));
  const done = new AbortController();
  const { signal } = done;

  /** Show what's on the back of the card, and tick it off the checklist. */
  let shown: HTMLElement | undefined;
  const say = (card: HTMLElement, extra?: string) => {
    const row = document.getElementById(card.dataset.card!)!;
    row.classList.add('is-heard');
    player.hidden = false;
    const about = row.querySelector('.about')!.cloneNode(true) as HTMLElement;
    if (extra) about.append(Object.assign(document.createElement('p'), { textContent: extra }));
    said.replaceChildren(...about.childNodes);
    shown = card;
    label();
  };

  // ---------- Songs, one at a time
  interface Playing {
    card: HTMLButtonElement;
    progress: () => number;
    stop: () => void;
  }
  let playing: Playing | undefined;
  let frame = 0;
  const clip = new Audio();
  clip.preload = 'none';

  const label = () => {
    stopButton.hidden = !playing;
    if (!playing) return;
    stopButton.textContent = playing.card === shown ? 'Stop' : 'Stop song';
    stopButton.setAttribute('aria-label', `Stop ${playing.card.dataset.title}`);
  };
  const tick = () => {
    if (!playing) return;
    const p = playing.progress();
    bar.style.transform = `scaleX(${Math.min(1, p).toFixed(4)})`;
    if (p >= 1) stopSong();
    else frame = requestAnimationFrame(tick);
  };
  function stopSong() {
    if (!playing) return;
    const was = playing;
    playing = undefined;
    cancelAnimationFrame(frame);
    was.stop();
    was.card.classList.remove('is-on');
    was.card.setAttribute('aria-pressed', 'false');
    bar.style.transform = 'scaleX(0)';
    label();
  }

  async function playSong(card: HTMLButtonElement) {
    const again = playing?.card === card;
    stopSong();
    if (again) return;

    // Whether this song's own clip is going yet. Until then the player holds
    // the last one, or silence.
    let going = false;
    if (card.dataset.organ !== undefined) {
      const context = audio();
      const start = context.currentTime + 0.06;
      const organ = playOrgan(context, out, start);
      playing = { card, progress: () => Math.max(0, context.currentTime - start) / organ.length, stop: organ.stop };
    } else {
      // A clip that has started and is paused has either finished or been
      // paused from outside the page, on a phone's lock screen for one.
      const progress = () => (!going ? 0 : clip.paused ? 1 : clip.currentTime / clip.duration);
      playing = { card, progress, stop: () => clip.pause() };
    }
    const mine = playing;
    card.classList.add('is-on');
    card.setAttribute('aria-pressed', 'true');
    say(card);
    frame = requestAnimationFrame(tick);
    if (card.dataset.organ !== undefined) return;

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
    // Safari on a phone only lets a player start from inside the tap itself, so
    // nothing may be waited for before this. Once it has started it can play
    // anything, so a song that has to be looked up starts on silence.
    clip.volume = 0.65;
    const saved = card.dataset.clip;
    going = (await start(saved ?? SILENCE)) && saved !== undefined;
    if (going || playing !== mine) return;

    // No saved address, or it has stopped working.
    const found = await findClip(card).catch(() => undefined);
    if (playing !== mine) return;
    going = found !== undefined && (await start(found));
    if (going) card.dataset.clip = found;
    else if (playing === mine) {
      stopSong();
      say(card, "The clip didn't load.");
    }
  }

  // ---------- Things, as many at once as you like
  const timers = new Map<HTMLElement, number>();
  function playThing(card: HTMLButtonElement) {
    const context = audio();
    const source = context.createBufferSource();
    source.buffer = bufferFor(card.dataset.sound as SoundName);
    source.connect(out);
    source.start();
    // Take the class off and put it back so the animation starts again.
    clearTimeout(timers.get(card));
    card.classList.remove('is-on');
    void card.offsetWidth;
    card.classList.add('is-on');
    timers.set(card, window.setTimeout(() => card.classList.remove('is-on'), source.buffer.duration * 1000));
    say(card);
  }

  const press = (card: HTMLButtonElement) => (card.dataset.sound ? playThing(card) : void playSong(card));

  board.addEventListener('click', (event) => {
    const card = (event.target as Element).closest<HTMLButtonElement>('[data-card]');
    if (card) press(card);
  });
  stopButton.addEventListener('click', stopSong);
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') return stopSong();
      const card = byCode.get(event.code);
      if (card) press(card);
    },
    { signal },
  );
  document.addEventListener(
    'astro:before-swap',
    () => {
      stopSong();
      done.abort();
    },
    { signal },
  );

  // Work the sounds out ahead of time, one per idle moment, so the first press
  // isn't late.
  const waiting = cards.flatMap((card) => (card.dataset.sound ? [card.dataset.sound as SoundName] : []));
  const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
  const prepare = () => {
    const name = waiting.shift();
    if (!name || signal.aborted) return;
    bufferFor(name);
    idle(prepare);
  };
  idle(prepare);
}
