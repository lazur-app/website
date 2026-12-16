// Cuts the painted hero sky (scripts/hero-sky.jpg) into see-through cloud layers, so they can move
// over a plain gradient (HeroBackdrop).  node scripts/cut-clouds.mjs
import sharp from "sharp";
const DIR = "public/hero-bg";
const { data, info } = await sharp("scripts/hero-sky.jpg").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const soft = await sharp("scripts/hero-sky.jpg").removeAlpha().blur(2).raw().toBuffer();
// The sky's own colour on each row, from the clear middle.
const sky = [];
for (let y = 0; y < H; y++) {
  const yy = Math.min(y, 960), c = [0, 0, 0];
  for (let x = 900; x < 1020; x++) for (let k = 0; k < 3; k++) c[k] += soft[(yy * W + x) * 3 + k] / 120;
  sky.push(c);
}
console.log("sky", [0, 200, 400, 600, 800, 960].map((y) => `${y}:${sky[y].map(Math.round)}`).join("  "));
const diff = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) {
  const s = sky[(i / W) | 0];
  diff[i] = Math.hypot(soft[i * 3] - s[0], soft[i * 3 + 1] - s[1], soft[i * 3 + 2] - s[2]);
}
// The little wisps in the open sky: [x0, y0, x1, y1]. They go in a layer of their own.
const WISPS = [[235, 250, 450, 378], [500, 590, 745, 705], [1415, 500, 1648, 628], [1560, 318, 1748, 428]];
const inWisp = (x, y) => WISPS.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);

// Blobs that differ from the sky, without the specks.
const T = 11;
const hit = new Uint8Array(W * H), seen = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (seen[i] || diff[i] < T || inWisp(i % W, (i / W) | 0)) continue;
  const blob = [i];
  seen[i] = 1;
  for (let n = 0; n < blob.length; n++) {
    const p = blob[n], x = p % W;
    for (const j of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W])
      if (j >= 0 && j < W * H && !seen[j] && diff[j] >= T && !inWisp(j % W, (j / W) | 0)) { seen[j] = 1; blob.push(j); }
  }
  if (blob.length > 700) for (const p of blob) hit[p] = 1;
}
// The clouds are a pile: everything under a column's highest cloud pixel is cloud.
const cloud = Buffer.alloc(W * H);
for (let x = 0; x < W; x++) {
  let y = 0;
  while (y < H && !hit[y * W + x]) y++;
  for (; y < H; y++) cloud[y * W + x] = 255;
}
// Up high, where the sky is blue and the edges are clear, keep the sky that shows under overhangs.
const HIGH = 520;
const open = new Uint8Array(W * H), walk = [960];
open[960] = 1;
while (walk.length) {
  const p = walk.pop(), x = p % W;
  for (const j of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W])
    if (j >= 0 && j < HIGH * W && !open[j] && !hit[j]) { open[j] = 1; walk.push(j); }
}
for (let i = 0; i < HIGH * W; i++) if (open[i]) cloud[i] = 0;
// Nothing in the clouds is bluer than it is red: what is, is leftover sky.
for (let i = 0; i < 620 * W; i++) if (soft[i * 3 + 2] - soft[i * 3] > 2) cloud[i] = 0;
const alpha = await sharp(cloud, { raw: { width: W, height: H, channels: 1 } }).blur(2).toColourspace("b-w").raw().toBuffer();
const wisps = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) {
  const x = i % W, y = (i / W) | 0;
  const box = WISPS.find(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);
  if (!box) continue;
  const edge = Math.min(x - box[0], box[2] - 1 - x, y - box[1], box[3] - 1 - y) / 18;
  wisps[i] = 255 * Math.min(1, edge) * Math.min(1, Math.max(0, (diff[i] - 7) / 12));
}

async function save(name, mask, x0, x1) {
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) { data.copy(out, i * 4, i * 3, i * 3 + 3); out[i * 4 + 3] = mask[i]; }
  const f = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: 0, width: x1 - x0, height: H }).webp({ quality: 80, alphaQuality: 80 }).toFile(`${DIR}/${name}.webp`);
  console.log(name, `${Math.round(f.size / 1024)} KB`);
}
await save("clouds-left", alpha, 0, 960);
await save("clouds-right", alpha, 960, W);
await save("wisps", wisps, 0, W);
