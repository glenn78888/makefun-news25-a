// One-off: tighten the card and brief copy so every line fits the grid, and
// split the two-source listings into source + src2.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const path = join(ROOT, 'data', 'day.json');
let s = readFileSync(path, 'utf8');

const pairs = [
  // card bodies and one card title
  ['Tehran says two tankers exploded after striking naval mines and that an LNG tanker is ablaze.', 'Tehran says two tankers exploded after hitting naval mines.'],
  ['One official died with his wife and children; the army said two senior figures were targeted in Gaza.', 'One official died with his wife and children in Gaza.'],
  ['The panel points to a bribery count prosecutors cannot prove, and puts a second case back under review.', 'The panel points to a count prosecutors cannot prove.'],
  ['Kyiv reports two oil sites struck and five Russian jets hit at an airfield; missiles wound seven in Kyiv.', 'Kyiv reports two oil sites struck; missiles wound seven in Kyiv.'],
  ["A security treaty excludes China, a blow to Beijing's Pacific push, and is signed in Honiara.", "A security treaty excludes China, a blow to Beijing's Pacific push."],
  ['The minimum monthly wage climbs after weeks of street protests; unions call the deal a floor, not a finish.', 'Minimum pay climbs after weeks of street protests.'],
  ['The order lets the company put orbital compute in orbit; scientists question the astronomy and debris cost.', 'Orbital compute is approved; scientists query the cost.'],
  ['Tons of explosives were detonated at a munitions site; the EPA reports no airborne lead after residents sheltered.', 'Tons of explosives detonated; the EPA finds no airborne lead.'],
  ['Third-quarter GDP came in at a rapid 4.3% and October core PCE rose to 3.8%, pointing to a Fed rate rise.', 'Q3 GDP grew 4.3% and October core PCE rose to 3.8%.'],
  ['Residents call it the deadliest attack in months; the army has not given a toll.', 'Residents call it the deadliest attack in months.'],
  ['Iran says ships hit mines in the Strait of Hormuz', 'Iran says ships hit mines in Hormuz'],
  // brief texts
  ['EU says it "strongly rejects" the US tariff premise', 'EU rejects the premise of the US tariffs'],
  ['UK energy bills to rise 26% from January', 'UK energy bills set to rise 26%'],
  ['14,000 march in Athens against living costs', '14,000 march in Athens over costs'],
  ['Israeli minister says Iran is making chemical weapons', 'Minister says Iran is making chem arms'],
  ['UN evacuates Ebola workers trapped by fighting', 'UN evacuates Ebola workers in Congo'],
  ["Ramaphosa's Farmgate impeachment case is thrown out", "Ramaphosa's Farmgate case thrown out"],
  ['Libyan army says two officers died on a Russian warship', 'Libyan army: two officers died at sea'],
  ['Morocco says it will appeal the AFCON ruling', 'Morocco to appeal the AFCON ruling'],
  ['India and Nepal open a joint military exercise', 'India and Nepal open a joint exercise'],
  ['Bangladesh tightens the border before Hasina returns', 'Bangladesh tightens border for Hasina'],
  ['Beijing calls the new US tariffs baseless', 'Beijing calls the US tariffs baseless'],
  ['Deepfake claims that the US abandoned Taiwan spread', 'Deepfake claims the US left Taiwan'],
  ['Nvidia sellers seek new buyers as US curbs China chips', 'Nvidia sellers seek buyers after curbs'],
  ['Malaysia to repatriate 6,803 more Myanmar nationals', 'Malaysia to repatriate 6,803 Myanmar'],
  ['Rescuers keep searching for miners trapped in Indonesia', 'Still searching for miners trapped in Indonesia'],
  ['China pledges Mekong pollution help to two neighbours', 'China pledges Mekong pollution help'],
  ['Global stocks fall on AI, tariffs and inflation', 'Global stocks fall on AI and tariffs'],
  ['Second judge blocks Trump birthright citizenship order', 'Second judge blocks birthright order'],
  ['Six killed in a plane crash off Mississippi', 'Six die in a plane crash off Mississippi'],
  ["Macy's Thanksgiving parade postponed by the storm", "Macy's parade postponed by the storm"],
  ['Trump awards Rudy Giuliani the Medal of Freedom', 'Giuliani gets the Medal of Freedom'],
  ['Mexico probes cartel links of the CIA-aided prosecutor', 'Mexico probes a CIA-aided prosecutor'],
  ["Colombia's leader calls blackouts a terrorist attack", "Colombia's leader blames an attack"],
  ['76 hostages caught in a Colombian supermarket siege', '76 hostages held in a Colombian siege'],
  ['Brazil calls the proposed US tariffs "unacceptable"', 'Brazil calls US tariffs "unacceptable"'],
  ["Australia's jobless rate rises, recession talk grows", "Australia's jobless rate rises"],
  ['Australian inflation hits 4.9%, core at a two-year high', 'Australian inflation hits 4.9%'],
  ['UN warns AIDS gains could unravel as funding dries', 'UN warns AIDS gains could unravel'],
  ['Hera images show the crater DART carved in an asteroid', 'Hera shows the crater DART carved'],
  ['Death of Duran Duran guitarist Andy Taylor, 65, announced', "Guitarist Andy Taylor's death announced"],
  ["PSG's perfect Champions League run ends at 2-2 with Roma", "PSG's perfect run ends 2-2 with Roma"],
  // brief places
  ['"place": "WASHINGTON DC",\n      "text": "Global stocks', '"place": "NEW YORK",\n      "text": "Global stocks'],
  ['"place": "WASHINGTON DC",\n      "text": "Giuliani', '"place": "WASHINGTON",\n      "text": "Giuliani'],
  ['"place": "GULF OF MEXICO",\n      "text": "Six die', '"place": "MISSISSIPPI",\n      "text": "Six die'],
];

// two-source listings: "A · B" becomes source "A" + src2 "B"
const twoSources = [
  ['Straits Times · Semafor', 'Straits Times', 'Semafor'],
  ['The Hindu · Euractiv', 'The Hindu', 'Euractiv'],
  ['BBC News · The Hindu', 'BBC News', 'The Hindu'],
  ['Arab News (Reuters) · The Hindu', 'Arab News', 'The Hindu'],
  ['CBC News · The Hindu', 'CBC News', 'The Hindu'],
  ['Straits Times · France 24', 'Straits Times', 'France 24'],
  ['The Hindu · Straits Times', 'The Hindu', 'Straits Times'],
  ['The Hindu · Semafor', 'The Hindu', 'Semafor'],
  ['The Hindu · Arab News', 'The Hindu', 'Arab News'],
  ['Ars Technica · Straits Times', 'Ars Technica', 'Straits Times'],
  ['Ars Technica · CBC News', 'Ars Technica', 'CBC News'],
  ['CNBC · Semafor', 'CNBC', 'Semafor'],
  ['Euronews · Africanews', 'Euronews', 'Africanews'],
  ['France 24 · Africanews', 'France 24', 'Africanews'],
  ['Africanews · SCMP', 'Africanews', 'SCMP'],
  ['The Hindu · BBC News', 'The Hindu', 'BBC News'],
  ['BBC News · New York Times', 'BBC News', 'New York Times'],
  ['Straits Times · SCMP', 'Straits Times', 'SCMP'],
  ['Al Jazeera · The Hindu', 'Al Jazeera', 'The Hindu'],
  ['CNBC · BBC News', 'CNBC', 'BBC News'],
  ['Semafor · Africanews', 'Semafor', 'Africanews'],
  ['The Hindu · New York Times', 'The Hindu', 'New York Times'],
  ['RFI · Euractiv', 'RFI', 'Euractiv'],
  ['France 24 · BBC Sport', 'France 24', 'BBC Sport'],
];

let miss = 0;
for (const [a, b] of pairs) {
  if (!s.includes(a)) { miss++; console.log('MISS:', a.slice(0, 50)); continue; }
  s = s.split(a).join(b);
}
for (const [full, a, b] of twoSources) {
  const needle = `"source": "${full}"`;
  if (!s.includes(needle)) { miss++; console.log('MISS src:', full); continue; }
  s = s.split(needle).join(`"source": "${a}",\n      "src2": "${b}"`);
}
writeFileSync(path, s);
const d = JSON.parse(s);
console.log('patched; items:', d.leads.length + d.cards.length + d.briefs.length, 'misses:', miss);
