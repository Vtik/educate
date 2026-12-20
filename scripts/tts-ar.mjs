// Génère data/audio_ar/<ligne>.wav pour chaque mot arabe de data/words_fr.csv.
// Usage: node scripts/tts-ar.mjs [--limit N] [--force] [--before ISO_DATE]
// --before: régénère aussi les fichiers plus anciens que cette date (reprise après une panne du serveur)
// (ligne = numéro de ligne du CSV, en-tête = 1)
import fs from 'node:fs';
import path from 'node:path';

const URL = 'http://127.0.0.1:5005/';
const CSV = 'data/words_fr.csv';
const OUT = 'data/audio_ar';
const args = process.argv.slice(2);
const force = args.includes('--force');
const before = args.includes('--before') ? new Date(args[args.indexOf('--before') + 1]) : null;
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;

// --under-kb N: régénère uniquement les fichiers existants plus petits que N Ko (1 Ko = 1024 octets)
const underKb = args.includes('--under-kb') ? Number(args[args.indexOf('--under-kb') + 1]) : 0;
const seed = args.includes('--seed') ? Number(args[args.indexOf('--seed') + 1]) : 4;

fs.mkdirSync(OUT, { recursive: true });
const lines = fs.readFileSync(CSV, 'utf8').split(/\r?\n/);
const cache = new Map();
let done = 0;
let failed = 0;

for (let i = 1; i < lines.length && done < limit; i++) {
  if (!lines[i]) continue;
  const text = lines[i].split(';')[5]?.trim();
  if (!text) continue;
  const file = path.join(OUT, `${i + 1}.wav`);
  if (underKb) {
    if (!fs.existsSync(file) || fs.statSync(file).size >= underKb * 1024) continue;
  } else if (!force && fs.existsSync(file) && !(before && fs.statSync(file).mtime < before)) continue;
  try {
    let buf = cache.get(text);
    if (!buf) {
      const res = await fetch(URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, speed: 0.5, keep_tashkeel: true, seed, cfg_strength: 4, nfe_step: 32, sway_sampling_coef: -1 }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 100) throw new Error(`réponse trop courte (${buf.length} octets)`);
      cache.set(text, buf);
    }
    fs.writeFileSync(file, buf);
    done++;
    console.log(`${file} ${buf.length} o`);
  } catch (e) {
    failed++;
    console.error(`ligne ${i + 1} (${text}): ${e.message}`);
  }
}
console.log(`écrits: ${done}, échecs: ${failed}`);
if (failed) process.exit(1);
