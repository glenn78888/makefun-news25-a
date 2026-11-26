// Research helper: run a web search and print the titles, sources and links.
// Usage: node tools/search.mjs "query" [pages]
const q = process.argv[2];
const pages = Number(process.argv[3] || 2);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

async function ddg(query) {
  const res = await fetch('https://html.duckduckgo.com/html/', {
    method: 'POST',
    headers: { 'user-agent': UA, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ q: query }).toString(),
  });
  const html = await res.text();
  const out = [];
  const blocks = html.split('result__body').slice(1);
  for (const b of blocks) {
    const title = strip((b.match(/result__a[^>]*>([\s\S]*?)<\/a>/) || [, ''])[1]);
    const href = (b.match(/result__a[^>]*href="([^"]+)"/) || [, ''])[1];
    const snip = strip((b.match(/result__snippet[^>]*>([\s\S]*?)<\/a>/) || [, ''])[1]);
    if (title) out.push({ title, href, snip });
  }
  return out;
}

for (const query of [q]) {
  const results = await ddg(query);
  console.log(`### ${query} — ${results.length} results`);
  for (const r of results.slice(0, 25)) console.log(`- ${r.title}\n  ${r.href}\n  ${r.snip.slice(0, 200)}`);
}
