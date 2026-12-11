/* Method figures, in the deck's diagram language.
 * Each figure keeps the organisation of the paper's own method figure (same blocks, same flow),
 * drawn the way the research deck draws diagrams: flat cards, an ink outline for the main
 * module, blue-soft for audio and for the paper's contribution, a solid ink box for the final
 * output, thin gray arrows routed at right angles that stop just short of the edge they reach.
 * One viewBox width (560) for every figure, so type sizes match from paper to paper.
 * Colours are CSS variables (--f-*), so the figures follow the light and dark themes. */
window.FIGS = (() => {
  const IMG = window.FIGS_IMG || './static/images/figs/';
  const C = {
    ink: 'var(--ink)', text: 'var(--f-text)', mute: 'var(--mute)', line: 'var(--line)', card: 'var(--f-card)',
    fill: 'var(--f-fill)', blue: 'var(--blue)', soft: 'var(--f-soft)', arrow: 'var(--f-arrow)',
    gray: 'var(--f-gray)', gray2: 'var(--f-gray-2)', bg: 'var(--bg)',
  };
  const SZ = { label: 14, sub: 11.5, note: 12, caps: 10.5, mono: 10 };
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  // build order: every g() is one step of the reveal
  let I = 0;
  const g = (s) => `<g class="f-el" style="--i:${I++}">${s}</g>`;
  const st = (o) => Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => `${k}:${v}`).join(';');
  const r1 = (n) => Math.round(n * 10) / 10;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ── type ── */
  // Explicit baselines keep mixed text and nested tspans aligned in Safari and Chrome.
  const text = (x, y, s, o = {}) => {
    const size = o.size ?? SZ.label, lines = String(s).split('\n'), lh = size * 1.3, y0 = y - ((lines.length - 1) * lh) / 2;
    return `<text x="${x}" y="${r1(y0 + size * .34)}" text-anchor="${o.anchor ?? 'middle'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''} style="${st({
      'font-size': size + 'px', 'font-weight': o.weight ?? 400, fill: o.fill ?? C.ink, 'letter-spacing': o.ls, 'font-family': o.mono ? MONO : null })}">${
      lines.map((l, k) => `<tspan x="${x}" dy="${k ? r1(lh) : 0}">${l}</tspan>`).join('')}</text>`;
  };
  const caps = (x, y, s, fill = C.mute, anchor = 'start') => text(x, y, s.toUpperCase(), { size: SZ.caps, weight: 600, ls: '.12em', fill, anchor });
  const note = (x, y, s, o = {}) => text(x, y, s, { size: SZ.note, fill: C.mute, anchor: 'start', ...o });
  // a line of mixed text: [text, kind] with kind '' | 'mono' | 'ink' | 'blue' | 'b'
  const rich = (x, y, parts, size = SZ.note) => `<text x="${x}" y="${r1(y + size * .34)}" style="font-size:${size}px;fill:${C.text}">${parts.map(([t, k = '']) =>
    k === 'mono' ? `<tspan style="font-family:${MONO};font-size:${SZ.mono}px;fill:${C.mute}">${t.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</tspan>`
    : k === 'blue' ? `<tspan style="fill:${C.blue};font-weight:600">${t}</tspan>`
    : k === 'ink' ? `<tspan style="fill:${C.ink};font-weight:600">${t}</tspan>`
    : k === 'b' ? `<tspan style="fill:${C.ink};font-weight:600">${t}</tspan>`
    : `<tspan>${t}</tspan>`).join('')}</text>`;
  const tw = (s, size = SZ.label, weight = 500) => s.length * size * (weight >= 600 ? 0.56 : 0.53);

  /* ── shapes ── */
  const TONE = {
    plain: { fill: C.card, stroke: C.line, sw: 1.1, tc: C.ink },
    ink: { fill: C.card, stroke: C.ink, sw: 1.6, tc: C.ink },
    blue: { fill: C.soft, stroke: C.blue, sw: 1.3, tc: C.blue },
    tagblue: { fill: C.card, stroke: C.blue, sw: 1.3, tc: C.blue },
    gray: { fill: C.fill, stroke: 'none', sw: 0, tc: C.ink },
    soft: { fill: C.soft, stroke: 'none', sw: 0, tc: C.blue },
    solid: { fill: C.ink, stroke: C.ink, sw: 1, tc: C.bg },
  };
  const rect = (x, y, w, h, tone = 'plain', o = {}) => {
    const t = TONE[tone];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 4}" style="${st({ fill: o.fill ?? t.fill, stroke: o.stroke ?? t.stroke, 'stroke-width': o.sw ?? t.sw, 'stroke-dasharray': o.dash })}"/>`;
  };
  // a box with a centred label (and an optional muted second line)
  const box = (x, y, w, h, label, tone = 'plain', o = {}) => {
    const t = TONE[tone], cx = x + w / 2, cy = y + h / 2, size = o.size ?? SZ.label;
    let s = rect(x, y, w, h, tone, o);
    if (o.sub) s += text(cx, cy - 7.5, label, { size, weight: o.weight ?? 600, fill: t.tc }) + text(cx, cy + 9.5, o.sub, { size: SZ.sub, fill: tone === 'solid' ? C.bg : C.mute });
    else if (label) s += text(cx, cy, label, { size, weight: o.weight ?? 600, fill: t.tc });
    return s;
  };
  // a tag: a label in an outlined box sized to its text (the deck's "teacher" chips)
  const tag = (x, y, label, tone = 'ink', size = 12.5, w = tw(label, size, 600) + 22) => {
    return { w, s: box(x, y, w, 22, label, tone, { size, rx: 3 }) };
  };

  // right-angle path with softened corners
  const route = (pts, r = 6) => {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1), rr = Math.min(r, l1 / 2, l2 / 2);
      d += ` L${r1(x1 - ((x1 - x0) / l1) * rr)} ${r1(y1 - ((y1 - y0) / l1) * rr)} Q${x1} ${y1} ${r1(x1 + ((x2 - x1) / l2) * rr)} ${r1(y1 + ((y2 - y1) / l2) * rr)}`;
    }
    const [x, y] = pts[pts.length - 1];
    return d + ` L${r1(x)} ${r1(y)}`;
  };
  // an arrow along pts; the head's tip sits exactly on the last point
  const arrow = (pts, o = {}) => {
    const c = o.c ?? C.arrow, n = pts.length, [xa, ya] = pts[n - 2], [xb, yb] = pts[n - 1];
    const a = Math.atan2(yb - ya, xb - xa), L = 7, W = 3.4, bx = xb - L * Math.cos(a), by = yb - L * Math.sin(a);
    const body = pts.slice(0, n - 1).concat([[bx, by]]);
    // Normalise only animated strokes. Dashed feedback paths use SVG units.
    const attrs = o.dash ? 'class="f-ard"' : 'class="f-ar" pathLength="1"';
    return `<path ${attrs} d="${route(body)}" style="${st({ fill: 'none', stroke: c, 'stroke-width': o.sw ?? 1.5, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round' })}"/>`
      + `<polygon class="f-hd" points="${r1(xb)},${r1(yb)} ${r1(bx + W * Math.sin(a))},${r1(by - W * Math.cos(a))} ${r1(bx - W * Math.sin(a))},${r1(by + W * Math.cos(a))}" style="fill:${c}"/>`;
  };
  const line = (pts, o = {}) => `<path d="${route(pts)}" style="${st({ fill: 'none', stroke: o.c ?? C.arrow, 'stroke-width': o.sw ?? 1.5, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })}"/>`;

  /* ── media ── */
  const img = (src, x, y, w, h) => `<image href="${IMG + src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="fill:none;stroke:${C.ink};stroke-width:1.6"/>`;
  const wave = (x, y, w, h, seed = 0, c = C.blue) => {
    let s = '';
    for (let i = 0, n = Math.floor(w / 4.2); i < n; i++) {
      const a = Math.min(1, 0.14 + 0.5 * Math.abs(Math.sin(i * 0.21 + seed)) * (0.35 + 0.65 * rnd(i + seed * 101)) + 0.5 * Math.exp(-(((i - n * 0.62) / 3.5) ** 2)));
      s += `<rect x="${r1(x + i * 4.2)}" y="${r1(y + ((1 - a) * h) / 2)}" width="2.2" height="${r1(Math.max(2, a * h))}" rx="1.1" style="fill:${c}"/>`;
    }
    return s;
  };
  const spec = (x, y, w, h, c0 = 0, cell = 6.2, rows = 6) => {
    let s = '';
    const cols = Math.floor(w / cell), rh = h / rows;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const env = 0.5 + 0.5 * Math.sin((c0 + c) * 0.17) * Math.sin((c0 + c) * 0.053 + 1.3);
      const v = Math.max(0.06, Math.min(1, 0.1 + 0.55 * env * (0.3 + 0.7 * ((r + 1) / rows)) + 0.28 * (rnd((c0 + c) * 17 + r * 7) - 0.5)));
      s += `<rect x="${r1(x + c * cell)}" y="${r1(y + r * rh)}" width="${r1(cell - 0.9)}" height="${r1(rh - 0.9)}" style="fill:${C.blue};fill-opacity:${v.toFixed(2)}"/>`;
    }
    return s;
  };
  // a row of frame cells; fill(k) gives each cell's colour
  const cells = (x, y, n, w, h, gap, fill, o = {}) => {
    let s = '';
    for (let k = 0; k < n; k++) s += `<rect x="${r1(x + k * (w + gap))}" y="${y}" width="${r1(w)}" height="${h}" rx="${o.rx ?? 1.5}" style="fill:${fill(k)}"/>`;
    return s;
  };
  const chip = (x, y, s, on, w = 30, h = 30) => box(x, y, w, h, s, on ? 'tagblue' : 'plain', { size: 13, rx: 3, fill: on ? C.soft : C.card });
  const svg = (h, body, label) => `<svg class="fig-svg" viewBox="0 0 560 ${h}" role="img" aria-label="${label}">${body}</svg>`;

  const cavmae = () => {
    I = 0;
    const vx = [0, 70, 140, 210], ax = [288, 358, 428, 498], order = [1, 3, 2, 4];
    let s = '';
    s += g(vx.map((x, k) => img(`sync-frame${order[k]}.jpg`, x, 252, 62, 44)).join('') + caps(0, 314, 'Video frames'));
    s += g(ax.map((x, k) => spec(x, 252, 62, 44, k * 10)).join('') + caps(288, 314, 'Audio · one segment per frame', C.blue));
    s += g([...vx, ...ax].map((x) => arrow([[x + 31, 248], [x + 31, 234]])).join('') + box(0, 196, 560, 34, 'CAV-MAE Sync encoder', 'ink', { size: 14 }));
    s += g(vx.map((x) => line([[x + 31, 196], [x + 31, 182]], { c: C.line }) + rect(x + 25, 158, 12, 24, 'ink', { sw: 1.3, rx: 2.5 })).join('')
      + ax.map((x) => line([[x + 31, 196], [x + 31, 182]], { c: C.line }) + rect(x + 25, 158, 12, 24, 'blue', { rx: 2.5 })).join(''));
    s += g([...vx, ...ax].map((x) => line([[x + 31, 158], [x + 31, 140]], { c: C.line })).join('') + line([[31, 140], [529, 140]], { c: C.line }));
    // classification
    s += g(caps(0, 10, 'Classification') + arrow([[136, 140], [136, 82]]) + box(0, 34, 272, 44, 'Classifier', 'plain', { sub: 'CLS + global tokens' }));
    // retrieval: similarity between audio tokens (rows) and frame tokens (columns)
    let m = caps(288, 10, 'Retrieval');
    const mx = 385.5, my = 26, c = 17, gp = 3;
    for (let i = 0; i < 4; i++) {
      m += rect(mx + i * (c + gp) + 4, my - 16, 9, 11, 'ink', { sw: 1.2, rx: 2 });
      m += rect(mx - 16, my + i * (c + gp) + 4, 11, 9, 'blue', { rx: 2 });
      for (let j = 0; j < 4; j++) m += `<rect x="${mx + j * (c + gp)}" y="${my + i * (c + gp)}" width="${c}" height="${c}" rx="2.5" style="fill:${i === j ? C.blue : C.card};stroke:${i === j ? C.blue : C.line};stroke-width:1"/>`;
    }
    m += note(478, 56, 'frame–audio') + note(478, 71, 'similarity');
    s += g(m + arrow([[424, 140], [424, 107]]));
    return svg(322, s, 'CAV-MAE Sync: video frames and the audio segment under each frame are encoded into one token per frame and per segment; the tokens feed a classifier and a frame-to-audio similarity for retrieval');
  };

  return (id) => id === 'cavmae' ? cavmae() : '';
})();
