// Research helper: fetch a set of feeds and print the items whose text matches
// a keyword, with their publication dates, so a day's story can be confirmed.
const FEEDS = [
  ['cna', 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml'],
  ['koreaherald-biz', 'https://www.koreaherald.com/rss/040000000000.xml'],
  ['koreaherald-all', 'https://www.koreaherald.com/rss/000000000000.xml'],
  ['yonhap', 'https://en.yna.co.kr/RSS/news.xml'],
  ['scmp-biz', 'https://www.scmp.com/rss/92/feed'],
  ['scmp-asia', 'https://www.scmp.com/rss/5/feed'],
  ['businesstimes', 'https://www.businesstimes.com.sg/feed/'],
  ['japantimes-biz', 'https://www.japantimes.co.jp/feed/business/'],
  ['nikkei-asia', 'https://asia.nikkei.com/rss/feed/nar'],
  ['theedgemalaysia', 'https://theedgemalaysia.com/rss'],
  ['investing-korea', 'https://www.investing.com/rss/news_25.rss'],
  ['aastocks', 'https://www.aastocks.com/en/rss/analysis.aspx?type=1'],
  ['mysteel', 'https://www.mysteel.com/rss'],
  ['nikkei-econ', 'https://www.nikkei.com/rss/index.rdf'],
  ['siamrat', 'https://www.thairath.co.th/rss/news'],
  ['bangkokpost-biz', 'https://www.bangkokpost.com/rss/business.xml'],
  ['philstar', 'https://www.philstar.com/rss/business'],
  ['straitstimes-biz', 'https://www.straitstimes.com/news/business/rss.xml'],
  ['cnbc-world', 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100727362'],
  ['marketwatch', 'https://feeds.content.dowjones.io/public/rss/mw_topstories'],
  ['ft-asia', 'https://www.ft.com/asia?format=rss'],
  ['economist-finance', 'https://www.economist.com/finance-and-economics/rss.xml'],
  ['hindustan-times', 'https://www.hindustantimes.com/section/international/rssFeed/rssfeed-international.xml'],
  ['business-standard', 'https://www.business-standard.com/rss/world-106.rss'],
  ['cnbc-asia', 'https://www.cnbc.com/id/100727362/device/rss/rss.html'],
];

const KEY = new RegExp(process.argv[2] || 'kospi|hang seng|sk hynix|samsung|stocks|shares|market|taiwan|nikkei', 'i');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function pick(xml, ...tags) {
  for (const tag of tags) {
    const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
    if (m) return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
  }
  return '';
}
const clean = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/\s+/g, ' ').trim();

for (const [name, url] of FEEDS) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 20000);
    const res = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': UA } });
    clearTimeout(t);
    if (!res.ok) { console.log(`## ${name}: HTTP ${res.status}`); continue; }
    const xml = await res.text();
    const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
    const hits = blocks.map(b => ({
      title: clean(pick(b, 'title')),
      date: pick(b, 'pubDate', 'published', 'updated', 'dc:date'),
      link: (pick(b, 'link').match(/href="([^"]+)"/) || [, pick(b, 'link')])[1],
      desc: clean(pick(b, 'description', 'summary')).slice(0, 220),
    })).filter(i => KEY.test(i.title + ' ' + i.desc));
    console.log(`## ${name}: ${blocks.length} items, ${hits.length} matching`);
    for (const i of hits) console.log(`   [${i.date}] ${i.title}\n      ${i.link}\n      ${i.desc}`);
  } catch (e) {
    console.log(`## ${name}: ERR ${e.message}`);
  }
}
