// Turns a JPEG asset into a PNG so it can be inspected (the JPEG itself is never
// read directly). Usage: node tools/jpeg-preview.mjs assets/lead1.jpg [out.png]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(ROOT, 'build');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
mkdirSync(BUILD, { recursive: true });

const src = process.argv[2];
const out = process.argv[3] || join(BUILD, basename(src).replace(/\.\w+$/, '.png'));
const b64 = readFileSync(src).toString('base64');
const html = `<!doctype html><html><body style="margin:0"><img src="data:image/jpeg;base64,${b64}" style="display:block;width:1024px"></body></html>`;
const page = join(BUILD, 'preview.html');
writeFileSync(page, html);
execFileSync(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--no-sandbox', '--allow-file-access-from-files',
  '--user-data-dir=' + join(BUILD, 'chrome-preview'),
  '--window-size=1024,1024',
  `--screenshot=${out}`, 'file://' + page,
], { stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
console.log(`preview -> ${out}`);
