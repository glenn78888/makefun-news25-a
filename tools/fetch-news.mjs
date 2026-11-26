// Research helper: pull public news RSS feeds into build/feeds/*.xml and print a
// summary of the items dated 2026-11-25 (or 24/26 for context). Standard library only.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'build', 'feeds');
mkdirSync(OUT, { recursive: true });

export const FEEDS = [
  ['bbc-world', 'https://feeds.bbci.co.uk/news/world/rss.xml'],
  ['bbc-top', 'https://feeds.bbci.co.uk/news/rss.xml'],
  ['bbc-business', 'https://feeds.bbci.co.uk/news/business/rss.xml'],
  ['bbc-tech', 'https://feeds.bbci.co.uk/news/technology/rss.xml'],
  ['bbc-sci', 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'],
  ['bbc-health', 'https://feeds.bbci.co.uk/news/health/rss.xml'],
  ['bbc-sport', 'https://feeds.bbci.co.uk/sport/rss.xml'],
  ['guardian-world', 'https://www.theguardian.com/world/rss'],
  ['guardian-intl', 'https://www.theguardian.com/international/rss'],
  ['nyt-world', 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml'],
  ['nyt-bus', 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml'],
  ['nyt-sci', 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml'],
  ['nyt-sport', 'https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml'],
  ['ap-top', 'https://apnews.com/hub/ap-top-news.rss'],
  ['aljazeera', 'https://www.aljazeera.com/xml/rss/all.xml'],
  ['dw-world', 'https://rss.dw.com/rdf/rss-en-world'],
  ['france24', 'https://www.france24.com/en/rss'],
  ['npr', 'https://feeds.npr.org/1004/rss.xml'],
  ['cna-asia', 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml'],
  ['scmp', 'https://www.scmp.com/rss/91/feed'],
  ['scmp-china', 'https://www.scmp.com/rss/4/feed'],
  ['abc-au', 'https://www.abc.net.au/news/feed/51120/rss.xml'],
  ['cbc-world', 'https://www.cbc.ca/webfeed/rss/rss-world'],
  ['politico', 'https://rss.politico.com/politics-news.xml'],
  ['thehill', 'https://thehill.com/news/feed/'],
  ['un-news', 'https://news.un.org/feed/subscribe/en/news/all/rss.xml'],
  ['euronews', 'https://www.euronews.com/rss'],
  ['rfi-en', 'https://www.rfi.fr/en/rss'],
  ['kyodo', 'https://english.kyodonews.net/rss/news.xml'],
  ['nhk-world', 'https://www3.nhk.or.jp/rss/news/cat0.xml'],
  ['xinhua-world', 'http://www.xinhuanet.com/world/news_world.xml'],
  ['chinadaily-world', 'https://www.chinadaily.com.cn/rss/world_rss.xml'],
  ['toi', 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms'],
  ['ndtv', 'https://feeds.ndtv.com/ndtv-news-world-news'],
  ['thehindu', 'https://www.thehindu.com/news/international/feeder/default.rss'],
  ['arabnews', 'https://www.arabnews.com/rss.xml'],
  ['timesofisrael', 'https://www.timesofisrael.com/feed/'],
  ['jpost', 'https://www.jpost.com/rss/rssfeedsfrontpage.aspx'],
  ['middleeasteye', 'https://www.middleeasteye.net/rss'],
  ['africanews', 'https://www.africanews.com/feed/rss'],
  ['allafrica', 'https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf'],
  ['reliefweb', 'https://reliefweb.int/updates/rss.xml'],
  ['espresso', 'https://feeds.feedburner.com/espresso/epfnews'],
  ['espn', 'https://www.espn.com/espn/rss/news'],
  ['skysports', 'https://feeds.skynews.com/feeds/rss/sports.xml'],
  ['nature-news', 'https://www.nature.com/nature.rss'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/top/science.xml'],
  ['physorg', 'https://phys.org/rss-feed/'],
  ['nasa', 'https://www.nasa.gov/rss/dyn/breaking_news.rss'],
  ['esa', 'https://www.esa.int/rssfeed/Our_Activities/Space_News'],
  ['reuters-world', 'https://www.reutersagency.com/feed/?best-topics=business-finance&post_type=best'],
  ['iaea', 'https://www.iaea.org/rss/news.xml'],
  ['who', 'https://www.who.int/rss-feeds/news-english.xml'],
  ['nrc', 'https://www.nrc.nl/rss/News'],
  ['spiegel-intl', 'https://www.spiegel.de/international/index.rss'],
  ['lemonde', 'https://www.lemonde.fr/international/rss_full.xml'],
  ['el-pais', 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada'],
  ['globes', 'https://www.globenewswire.com/RssFeed/subjectcode/12-Regional%20News%20and%20Stories/feedTitle/Regional%20News%20and%20Stories'],
  ['nzherald', 'https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/world/'],
  ['japantimes', 'https://www.japantimes.co.jp/feed/'],
  ['straitstimes', 'https://www.straitstimes.com/news/world/rss.xml'],
  ['haaretz', 'https://www.haaretz.com/srv/htz--all-articles'],
  ['afp-en', 'https://english.kyodonews.net/rss/news.xml'],
  ['euractiv', 'https://www.euractiv.com/feed/'],
  ['semafor', 'https://www.semafor.com/rss.xml'],
  ['theconversation', 'https://theconversation.com/articles.atom'],
  ['verge', 'https://www.theverge.com/rss/index.xml'],
  ['techcrunch', 'https://techcrunch.com/feed/'],
  ['arstechnica', 'https://feeds.arstechnica.com/arstechnica/index'],
  ['mit-tr', 'https://www.technologyreview.com/feed/'],
];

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
    link: (pick(b, 'link').match(/href="([^"]+)"/) || [, pick(b, 'link')])[1],
    date: pick(b, 'pubDate', 'published', 'updated', 'dc:date'),
    desc: pick(b, 'description', 'summary', 'content:encoded').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220),
  }));
}

const results = [];
for (const [name, url] of FEEDS) {
  const file = join(OUT, `${name}.xml`);
  let xml;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 25000);
    const res = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 (news research)' } });
    clearTimeout(t);
    if (!res.ok) { results.push({ name, err: `HTTP ${res.status}` }); continue; }
    xml = await res.text();
    writeFileSync(file, xml);
    const its = items(xml);
    const hits = its.filter((i) => /24 Nov 2026|25 Nov 2026|26 Nov 2026|2026-11-2[456]/.test(i.date));
    results.push({ name, total: its.length, hits: hits.length, items: hits, all: its });
  } catch (e) {
    results.push({ name, err: e.message });
  }
}

const mode = process.argv[2] || 'summary';
for (const r of results) {
  if (r.err) { console.log(`## ${r.name}: ERROR ${r.err}`); continue; }
  if (mode === 'all') {
    console.log(`## ${r.name} (${r.total} items)`);
    for (const i of r.all) console.log(`   ${i.date} | ${i.title}\n      ${i.link}`);
  } else {
    console.log(`## ${r.name}: ${r.total} items, ${r.hits} near 25 Nov`);
    for (const i of r.items) console.log(`   [${i.date}] ${i.title}\n      ${i.link}`);
  }
}
