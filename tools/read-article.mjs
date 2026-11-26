// Research helper: print the readable text of an article so its wording and
// event date can be checked. Usage: node tools/read-article.mjs <url> [chars]
const url = process.argv[2];
const limit = Number(process.argv[3] || 2200);
const res = await fetch(url, {
  headers: {
    'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'accept-language': 'en-US,en;q=0.9',
  },
});
console.log('HTTP', res.status, res.url);
const html = await res.text();
const meta = [...html.matchAll(/<meta[^>]+(?:property|name)="([^"]+)"[^>]+content="([^"]+)"/gi)]
  .filter(m => /^(og:title|og:description|article:published_time|description|date)$/i.test(m[1]))
  .slice(0, 5).map(m => `${m[1]}: ${m[2]}`);
for (const m of meta) console.log(m);
const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&rsquo;/g, "'")
  .replace(/&[a-z]+;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
console.log('---');
console.log(text.slice(0, limit));
