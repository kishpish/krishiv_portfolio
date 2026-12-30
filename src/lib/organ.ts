// "Take Me Out to the Ball Game" on a ballpark organ. The song is from 1908
// and in the public domain, so the browser can just play it from the notes.

const TEMPO = 180; // three beats to the bar, so a bar lasts a second
const BEAT = 60 / TEMPO;

// Each bar is its chord, then note:beats pairs. A `-` keeps the chord from the
// bar before, and a `~` keeps the last note going.
const CHORUS = `
C  c4:2 c5:1       | - a4 g4 e4 | G7 g4:3     | - d4:3
C  c4:2 c5:1       | - a4 g4 e4 | G7 g4:3     | - ~:2 r
A7 a4 g#4 a4       | - e4 f4 g4 | Dm a4:2 f4  | - d4:3
D7 a4:2 a4         | - a4 b4 c5 | G7 d5 b4 a4 | - g4 e4 d4
C  c4:2 c5:1       | - a4 g4 e4 | G7 g4:3     | - d4:2 d4
C  c4:2 d4         | C7 e4 f4 g4 | F a4:3     | - ~ a4 b4
F  c5:3            | F#o c5:3   | C/G c5 b4 a4 | A7 g4 f#4 g4
D7 a4:3            | G7 b4:3    | C c5:3      | - r:3
`;

// bass note, then the notes of the chord
const CHORDS: Record<string, string[]> = {
  C: ['c2', 'e3', 'g3', 'c4'],
  C7: ['c2', 'e3', 'a#3', 'c4'],
  'C/G': ['g2', 'e3', 'g3', 'c4'],
  G7: ['g2', 'f3', 'g3', 'b3'],
  A7: ['a2', 'e3', 'g3', 'c#4'],
  Dm: ['d2', 'f3', 'a3', 'd4'],
  D7: ['d2', 'f#3', 'a3', 'c4'],
  F: ['f2', 'f3', 'a3', 'c4'],
  'F#o': ['f#2', 'f#3', 'a3', 'c4'],
};
// where the bass goes in the second bar of the same chord
const FIFTH: Record<string, string> = { c2: 'g2', g2: 'd2', a2: 'e2', d2: 'a2', f2: 'c2' };

const SEMITONES: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function hertz(note: string): number {
  const [, letter, sharp, octave] = /^([a-g])(#?)(\d)$/.exec(note)!;
  const midi = 12 * (Number(octave) + 1) + SEMITONES[letter] + (sharp ? 1 : 0);
  return 440 * 2 ** ((midi - 69) / 12);
}

export interface Note {
  part: 'melody' | 'chord' | 'bass';
  hertz: number;
  at: number;
  length: number;
}

/** The whole chorus as a list of notes, in seconds. */
export function score(): { notes: Note[]; length: number } {
  const notes: Note[] = [];
  const melody: Note[] = [];
  const bars = CHORUS.split(/[|\n]/).map((b) => b.trim()).filter(Boolean);
  let chord = 'C';
  let held = 0;
  bars.forEach((bar, i) => {
    const [name, ...tune] = bar.split(/\s+/);
    held = name === '-' ? held + 1 : 0;
    if (name !== '-') chord = name;
    const start = i * 3 * BEAT;
    const last = i >= bars.length - 2;

    const [root, ...triad] = CHORDS[chord];
    if (!last) {
      notes.push({ part: 'bass', hertz: hertz(held % 2 ? (FIFTH[root] ?? root) : root), at: start, length: BEAT * 0.9 });
      for (const beat of [1, 2]) for (const n of triad) notes.push({ part: 'chord', hertz: hertz(n), at: start + beat * BEAT, length: BEAT * 0.5 });
    } else if (i === bars.length - 2) {
      // hold the last chord
      for (const n of [root, ...triad]) notes.push({ part: n === root ? 'bass' : 'chord', hertz: hertz(n), at: start, length: BEAT * 4.5 });
    }

    let beat = 0;
    for (const step of tune) {
      const [n, beats = '1'] = step.split(':');
      const length = Number(beats) * BEAT;
      if (n === '~') melody.at(-1)!.length += length;
      else if (n !== 'r') melody.push({ part: 'melody', hertz: hertz(n), at: start + beat * BEAT, length: last ? BEAT * 4.5 : length * 0.93 });
      beat += Number(beats);
    }
    if (beat !== 3) throw new Error(`bar ${i + 1} has ${beat} beats: ${bar}`);
  });
  return { notes: [...melody, ...notes], length: bars.length * 3 * BEAT };
}

// Drawbars: how loud each pipe is, as a multiple of half the written pitch.
const PIPES = [1, 3, 2, 4, 6, 8, 10, 12, 16];
const DRAWBARS = {
  melody: [0.35, 0.3, 1, 0.75, 0.35, 0.5, 0.12, 0.16, 0.3],
  chord: [0, 0, 1, 0.5, 0.18, 0.14, 0, 0, 0.05],
  bass: [0.4, 0, 1, 0.55, 0.2, 0.25, 0, 0, 0],
};
const LEVEL = { melody: 0.2, chord: 0.062, bass: 0.2 };

/** Start the chorus at `at`. Call `stop` to cut it off. */
export function playOrgan(ctx: BaseAudioContext, out: AudioNode, at: number) {
  const { notes, length } = score();

  const waves = Object.fromEntries(
    Object.entries(DRAWBARS).map(([part, bars]) => {
      const imag = new Float32Array(17);
      PIPES.forEach((n, i) => (imag[n] = bars[i]));
      return [part, ctx.createPeriodicWave(new Float32Array(17), imag)];
    }),
  );

  const organ = ctx.createGain();
  // the spinning speaker: pitch and loudness wobbling together
  const spin = ctx.createOscillator();
  spin.frequency.value = 6.4;
  const pitch = ctx.createGain();
  pitch.gain.value = 9;
  const swell = ctx.createGain();
  swell.gain.value = 0.11;
  spin.connect(pitch);
  spin.connect(swell).connect(organ.gain);

  // the ballpark: a tinny loudspeaker and a couple of echoes off the stands
  const thin = ctx.createBiquadFilter();
  thin.type = 'highpass';
  thin.frequency.value = 130;
  const dull = ctx.createBiquadFilter();
  dull.type = 'lowpass';
  dull.frequency.value = 5200;
  const level = ctx.createGain();
  organ.connect(thin).connect(dull).connect(level);
  for (const [delay, gain, cutoff] of [[0.13, 0.2, 2600], [0.29, 0.13, 1800], [0.47, 0.07, 1300]]) {
    const late = ctx.createDelay(1);
    late.delayTime.value = delay;
    const far = ctx.createBiquadFilter();
    far.type = 'lowpass';
    far.frequency.value = cutoff;
    const soft = ctx.createGain();
    soft.gain.value = gain;
    dull.connect(late).connect(far).connect(soft).connect(level);
  }
  level.connect(out);

  const playing: AudioScheduledSourceNode[] = [spin];
  spin.start(at);
  spin.stop(at + length + 1);
  for (const n of notes) {
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(waves[n.part]);
    osc.frequency.value = n.hertz / 2;
    pitch.connect(osc.detune);
    const env = ctx.createGain();
    const from = at + n.at;
    const to = from + n.length;
    env.gain.setValueAtTime(0, from);
    env.gain.linearRampToValueAtTime(LEVEL[n.part], from + 0.008);
    env.gain.setValueAtTime(LEVEL[n.part], to);
    env.gain.linearRampToValueAtTime(0, to + 0.03);
    osc.connect(env).connect(organ);
    osc.start(from);
    osc.stop(to + 0.04);
    playing.push(osc);
  }

  return {
    length,
    stop() {
      const now = ctx.currentTime;
      level.gain.setValueAtTime(1, now);
      level.gain.linearRampToValueAtTime(0, now + 0.06);
      for (const node of playing) node.stop(now + 0.08);
      setTimeout(() => level.disconnect(), 200);
    },
  };
}
