// Research helper: open the original article behind a candidate headline and
// report the publication date it carries, so every item can be checked against
// 25 November 2026. Usage: node tools/verify-dates.mjs 200 476 201 ...
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const links = new Map(
  readFileSync(join(ROOT, 'build', 'links.tsv'), 'utf8').split('\n').map((l) => {
    const [id, ...rest] = l.split('\t');
    return [id, rest.join('\t')];
  }),
);

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

function datesIn(html) {
  const found = new Set();
  const push = (s) => {
    if (!s) return;
    const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (m) { found.add(`${m[1]}-${m[2]}-${m[3]} ${m[4] ?? ''}${m[5] ?? ''}`); return; }
    const d = String(s).match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (d && MONTHS[d[2].slice(0, 3).toLowerCase()] !== undefined) {
      found.add(`${d[3]}-${String(MONTHS[d[2].slice(0, 3).toLowerCase()] + 1).padStart(2, '0')}-${String(d[1]).padStart(2, '0')}`);
    }
  };
  for (const re of [
    /"datePublished"\s*:\s*"([^"]+)"/g,
    /"dateModified"\s*:\s*"([^"]+)"/g,
    /<meta[^>]+property="article:published_time"[^>]+content="([^"]+)"/gi,
    /<meta[^>]+content="([^"]+)"[^>]+property="article:published_time"/gi,
    /<meta[^>]+name="(?:pubdate|publishdate|publication_date|date|DC\.date\.issued)"[^>]+content="([^"]+)"/gi,
    /<time[^>]+datetime="([^"]+)"/gi,
    /"uploadDate"\s*:\s*"([^"]+)"/g,
    /"firstPublished"\s*:\s*"?([0-9\-T:+Z. ]+)/g,
  ]) {
    let m; while ((m = re.exec(html))) push(m[1]);
  }
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  for (const re of [
    /Published\s*:?\s*(\d{1,2}\s+[A-Za-z]{3,}\s+\d{4})/g,
    /(?:Tuesday|Wednesday|Thursday|Monday|Sunday|Saturday|Friday),?\s+(\d{1,2}\s+[A-Za-z]{3,}\s+\d{4})/g,
    /(\d{1,2}\s+November\s+2026)/g,
    /(November\s+2[456],\s*2026)/g,
  ]) {
    let m; while ((m = re.exec(plain))) push(m[1]);
  }
  return [...found];
}

const ids = process.argv.slice(2);
for (const id of ids) {
  const url = links.get(id.padStart(4, '0'));
  if (!url) { console.log(`${id}\tNO-LINK`); continue; }
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 30000);
    const res = await fetch(url, { signal: ctl.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'accept-language': 'en-US,en;q=0.9' } });
    clearTimeout(t);
    const html = await res.text();
    const ds = datesIn(html);
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].replace(/\s+/g, ' ').trim().slice(0, 90);
    console.log(`${id}\t${res.status}\t${ds.slice(0, 3).join(' | ')}\t${title}\t${url}`);
  } catch (e) {
    console.log(`${id}\tERR\t${e.message}\t${url.slice(0, 80)}`);
  }
}
