// Writes README.md from data/day.json so the documented list always matches the
// image. Standard library only.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(readFileSync(join(ROOT, 'data', 'day.json'), 'utf8'));

const all = [...d.leads, ...d.cards, ...d.briefs];
const counts = {};
all.forEach(s => { counts[s.region] = (counts[s.region] || 0) + 1; });

const link = s => {
  const a = `[${s.source}](${s.url})`;
  return s.src2 ? `${a} · [${s.src2}](${s.url2 || s.url})` : a;
};
const row = s => `| ${s.id} | ${s.region} | ${s.field} | ${s.title || s.text} | ${s.event_date} | ${s.status} | ${link(s)} | ${s.basis || ''} |`;

const section = (title, list) => `### ${title}\n\n| # | Region | Field | Story | Event date | Status | Source(s) | How it was checked |\n|---|---|---|---|---|---|---|---|\n` +
  list.map(row).join('\n') + '\n';

const excluded = [
  ['Democrats reach 259 House seats, the largest majority since 1990', '24 Nov', 'The Associated Press settled the count of 259 seats on 24 November, so it is not a story of the 25th: it is in the DATE CHECK box, and the figure is out of the numbers row.'],
  ['Court of Arbitration for Sport returns the AFCON title to Senegal', '24 Nov', 'CAS overturned the earlier ruling on Tuesday 24 November in Lausanne; the AP report followed on the 25th. Only Morocco\'s response, which came on the 25th, is in the picture.'],
  ['Nvidia restores Jensen Huang as chief executive', '24 Nov', 'Announced on 24 November; the 25th stories are only the market reaction, which is covered as a market brief.'],
  ['A US jury finds Huawei guilty of conspiracy to steal trade secrets', '24 Nov', 'The verdict was handed down on 24 November US time.'],
  ['China puts Politburo member and Shanghai party chief Chen Jining under investigation', '24 Nov', 'SCMP broke it on 24 November; the NPR report on the 25th was a republication.'],
  ['DR Congo reimposes a cobalt export ban as prices fall', '24 Nov', 'Reported on 24 November.'],
  ['A strike on buses and trucks in Yemen kills 26', '24 Nov', 'Reported on 24 November.'],
  ['Iran rules out talks with the United States until seven conditions are met', '24 Nov', 'Reported on 24 November.'],
  ['The UK and the EU link their carbon markets', '24 Nov', 'Reported on 24 November.'],
  ['Duran Duran guitarist Andy Taylor dies aged 65', '23 Nov', 'He died on Monday 23 November; his family and bandmates\' statement was released on Wednesday the 25th, so the picture carries the announcement and the DATE CHECK box carries the date of death.'],
  ['CIA and ODNI suffer a cyber breach of unclassified information', '24 Nov', 'The New York Times report that broke it was published on 24 November US time; only later republications fall on the 25th.'],
  ['Death toll from an Indonesian factory fire rises to 26', '24 Nov', 'The toll update was published on 24 November.'],
  ['Rising food prices squeeze Indian households', 'feature', 'A BBC feature about a trend, not an event of the day: the underlying inflation data was published earlier in November.'],
  ['Guinea orders residents to clear up after a deadly rubbish dump collapse', '26 Nov', 'First reported on 26 November.'],
  ['Nepal flash floods: 213 missing Indians presumed dead', '26 Nov', 'First reported on 26 November.'],
  ['13 dead and 13 missing in a flooded Indonesian gold mine', '26 Nov', 'The death toll came on 26 November; only the 25 November rescue is used.'],
  ['North Korea vows to build more nuclear weapons', '26 Nov', 'First reported on 26 November.'],
  ['US approves sale of F-16 maintenance equipment to Ukraine', '26 Nov', 'First reported on 26 November.'],
  ['Jannik Sinner ruled out of the Australian Open', '26 Nov', 'First reported on 26 November.'],
  ['Russia reportedly to launch a nuclear weapon into space', '24 Nov', 'A single unnamed source in a satellite picture; not reported as fact.'],
  ['Tariff plan explained for India and other partners', '25-26 Nov', 'The announcement was made on 25 November US time; the country-by-country list is counted once, under the tariff lead, rather than twice.'],
  ['Game scores and feature writing with no reporting value', '-', 'Season scores, reviews and opinion pieces are not news of the day and are left out.'],
];

const md = `# One day of world news — Wednesday 25 November 2026

A 1024x1024 infographic that sums up the world news of Wednesday 25 November 2026, made for
[make.fun's news-image-20261125 competition](https://make.fun/c/news-image-20261125).
The program in this repository writes the finished image to \`/output/entry.png\`; the image itself
is the PNG committed beside it.

**${all.length} stories on the day · ${Object.keys(counts).length} regions · ${d.dateCheck.length} earlier stories in the date check.**

${d.regions.map(r => `${r.name} ${counts[r.name]}`).join(' · ')}

## What is in the image

* A black statistics bar: \`${d.stats}\`
* The date, \`Wednesday 25 November 2026\`, in large serif across the full width — the biggest type on the page.
* A line under it with the three lead stories in their region colours.
* A row of six numbers of the day: ${d.numbers.map(n => `**${n.value}** ${n.label.replace(/\n/g, ' ')}`).join('; ')}.
* A row of ten coloured region blocks, each with the region name and the number of items in it.
* Three lead cards with a drawn scene, a number badge, the headline, two or three lines of detail, the outlets and a status badge.
* Twelve small cards in two rows of six: a coloured rule, a flat code-drawn icon, a number, a kicker line, a two-line headline, a two-line detail and the outlets with a status badge.
* A world map drawn in code with one numbered pin per story, coloured by region, and a colour key under it.
* Two columns of \`ALSO ON\` briefs: number, place, one-line story, outlets.
* A \`DATE CHECK\` box for stories that were still in the news but happened earlier, with their real dates.
* A legend for the four status badges, a note on the illustrations and the list of main sources.

Every story carries its outlets, the date the event happened and a status badge:

* **OFFICIAL** — an official record, filing or institutional release.
* **CONFIRMED** — two or more outlets; both are named on the card or brief.
* **REPORTED** — a single outlet.
* **CLAIM** — one side's account, written as "\* says \*" (Iran's navy on the Hormuz mines, Israel's defence minister on chemical weapons, the Libyan army on the warship, Colombia's president on the blackouts).

## The stories

${section('Lead cards', d.leads)}${section('Small cards', d.cards)}${section('Also on', d.briefs)}### Date check (still in the news on the 25th, but dated earlier)

| Story | Date | Source |
|---|---|---|
${d.dateCheck.map(x => `| ${x.text} | ${x.date} 2026 | ${x.source} |`).join('\n')}

## What was left out, and why

Only stories that happened, or were first reported, on 25 November 2026 in some timezone went into the
picture, and the event date was checked in the original reporting, not only the date it was published.
These were found, checked and left out:

| Story | Date | Why it is out |
|---|---|---|
${excluded.map(e => `| ${e[0]} | ${e[1]} | ${e[2]} |`).join('\n')}

## Layout

The picture is one column of fixed-height blocks in a 1024x1024 frame with 13px side margins and 12px top
and bottom margins, so the page ends exactly on 1024 and no white space is wasted:

1. **Statistics bar** (16px): the count line reversed out of black, 10.5px letterspaced.
2. **Date block** (94px): a small letterspaced line, then \`Wednesday 25 November 2026\` in Georgia bold at the
   largest size that still fits on one line across the full width (58px, found by measuring the line in the
   browser), then one line with the three lead headlines, each in its region colour.
3. **Numbers of the day** (52px): six boxes, each a big figure over a two-line caption.
4. **Region blocks** (27px): ten solid blocks, one per region, white bold name over the count.
5. **Lead cards** (209px): three across. Each has a 15px coloured strip with the kicker and the field, an
   86px scene with the number badge in the corner, the headline at 16.5px (at most two lines), the detail
   at 9.8px (at most three lines), and the outlets with their status badge.
6. **Small cards** (231px): two rows of six. Each has a 4px rule in the region colour, a 24px flat icon
   drawn as inline SVG, the number, a kicker line in the region colour, a headline at 11.3px (at most two
   lines), a detail at 9.6px (at most two lines) and the outlets with their status badge.
7. **Bottom band** (248px): the code-drawn world map with its colour key on the left, the two columns of
   briefs at 9.5px on the right.
8. **Footer** (98px): the DATE CHECK box in two columns and the legend.

The map is hand-written coarse continent outlines in lon/lat, drawn in an equirectangular projection
(\`x = (lon + 180) / 360 * w\`, \`y = (90 - lat) / 180 * h\`); nothing is downloaded. Pins that would land
on top of each other are pushed apart in a fixed order so every number stays readable.

## Illustrations

The three lead scenes are the only generated images, made with MiniMax \`image-01\`
(\`POST https://api.minimax.io/v1/image_generation\`, \`response_format: base64\`, 16:9): the tariff port
scene, the chip-trading-floor scene and the rocket launch. The prompts ask for flat vector editorial
scenes with simple shapes and a limited palette and explicitly for no text, no letters, no numbers, no
logos and no people. All three came back as JPEG, were stored with their real extension and were checked
for stray lettering before use (each was converted to PNG and validated before being looked at). Every
other icon, the number badges and the map are drawn in code; if the images are missing the page falls back
to flat colour panels.

Four calls to MiniMax were made in total for this entry: three for the first set of scenes and one more
when the middle lead changed from the US House result to the Asian chip sell-off. The Capitol scene from
the first set was deleted and not used.

## Reproducing

\`\`\`sh
node tools/fetch-news.mjs          # fetch public RSS feeds into build/feeds
node tools/collect-1125.mjs        # keep the items published in the 25 November window
node tools/dedupe-1125.mjs         # one entry per story
node tools/titles.mjs              # index of candidate stories
node tools/verify-dates.mjs 200 296 # open the original articles and read their dates
node tools/read-article.mjs <url>  # read the wording of an original report
node tools/gen-images.mjs          # the MiniMax lead scenes (skipped if present)
node tools/render.mjs              # data + template -> entry.png, with layout checks
node tools/check-png.mjs entry.png  # PNG validator
node tools/crop.mjs 0 640 1024 270 2 # zoomed crops for inspection
node tools/make-readme.mjs         # regenerate this file from data/day.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
\`\`\`

\`tools/render.mjs\` measures the rendered page before it writes anything: the page must not exceed
1024x1024, the date must sit on one line, every kicker, headline, detail line, source, brief, number and
region block must sit inside its box without overflowing or being cut off, headlines must stay within
their line limits, no source may be empty, the map and its colour key must fit their frame and the
status badges must match the legend. If a single check fails the render stops and no \`entry.png\` is
written.

\`tools/check-png.mjs\` validates the file itself: the PNG signature, every chunk length and CRC, IHDR,
a palette of at most 256 colours if there is one, an IDAT stream that inflates to exactly the pixel data
the header describes, and a closing IEND.

## License

MIT, see [LICENSE](LICENSE). The image is my own work: the news is reported by the outlets linked
above, the scenes are generated with MiniMax image-01, and everything else is drawn in code.
`;

writeFileSync(join(ROOT, 'README.md'), md);
console.log(`README.md written: ${md.length} bytes, ${all.length} stories, ${d.dateCheck.length} date-check entries`);
