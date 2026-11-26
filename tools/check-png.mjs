// Strict PNG validator (standard library only). Checks the signature, every chunk
// length and CRC, the IHDR geometry, the palette size, that the IDAT stream
// inflates to exactly the pixel data the header describes, and that IEND closes
// the file. Usage: node tools/check-png.mjs <file>
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function checkPng(buf) {
  const problems = [];
  const info = {};
  if (buf.length < 8) return { ok: false, problems: ['file is shorter than a PNG signature'], info };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    return { ok: false, problems: ['file is a JPEG, not a PNG'], info: { format: 'jpeg' } };
  }
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (buf[i] !== sig[i]) return { ok: false, problems: ['bad PNG signature'], info };
  info.format = 'png';

  let off = 8;
  let sawIHDR = false, sawIEND = false, sawIDAT = false;
  const idat = [];
  let plteBytes = 0;
  while (off < buf.length) {
    if (off + 8 > buf.length) { problems.push('truncated chunk header'); break; }
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const dataStart = off + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) { problems.push(`chunk ${type} runs past the end of the file`); break; }
    const data = buf.subarray(dataStart, dataEnd);
    const want = buf.readUInt32BE(dataEnd);
    const got = crc32(buf.subarray(off + 4, dataEnd));
    if (want !== got) problems.push(`chunk ${type} CRC mismatch (want ${want.toString(16)}, got ${got.toString(16)})`);
    if (type === 'IHDR') {
      if (sawIHDR) problems.push('more than one IHDR');
      sawIHDR = true;
      info.width = data.readUInt32BE(0);
      info.height = data.readUInt32BE(4);
      info.depth = data[8];
      info.colorType = data[9];
      info.interlace = data[12];
      if (data.length !== 13) problems.push(`IHDR is ${data.length} bytes, expected 13`);
      if (info.width === 0 || info.height === 0) problems.push('IHDR has a zero dimension');
      if (info.interlace !== 0) problems.push('interlaced PNG is not supported by this check');
      if (![0, 2, 3, 4, 6].includes(info.colorType)) problems.push(`unknown colour type ${info.colorType}`);
    } else if (type === 'PLTE') {
      plteBytes += len;
      if (len % 3 !== 0) problems.push(`PLTE length ${len} is not a multiple of 3`);
      if (len > 768) problems.push(`PLTE holds ${len / 3} colours, more than the 256 allowed`);
    } else if (type === 'IDAT') {
      sawIDAT = true;
      idat.push(data);
    } else if (type === 'IEND') {
      sawIEND = true;
      if (len !== 0) problems.push('IEND is not empty');
      off = dataEnd + 4;
      if (off !== buf.length) problems.push(`trailing bytes after IEND (${buf.length - off})`);
      break;
    }
    off = dataEnd + 4;
  }
  if (!sawIHDR) problems.push('no IHDR chunk');
  if (!sawIDAT) problems.push('no IDAT chunk');
  if (!sawIEND) problems.push('no IEND chunk');
  info.paletteColours = plteBytes / 3;

  if (sawIHDR && sawIDAT) {
    let raw;
    try {
      raw = inflateSync(Buffer.concat(idat));
    } catch (e) {
      problems.push(`IDAT does not inflate: ${e.message}`);
    }
    if (raw) {
      const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[info.colorType];
      const bpp = Math.ceil((channels * (info.depth || 8)) / 8);
      const rowBytes = Math.ceil((info.width * channels * (info.depth || 8)) / 8);
      const expect = (rowBytes + 1) * info.height;
      info.rawBytes = raw.length;
      info.expectBytes = expect;
      if (raw.length !== expect) problems.push(`inflated image data is ${raw.length} bytes, IHDR describes ${expect}`);
      let filtersOk = true;
      for (let y = 0; y < info.height; y++) {
        const f = raw[y * (rowBytes + 1)];
        if (f > 4) { filtersOk = false; break; }
      }
      if (!filtersOk) problems.push('invalid scanline filter byte in the image data');
    }
  }
  return { ok: problems.length === 0, problems, info };
}

if (process.argv[1] && process.argv[1].endsWith('check-png.mjs')) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node tools/check-png.mjs <file>');
    process.exit(2);
  }
  const buf = readFileSync(file);
  const r = checkPng(buf);
  const i = r.info;
  console.log(`${file}: ${r.ok ? 'OK' : 'INVALID'}  format=${i.format || '?'} ${i.width || '?'}x${i.height || '?'} ` +
    `depth=${i.depth ?? '?'} colourType=${i.colorType ?? '?'} palette=${i.paletteColours ?? 0} bytes=${buf.length}`);
  for (const p of r.problems) console.log(`  - ${p}`);
  process.exit(r.ok ? 0 : 1);
}
