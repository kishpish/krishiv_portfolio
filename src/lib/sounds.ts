// The sounds on the left-hand page of the soundboard. There are no recordings:
// each one is worked out sample by sample the first time it's pressed, and the
// timings match the animations in src/components/cards.

const TAU = Math.PI * 2;

type Mode = [hertz: number, gain: number, decay: number];

/** Repeatable noise, so a card sounds the same every time. */
function noise(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
}

/** A two-pole filter that can be retuned while it runs. */
function filter(kind: 'low' | 'high' | 'band', rate: number, hertz: number, q = 0.707) {
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const tune = (f: number, width = q) => {
    const w = (TAU * Math.min(f, rate * 0.45)) / rate;
    const cos = Math.cos(w);
    const alpha = Math.sin(w) / (2 * width);
    const a0 = 1 + alpha;
    if (kind === 'band') {
      b0 = alpha / a0;
      b1 = 0;
      b2 = -b0;
    } else {
      const edge = kind === 'low' ? 1 - cos : 1 + cos;
      b1 = (kind === 'low' ? edge : -edge) / a0;
      b0 = b2 = edge / 2 / a0;
    }
    a1 = (-2 * cos) / a0;
    a2 = (1 - alpha) / a0;
  };
  tune(hertz);
  return {
    tune,
    run(x: number) {
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    },
  };
}

/** A stretch of silence to draw on. */
class Tape {
  readonly rate: number;
  readonly data: Float32Array<ArrayBuffer>;
  constructor(rate: number, seconds: number) {
    this.rate = rate;
    this.data = new Float32Array(Math.ceil(rate * seconds));
  }

  /** Mix in `fn(t)` for `seconds`, starting at `at`. */
  add(at: number, seconds: number, fn: (t: number) => number) {
    const from = Math.round(at * this.rate);
    const to = Math.min(this.data.length, from + Math.round(seconds * this.rate));
    for (let i = from; i < to; i++) this.data[i] += fn((i - from) / this.rate);
  }

  /** Something solid being hit: a handful of tones, each dying away. */
  ring(at: number, modes: Mode[], gain = 1) {
    const { data, rate } = this;
    const from = Math.round(at * rate);
    for (const [f, a, d] of modes) {
      // a * exp(-t / d) * sin(2πft), with each sample worked out from the two
      // before it because calling sin() for every one is far slower
      const keep = Math.exp(-1 / (d * rate));
      const turn = (TAU * f) / rate;
      const next = 2 * keep * Math.cos(turn);
      const loss = keep * keep;
      let y1 = (-a * gain * Math.sin(turn)) / keep;
      let y2 = (-a * gain * Math.sin(2 * turn)) / loss;
      const to = Math.min(data.length, from + Math.round(d * 7 * rate));
      for (let i = from; i < to; i++) {
        const y = next * y1 - loss * y2;
        y2 = y1;
        y1 = y;
        data[i] += y * Math.min(1, ((i - from) / rate) * 1500);
      }
    }
  }

  /** Put it in a room that takes `seconds` to go quiet. */
  room(seconds: number, mix: number, cutoff: number) {
    const { data, rate } = this;
    const wet = new Float32Array(data.length);
    const line = (samples: number) => new Float32Array(Math.round((samples * rate) / 44100));
    for (const size of [1116, 1277, 1422, 1557, 1617]) {
      const delay = line(size);
      const keep = 10 ** ((-3 * delay.length) / rate / seconds);
      const air = filter('low', rate, cutoff);
      for (let i = 0; i < wet.length; i++) {
        const j = i % delay.length;
        const y = air.run(delay[j]);
        delay[j] = data[i] + y * keep;
        wet[i] += y / 5;
      }
    }
    for (const size of [556, 225]) {
      const delay = line(size);
      for (let i = 0; i < wet.length; i++) {
        const j = i % delay.length;
        const y = delay[j] - 0.5 * wet[i];
        delay[j] = wet[i] + 0.5 * y;
        wet[i] = y;
      }
    }
    for (let i = 0; i < data.length; i++) data[i] += mix * wet[i];
  }

  /**
   * Bring the loudest sample to `peak` and take the end down to nothing.
   * `drive` above zero squashes the peaks, so short knocks come out louder.
   */
  done(peak: number, drive = 0) {
    const { data } = this;
    let top = 0;
    for (const x of data) top = Math.max(top, Math.abs(x));
    const squash = drive ? (x: number) => Math.tanh(x * drive) / Math.tanh(drive) : (x: number) => x;
    const fade = Math.round(this.rate * 0.03);
    for (let i = 0; i < data.length; i++) data[i] = peak * squash(data[i] / top) * Math.min(1, (data.length - 1 - i) / fade);
    return data;
  }
}

/** Ball into a glove. */
function pop(rate: number) {
  const tape = new Tape(rate, 0.7);
  const n = noise(3);
  const HIT = 0.09;
  const air = filter('band', rate, 500, 1.1);
  tape.add(0, HIT, (t) => {
    const u = t / HIT;
    air.tune(500 + 1100 * u * u);
    return air.run(n()) * u ** 3 * 0.3;
  });
  const crack = filter('band', rate, 2600, 0.5);
  const slap = filter('band', rate, 1150, 0.55);
  const palm = filter('band', rate, 380, 0.7);
  tape.add(HIT, 0.05, (t) => crack.run(n()) * 3.4 * Math.exp(-t / 0.0045));
  tape.add(HIT, 0.16, (t) => slap.run(n()) * 3 * Math.exp(-t / 0.013));
  tape.add(HIT, 0.2, (t) => palm.run(n()) * 3.4 * Math.exp(-t / 0.024));
  tape.ring(HIT, [[128, 0.7, 0.032], [214, 0.45, 0.026]]);
  tape.room(0.45, 0.2, 2600);
  return tape.done(0.96, 2.2);
}

/** A cardinal: three "what-cheer"s, then a run of quick rising notes. */
function cardinal(rate: number) {
  const tape = new Tape(rate, 2.9);
  const n = noise(5);
  const whistle = (at: number, seconds: number, from: number, to: number, bend: number, gain: number) => {
    let phase = 0;
    tape.add(at, seconds, (t) => {
      const u = t / seconds;
      phase += (TAU * from * (to / from) ** (u ** bend)) / rate;
      return gain * Math.min(1, t / 0.008, (1 - u) / 0.35) * (Math.sin(phase) + 0.04 * Math.sin(2 * phase));
    });
  };
  for (let i = 0; i < 3; i++) {
    whistle(0.02 + i * 0.44, 0.13, 2000, 4400 - i * 60, 1.5, 0.8);
    whistle(0.17 + i * 0.44, 0.16, 4700 - i * 70, 2500, 0.6, 1);
  }
  for (let i = 0; i < 9; i++) whistle(1.4 + i * 0.13, 0.075, 2300, 4600 - i * 45, 1.2, 0.92 - i * 0.035);
  // a little air, so it sounds like it's outside
  const field = filter('band', rate, 4500, 0.4);
  tape.add(0, 2.8, (t) => field.run(n()) * 0.02 * Math.min(1, t / 0.1, (2.8 - t) / 0.5));
  tape.room(1.3, 0.5, 5000);
  return tape.done(0.3);
}

/** Two iron plates knocked together, and the rattle after. */
function plates(rate: number) {
  const tape = new Tape(rate, 1.2);
  const n = noise(7);
  // cast iron: a crowd of tones that don't line up, gone quickly
  const iron: Mode[] = Array.from({ length: 30 }, (_, i) => {
    const f = 330 * 1.112 ** i * (1 + 0.045 * n());
    return [f, (0.55 + 0.45 * Math.abs(n())) * (f < 700 ? 0.7 : 1) * Math.min(1, (3600 / f) ** 0.8), 0.018 + 0.075 * Math.min(1, 1500 / f)];
  });
  const clank = (at: number, gain: number, pitch: number) => {
    const edge = filter('high', rate, 1500);
    tape.add(at, 0.05, (t) => edge.run(n()) * gain * 2.6 * Math.exp(-t / 0.0045));
    tape.ring(at, iron.map(([f, a, d]) => [f * pitch, a, d] as Mode), gain);
  };
  const floor = filter('low', rate, 260);
  tape.add(0.004, 0.25, (t) => floor.run(n()) * 9 * Math.exp(-t / 0.04));
  clank(0.004, 1, 1);
  clank(0.088, 0.62, 1.27);
  clank(0.162, 0.4, 0.98);
  clank(0.213, 0.27, 1.25);
  clank(0.249, 0.17, 1.01);
  clank(0.274, 0.1, 1.26);
  tape.room(0.7, 0.2, 3200);
  return tape.done(0.55, 1.3);
}

/** Through the net, then the ball on the floor of a gym. */
function swish(rate: number) {
  const tape = new Tape(rate, 2.7);
  const n = noise(11);
  const cord = filter('band', rate, 3000, 0.8);
  const body = filter('high', rate, 1100);
  tape.add(0.07, 0.36, (t) => {
    const u = t / 0.36;
    cord.tune(1900 + 3400 * Math.sin(Math.PI * Math.min(1, u * 1.25)));
    const flutter = 0.72 + 0.28 * Math.sin(TAU * 31 * t);
    return body.run(cord.run(n())) * 2.2 * flutter * Math.min(1, t / 0.03) * Math.exp(-Math.max(0, t - 0.06) / 0.075);
  });
  // Noise through a few resonances: the floor low down, the ball higher up.
  const bounce = (at: number, gain: number) => {
    for (const [f, q, level, d] of [[110, 6, 7, 0.05], [270, 7, 4, 0.035], [520, 10, 3.2, 0.045], [860, 12, 2.4, 0.05], [1250, 10, 1.2, 0.035]]) {
      const ball = filter('band', rate, f, q);
      tape.add(at, d * 8, (t) => ball.run(n() * (t < 0.006 ? 3 : 0.55)) * level * gain * Math.min(1, t * 2000) * Math.exp(-t / d));
    }
    const skin = filter('band', rate, 1800, 0.5);
    tape.add(at, 0.03, (t) => skin.run(n()) * 1.6 * gain * Math.exp(-t / 0.003));
  };
  [[0.56, 1], [1.02, 0.78], [1.38, 0.58], [1.66, 0.42], [1.87, 0.29], [2.02, 0.19]].forEach(([at, gain]) => bounce(at, gain * 1.15));
  tape.room(1.6, 0.35, 2600);
  return tape.done(0.62, 1.4);
}

/** A shot meter filling up, then the two notes for a perfect release. */
function release(rate: number) {
  const tape = new Tape(rate, 1.35);
  const steps = [0, 2, 4, 5, 7, 9, 11, 12];
  steps.forEach((s, i) => {
    const f = 330 * 2 ** (s / 12);
    const soft = filter('low', rate, 3800);
    tape.add(i * 0.054, 0.05, (t) => soft.run(Math.sin(TAU * f * t) > 0 ? 0.26 : -0.26) * Math.min(1, t / 0.002) * Math.min(1, (0.05 - t) / 0.008));
  });
  const bell = (at: number, f: number, gain: number) => tape.ring(at, [[f, 0.7, 0.24], [f * 2, 0.24, 0.16], [f * 3.01, 0.14, 0.09], [f * 5.4, 0.06, 0.04]], gain);
  bell(0.44, 1318.5, 0.9);
  bell(0.53, 1975.5, 1);
  tape.room(0.6, 0.12, 6000);
  return tape.done(0.42);
}

/** A small motor running up to speed through gears, and back down. */
function motor(rate: number) {
  const tape = new Tape(rate, 1.75);
  const n = noise(19);
  const RUN = 1.5;
  const box = filter('band', rate, 2400, 0.5);
  const brush = filter('band', rate, 4200, 0.6);
  let gear = 0;
  let shaft = 0;
  let slip = 0;
  tape.add(0, RUN, (t) => {
    const u = t / RUN;
    const speed = Math.max(0, Math.min(1, u / 0.34, (1 - u) / 0.3)) ** 0.8;
    slip += (n() - slip) * 0.01;
    gear += (TAU * (150 + 900 * speed) * (1 + slip * 0.5)) / rate;
    shaft += (TAU * (8 + 42 * speed)) / rate;
    let teeth = 0;
    for (let k = 1; k <= 12; k++) teeth += Math.sin(k * gear + k * k) / k ** 0.6;
    const load = 1 + 0.35 * Math.sin(shaft);
    return (box.run(teeth * load) * 0.5 + brush.run(n()) * 0.8) * Math.min(1, t / 0.012) * (0.15 + 0.85 * speed);
  });
  tape.room(0.4, 0.2, 3500);
  return tape.done(0.4, 1.2);
}

/** A kitchen timer going off. */
function timer(rate: number) {
  const tape = new Tape(rate, 1.4);
  for (let group = 0; group < 4; group++) {
    for (let i = 0; i < 2; i++) {
      tape.add(group * 0.35 + i * 0.115, 0.075, (t) => {
        const tone = Math.sin(TAU * 3120 * t) + 0.16 * Math.sin(TAU * 6240 * t) + 0.2 * Math.sin(TAU * 1560 * t);
        return tone * Math.min(1, t / 0.003, (0.075 - t) / 0.006);
      });
    }
  }
  return tape.done(0.26);
}

/** The two stops of a pipette, the drop, and the plunger coming back. */
function pipette(rate: number) {
  const tape = new Tape(rate, 1.05);
  const n = noise(23);
  const click = (at: number, gain: number, pitch: number) => {
    const snap = filter('high', rate, 2200);
    tape.add(at, 0.02, (t) => snap.run(n()) * gain * 0.7 * Math.exp(-t / 0.0014));
    tape.ring(at, [[820 * pitch, 0.45, 0.011], [1750 * pitch, 0.6, 0.008], [3150 * pitch, 0.5, 0.006], [4700 * pitch, 0.25, 0.004]], gain);
  };
  click(0.06, 0.85, 1);
  click(0.3, 1, 0.84);
  let phase = 0;
  tape.add(0.55, 0.3, (t) => {
    phase += (TAU * (620 + 1500 * (1 - Math.exp(-t / 0.035)))) / rate;
    return 0.95 * Math.min(1, t / 0.004) * Math.exp(-t / 0.032) * Math.sin(phase);
  });
  click(0.86, 0.55, 1.15);
  tape.room(0.3, 0.12, 4500);
  return tape.done(0.85);
}

/** Two beats, the way they sound through a stethoscope. */
function heartbeat(rate: number) {
  const tape = new Tape(rate, 1.75);
  const n = noise(29);
  const beat = (at: number, wide: number, f: number, gain: number) => {
    const chest = filter('low', rate, 240);
    const wall = filter('low', rate, 300);
    // Phone speakers can't play the rest, so they get this instead.
    const knock = filter('band', rate, 380, 0.8);
    const cloth = filter('low', rate, 570);
    let phase = 0;
    tape.add(at, wide * 8, (t) => {
      phase += (TAU * f * (1 + 0.25 * Math.exp(-t / 0.04))) / rate;
      const u = (t - wide * 1.7) / wide;
      const push = Math.exp((-u * u) / (u < 0 ? 0.7 : 1.9));
      const x = n();
      return gain * push * (wall.run(chest.run(Math.tanh(2 * Math.sin(phase)) + 1.4 * x)) + 2.5 * cloth.run(knock.run(x)));
    });
  };
  for (const at of [0.02, 0.88]) {
    beat(at, 0.034, 50, 1);
    beat(at + 0.28, 0.025, 62, 0.75);
  }
  return tape.done(0.98, 1.4);
}

export const SOUNDS = { pop, cardinal, plates, swish, release, motor, timer, pipette, heartbeat };
export type SoundName = keyof typeof SOUNDS;
