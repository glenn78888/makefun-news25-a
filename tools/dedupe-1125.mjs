// Research helper: deduplicate the 25-Nov window items across feeds by headline,
// keeping the earliest timestamp and one source per story, and write a compact
// candidate list to build/candidates.txt.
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
    if (t < prev.t) seen.set(k, { t, title, feed, link: link.trim(), desc: desc.trim() });
    else prev.feed += ',' + feed;
  }
}
const list = [...seen.values()].sort((a, b) => a.t - b.t);
const out = list.map((i) => `${new Date(i.t).toISOString()} | ${i.feed} | ${i.title}\n   ${i.link}\n   ${i.desc}`);
writeFileSync(join(ROOT, 'build', 'candidates.txt'), out.join('\n\n'));
console.log(`unique ${list.length}`);
