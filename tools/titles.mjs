// Research helper: compact index of the candidate stories for 25 November 2026.
// Writes build/titles.txt (index | time | sources | headline) and build/links.tsv
// (index | url) so a shortlist can be looked up again.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = readFileSync(join(ROOT, 'build', 'nov25.txt'), 'utf8').split('\n\n');
const HI = Date.parse('2026-11-26T08:00:00Z');
function key(t) {
  return t.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 70);
}
const seen = new Map();
for (const block of raw) {
  const [head, link, desc] = block.split('\n');
  const parts = head.split(' | ');
  if (parts.length < 3) continue;
  const [feed, iso, title] = parts;
  const t = Date.parse(iso);
  if (t > HI) continue;
  const k = key(title);
  const prev = seen.get(k);
  if (!prev) seen.set(k, { t, title, feed, link: link.trim(), desc: desc.trim() });
  else {
    prev.feed += ' ' + feed;
    if (t < prev.t) { prev.t = t; prev.link = link.trim(); }
  }
}
const list = [...seen.values()].sort((a, b) => a.t - b.t);
const titles = [];
const links = [];
list.forEach((i, n) => {
  const id = String(n + 1).padStart(4, '0');
  titles.push(`${id} ${new Date(i.t).toISOString().slice(5, 16)} ${i.feed.split(' ').slice(0, 3).join(',')} | ${i.title}`);
  links.push(`${id}\t${i.link}`);
});
writeFileSync(join(ROOT, 'build', 'titles.txt'), titles.join('\n'));
writeFileSync(join(ROOT, 'build', 'links.tsv'), links.join('\n'));
writeFileSync(join(ROOT, 'build', 'desc.txt'), list.map((i, n) => `${String(n + 1).padStart(4, '0')} | ${i.title}\n    ${i.desc}`).join('\n'));
console.log(`wrote ${list.length}`);
