// Amatista · tiempos en segundos del reloj visible del stage.
export const period = 12;
const ramp = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const ease = t => t * t * (3 - 2 * t);

export function presenceAt(t) {
  return Math.min(ramp(t, .03, 1.78), 1 - ramp(t, 10.32, 11.94));
}

function closeLids(t, start, shut, lift, end) {
  return ease(ramp(t, start, shut)) * (1 - ease(ramp(t, lift, end)));
}

export function blinkAt(t) {
  // A quick blink, then a slower one with a short, deliberate hold.
  return closeLids(t, 3.27, 3.42, 3.49, 3.72) +
    closeLids(t, 7.69, 7.90, 8.13, 8.43);
}

// Eye landmarks in the source camera (1672 × 941), relative to (465,245).
// Columns are x, open upper lash, lower rim, closed lash. The far eye
// has its own foreshortened curve. Bake once in object space, never in screen space.
const near = [
  [135,41,45,42], [155,54,70,63], [175,62,87,81], [195,68,110,104],
  [215,71,129,122], [235,74,144,137], [255,76,155,146], [275,79,162,151],
  [295,83,165,154], [315,88,166,155], [335,94,165,154], [355,100,163,152],
  [375,110,161,150], [395,122,159,149], [410,138,156,150], [427,155,155,155],
];
const far = [
  [611,172,172,172], [625,159,170,166], [640,146,172,165], [655,137,176,166],
  [670,129,179,169], [685,122,182,172], [700,116,184,174], [715,111,183,174],
  [730,107,181,172], [745,104,177,168], [760,100,170,161], [775,96,158,151],
  [790,90,140,135], [804,84,114,112], [817,76,85,84], [826,69,70,70],
];

export function eyelidAttributes(xyz) {
  const lids = new Uint8Array(xyz.length / 3 * 4);
  for (let i = 0, j = 0; i < xyz.length; i += 3, j += 4) {
    const scale = 1660 / (1.68 * 27000 - xyz[i + 2]);
    const y = 225.5 - xyz[i + 1] * scale;
    if (y < 10 || y > 215) continue;
    const x = 371 + xyz[i] * scale;
    const curve = x < 512 ? near : far;
    const start = curve[0][0], end = curve.at(-1)[0];
    if (x < start || x > end) continue;
    let n = 1;
    while (x > curve[n][0]) n++;
    const a = curve[n - 1], b = curve[n];
    const f = (x - a[0]) / (b[0] - a[0]);
    for (let k = 1; k <= 3; k++) lids[j + k - 1] = Math.round(a[k] + f * (b[k] - a[k]));
    const u = (x - start) / (end - start);
    lids[j + 3] = Math.round(255 * (curve === near ? 1 - u : u));
  }
  return lids;
}
