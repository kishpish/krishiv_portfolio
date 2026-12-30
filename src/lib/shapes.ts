// Small geometry helpers for the drawings on the soundboard cards.

const n = (v: number) => Number(v.toFixed(2));

/** A gear outline: straight-sided teeth between two radii. */
export function gear(cx: number, cy: number, outer: number, root: number, teeth: number): string {
  const step = (Math.PI * 2) / teeth;
  const pt = (r: number, a: number) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i ? 'L' : 'M'}${pt(root, a - step * 0.29)}L${pt(outer, a - step * 0.16)}L${pt(outer, a + step * 0.16)}L${pt(root, a + step * 0.29)}`;
  }
  return `${d}Z`;
}

/** A star with `points` tips, one of them straight up. */
export function star(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    d += `${i ? 'L' : 'M'}${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  }
  return `${d}Z`;
}

/** One seven-segment digit, drawn in a box `w` by `h` with strokes `t` thick. */
export function digit(value: number, x: number, y: number, w: number, h: number, t: number): string {
  const on = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'][value];
  const g = 1; // gap between segments
  const half = h / 2;
  const horizontal = (yy: number) =>
    `M${n(x + g)} ${n(yy)}l${n(t / 2)} ${n(-t / 2)}h${n(w - 2 * g - t)}l${n(t / 2)} ${n(t / 2)}l${n(-t / 2)} ${n(t / 2)}h${n(-(w - 2 * g - t))}Z`;
  const vertical = (xx: number, yy: number) =>
    `M${n(xx)} ${n(yy + g)}l${n(t / 2)} ${n(t / 2)}v${n(half - 2 * g - t)}l${n(-t / 2)} ${n(t / 2)}l${n(-t / 2)} ${n(-t / 2)}v${n(-(half - 2 * g - t))}Z`;
  const seg: Record<string, string> = {
    a: horizontal(y),
    g: horizontal(y + half),
    d: horizontal(y + h),
    f: vertical(x, y),
    b: vertical(x + w, y),
    e: vertical(x, y + half),
    c: vertical(x + w, y + half),
  };
  return [...on].map((s) => seg[s]).join('');
}

/** Runs of same-coloured pixels from a small text bitmap, as rects. */
export function pixels(rows: string[], x: number, y: number, size: number, ink: Record<string, string>) {
  const out: { x: number; y: number; w: number; h: number; fill: string }[] = [];
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; ) {
      const ch = row[c];
      let end = c + 1;
      while (end < row.length && row[end] === ch) end++;
      if (ink[ch]) out.push({ x: x + c * size, y: y + r * size, w: (end - c) * size, h: size, fill: ink[ch] });
      c = end;
    }
  });
  return out;
}
