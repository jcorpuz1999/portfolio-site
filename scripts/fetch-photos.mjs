/*
 * Downloads the demo photos into src/assets/photos so they ship with the site.
 *
 *   npm run photos                  every photo in src/demos/photoList.js that has an id
 *   npm run photos -- --force       download again, replacing files that exist
 *   npm run photos -- --only=mug-sage,room-living
 *   npm run photos -- --width=1600  widest side in pixels (default 1200)
 *
 * A key that already has a file in the folder (any of .jpg .jpeg .png .webp
 * .avif) is skipped, so a photo you saved yourself is never replaced.
 * Entries without an id (photos you added from another site) are skipped too.
 *
 * PHOTO_CDN and PHOTO_OUT override the source and the folder, for testing.
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHOTOS, UNSPLASH_CDN } from '../src/demos/photoList.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.env.PHOTO_OUT || path.join(root, 'src/assets/photos'));
const cdn = process.env.PHOTO_CDN || UNSPLASH_CDN;

const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const value = name => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1];

const force = flag('force');
const only = value('only')?.split(',').map(s => s.trim()).filter(Boolean);
const width = Number(value('width')) || 1200;
const EXT = /\.(jpe?g|png|webp|avif)$/i;

if (only) {
  const unknown = only.filter(k => !PHOTOS[k]);
  if (unknown.length) {
    console.error(`Not in photoList.js: ${unknown.join(', ')}`);
    process.exit(1);
  }
}

await mkdir(out, { recursive: true });
const have = new Set((await readdir(out)).filter(f => EXT.test(f)).map(f => f.replace(EXT, '')));

const jobs = [];
let skipped = 0;
for (const [key, e] of Object.entries(PHOTOS)) {
  if (e.alias || !e.id) continue;
  if (only && !only.includes(key)) continue;
  if (have.has(key) && !force) { skipped++; continue; }
  jobs.push([key, e]);
}

async function get(url) {
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get('content-type') || '';
      if (!type.startsWith('image/')) throw new Error(`not an image (${type || 'no content type'})`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      last = err;
      if (attempt < 3) await new Promise(r => setTimeout(r, 600 * attempt));
    }
  }
  throw last;
}

const failures = [];
let done = 0;
const queue = [...jobs];
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [key, e] = job;
    const url = `${cdn}${e.id}?auto=format&fit=max&w=${width}&q=78&fm=jpg`;
    try {
      const bytes = await get(url);
      await writeFile(path.join(out, `${key}.jpg`), bytes);
      done++;
      console.log(`  saved ${key}.jpg  (${Math.round(bytes.length / 1024)} KB)`);
    } catch (err) {
      failures.push(key);
      console.error(`  failed ${key}: ${err.message}`);
    }
  }
}

console.log(`Downloading ${jobs.length} photo${jobs.length === 1 ? '' : 's'} into ${path.relative(root, out) || '.'}${skipped ? ` (${skipped} already there)` : ''}`);
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, worker));

console.log(`Done: ${done} saved, ${skipped} skipped, ${failures.length} failed.`);
if (failures.length) {
  console.error(`Try again for: npm run photos -- --only=${failures.join(',')}`);
  process.exit(1);
}
if (done) console.log('Commit the new files in src/assets/photos along with the rest of your changes.');
