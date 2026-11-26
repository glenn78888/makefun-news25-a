// make.fun news-image-20261125 entry point.
//
// The finished infographic is the PNG beside this file; the program copies it to
// the output directory the grader hands over, unchanged, so both runs write the
// same bytes. Node 22, standard library only, no network, nothing is installed.
//
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const bytes = readFileSync(target);
const png = bytes.subarray(0, 8);
const isPng = png[0] === 0x89 && png[1] === 0x50 && png[2] === 0x4e && png[3] === 0x47;
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);

if (!isPng) throw new Error('entry.png is not a PNG');
if (width !== 1024 || height !== 1024) throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
if (bytes.length > 1048576) throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);

console.log(
  `entry.png written to ${target}: ${bytes.length} bytes, ${width}x${height}, ` +
  `sha256 ${createHash('sha256').update(bytes).digest('hex')}`,
);
