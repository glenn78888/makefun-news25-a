// Research/QA helper: write a zoomed crop of entry.png so regions can be
// inspected. Usage: node tools/crop.mjs <x> <y> <w> <h> [scale] [out.png]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(ROOT, 'build');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [x, y, w, h] = process.argv.slice(2, 6).map(Number);
const scale = Number(process.argv[6] || 3);
const out = process.argv[7] || join(BUILD, 'crop.png');
mkdirSync(BUILD, { recursive: true });

const png = readFileSync(join(ROOT, 'entry.png')).toString('base64');
const html = `<!doctype html><html><body style="margin:0;background:#888">
<div style="width:${w * scale}px;height:${h * scale}px;overflow:hidden;position:relative">
<img src="data:image/png;base64,${png}" style="position:absolute;width:${1024 * scale}px;left:${-x * scale}px;top:${-y * scale}px">
</div></body></html>`;
const page = join(BUILD, 'crop.html');
writeFileSync(page, html);
execFileSync(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--no-sandbox', '--allow-file-access-from-files',
  '--user-data-dir=' + join(BUILD, 'chrome-crop'),
  `--window-size=${Math.round(w * scale)},${Math.round(h * scale)}`,
  `--screenshot=${out}`, 'file://' + page,
], { stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
console.log(`crop ${x},${y} ${w}x${h} x${scale} -> ${out}`);
