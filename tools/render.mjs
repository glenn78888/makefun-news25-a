// Renders the infographic: data/day.json + news.html -> build/page.html -> Chrome
// headless -> entry.png. The page measures its own layout and writes a report;
// if any check fails nothing is written.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { checkPng } from './check-png.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = join(ROOT, 'build');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGE = join(BUILD, 'page.html');
const OUT = join(ROOT, 'entry.png');

mkdirSync(BUILD, { recursive: true });

const data = JSON.parse(readFileSync(join(ROOT, 'data', 'day.json'), 'utf8'));

// lead illustrations, if they were generated
const assets = {};
const assetDir = join(ROOT, 'assets');
if (existsSync(assetDir)) {
  for (const f of readdirSync(assetDir)) {
    const m = f.match(/^(cargo|chips|rocket)\.(jpg|jpeg|png)$/);
    if (m) assets[m[1]] = '../assets/' + f;
  }
}
data.assets = assets;
console.log('lead illustrations: ' + (Object.keys(assets).length ? Object.keys(assets).map(k => assets[k]).join(', ') : 'none (code-drawn fallback)'));
const template = readFileSync(join(ROOT, 'news.html'), 'utf8');
if (!template.includes('/*__DATA__*/')) throw new Error('news.html has no /*__DATA__*/ placeholder');
writeFileSync(PAGE, template.replace('/*__DATA__*/', JSON.stringify(data).replace(/<\//g, '<\\/')));

const profile = join(BUILD, 'chrome-profile');
rmSync(profile, { recursive: true, force: true });
const baseArgs = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--no-sandbox',
  '--allow-file-access-from-files',
  '--user-data-dir=' + profile,
  '--window-size=1024,1024',
];

function chrome(args, timeoutMs) {
  return execFileSync(CHROME, [...baseArgs, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
  });
}

// 1. measure the layout
let dom = '';
try {
  dom = chrome(['--dump-dom', 'file://' + PAGE], 90000);
} catch (e) {
  console.error('chrome failed:', e.message);
  process.exit(1);
}
const m = dom.match(/REPORT_START([\s\S]*?)REPORT_END/);
if (!m) {
  console.error('the page produced no layout report');
  process.exit(1);
}
const report = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
console.log(`page height ${report.pageHeight}px, ${report.failures.length} layout failures`);
if (report.sections) console.log('sections: ' + report.sections.join('  '));
if (report.dateSize) console.log('date size: ' + report.dateSize + 'px');
if (report.failures.length) {
  for (const f of report.failures) console.error('  FAIL ' + f);
  console.error('layout did not pass; entry.png not written');
  process.exit(1);
}

// 2. screenshot
const shot = join(BUILD, 'entry.png');
rmSync(shot, { force: true });
chrome(['--screenshot=' + shot, 'file://' + PAGE], 90000);
if (!existsSync(shot)) {
  console.error('chrome wrote no screenshot');
  process.exit(1);
}
const buf = readFileSync(shot);
const png = checkPng(buf);
if (!png.ok) {
  console.error('the screenshot is not a valid PNG:');
  for (const p of png.problems) console.error('  - ' + p);
  process.exit(1);
}
if (png.info.width !== 1024 || png.info.height !== 1024) {
  console.error(`the screenshot is ${png.info.width}x${png.info.height}, expected 1024x1024`);
  process.exit(1);
}
writeFileSync(OUT, buf);
console.log(`entry.png written: ${buf.length} bytes, ${png.info.width}x${png.info.height}, ` +
  `depth ${png.info.depth}, colour type ${png.info.colorType}, palette ${png.info.paletteColours}`);
