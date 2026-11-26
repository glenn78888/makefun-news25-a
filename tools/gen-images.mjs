// Generates the three lead illustrations with MiniMax image-01. The key is read
// from the environment and never printed; only the status code and the API's
// base_resp are printed. Images that already exist are skipped.
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');
mkdirSync(OUT, { recursive: true });

const SCENES = [
  {
    file: 'cargo.jpg',
    prompt: 'Flat vector editorial illustration, no gradients, simple geometric shapes, limited palette of teal, ochre, deep blue, white and grey. A busy container port seen from a distance: rows of stacked shipping containers in flat blocks of colour, a cargo ship, a tall gantry crane, a closed customs barrier gate across a road, no people, no faces, no text, no letters, no numbers, no logos, no photorealism, clean flat shapes, editorial poster style.'
  },
  {
    file: 'chips.jpg',
    prompt: 'Flat vector editorial illustration, no gradients, simple geometric shapes, limited palette of deep navy, teal, amber and white. A night market scene: a row of simple desks with blank glowing screens that show a plain zigzag line falling from left to right, no writing on the screens, a large silicon wafer disc with a plain grid of squares, a low city skyline of simple rectangles behind, a few flat chip squares scattered in the foreground, no people, no faces, no text, no letters, no numbers, no logos, no photorealism, clean flat shapes, editorial poster style.'
  },
  {
    file: 'rocket.jpg',
    prompt: 'Flat vector editorial illustration, no gradients, simple geometric shapes, limited palette of deep navy, white, teal and a single red accent. A tall white rocket lifting off from a launch tower with a plume of smoke, a curved space station module above it, a flat horizon of a planet below and a few simple star shapes, no people, no faces, no text, no letters, no numbers, no logos, no photorealism, clean flat shapes, editorial poster style.'
  },
];

const API = 'https://api.minimax.io/v1/image_generation';

for (const scene of SCENES) {
  const path = join(OUT, scene.file);
  if (existsSync(path)) { console.log(`${scene.file}: already present, skipped`); continue; }
  const key = process.env.MINIMAX_API_KEY;
  if (!key) { console.log(`${scene.file}: MINIMAX_API_KEY is not set, skipped`); continue; }
  const body = {
    model: 'image-01',
    prompt: scene.prompt,
    aspect_ratio: '16:9',
    n: 1,
    response_format: 'base64',
    prompt_optimizer: false,
  };
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { console.log(`${scene.file}: HTTP ${res.status}, unparseable response`); continue; }
  const baseResp = json.base_resp || {};
  console.log(`${scene.file}: HTTP ${res.status} base_resp=${JSON.stringify(baseResp)}`);
  if (res.status !== 200) continue;
  const b64 = json.data?.image_base64?.[0] || json.data?.image?.[0];
  if (!b64) { console.log(`${scene.file}: no image in the response`); continue; }
  const buf = Buffer.from(b64, 'base64');
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50;
  const ext = isJpeg ? '.jpg' : isPng ? '.png' : '.bin';
  const finalPath = path.replace(/\.(jpg|png|bin)$/, ext);
  writeFileSync(finalPath, buf);
  console.log(`${scene.file}: wrote ${finalPath} (${buf.length} bytes, ${isJpeg ? 'jpeg' : isPng ? 'png' : 'unknown format'})`);
}
