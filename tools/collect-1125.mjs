// Research helper: from the cached feeds in build/feeds, list every item whose
// publication time falls inside the window in which the local date could be
// 25 November 2026 anywhere on Earth (2026-11-24T10:00Z .. 2026-11-26T11:59Z).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'build', 'feeds');
const LO = Date.parse('2026-11-24T10:00:00Z');
const HI = Date.parse('2026-11-26T11:59:59Z');

function pick(xml, ...tags) {
  for (const tag of tags) {
    const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
    const m = xml.match(re);
    if (m) return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
  }
  return '';
}
function items(xml) {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => ({
    title: pick(b, 'title').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
    link: (pick(b, 'link').match(/href="([^"]+)"/) || [, pick(b, 'link')])[1].replace(/&amp;/g, '&'),
    date: pick(b, 'pubDate', 'published', 'updated', 'dc:date', 'date'),
    desc: pick(b, 'description', 'summary', 'content:encoded').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300),
  }));
}

const lines = [];
for (const f of readdirSync(DIR).sort()) {
  if (!f.endsWith('.xml')) continue;
  const name = f.replace(/\.xml$/, '');
  const its = items(readFileSync(join(DIR, f), 'utf8'));
  const hits = [];
  for (const i of its) {
    const t = Date.parse(i.date);
    if (!Number.isNaN(t) && t >= LO && t <= HI) hits.push({ ...i, t });
  }
  hits.sort((a, b) => a.t - b.t);
  if (hits.length) console.log(`${name}: ${hits.length}`);
  for (const i of hits) {
    lines.push(`${name} | ${new Date(i.t).toISOString()} | ${i.title}\n   ${i.link}\n   ${i.desc}`);
  }
}
writeFileSync(join(ROOT, 'build', 'nov25.txt'), lines.join('\n\n'));
console.log(`\nTOTAL ${lines.length} items -> build/nov25.txt`);
