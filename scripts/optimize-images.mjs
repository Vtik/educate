// Shrinks the original pictures to small WebP files the app can ship.
//   npm run images [-- <source dir> <output dir>]
// Defaults: data/images-src (originals, not committed) -> data/images (committed).
// File names are kept (<line number>.<ext> -> <line number>.webp). Already up-to-date outputs are skipped.
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SIZE = 400; // longest side in px: pictures show at ~150 px, so this stays sharp on hi-dpi tablets
const QUALITY = 80;
const INPUT = /\.(png|jpe?g|webp|gif|bmp|tiff?|avif)$/i;

const [src = 'data/images-src', out = 'data/images'] = process.argv.slice(2);
await mkdir(out, { recursive: true });

let done = 0;
let skipped = 0;
let before = 0;
let after = 0;
for (const name of await readdir(src).catch(() => {
  console.error(`Source folder not found: ${src}`);
  process.exit(1);
})) {
  if (!INPUT.test(name)) continue;
  const from = path.join(src, name);
  const to = path.join(out, `${path.parse(name).name}.webp`);
  const [a, b] = await Promise.all([stat(from), stat(to).catch(() => null)]);
  if (b && b.mtimeMs >= a.mtimeMs) {
    skipped++;
    continue;
  }
  await sharp(from).resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(to);
  before += a.size;
  after += (await stat(to)).size;
  done++;
}
const mb = (n) => (n / 1048576).toFixed(1);
console.log(`${done} converted (${mb(before)} MB -> ${mb(after)} MB), ${skipped} already up to date.`);
