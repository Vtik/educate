// Génère les images WebP manquantes de data/images via l'API locale de génération (D:\LLM local\ui, port 8765).
// Usage: node scripts/gen-images.mjs [--limit N] [--force] [--only 268,270]
// Une image par ligne du CSV (indice_en = prompt), nommée <numéro de ligne>.webp (en-tête = ligne 1), 400x400.
import fs from 'node:fs';
import path from 'node:path';

const API = 'http://127.0.0.1:8765/api/generate';
const UI_OUT = 'D:/LLM local/ui/out'; // dossier où le serveur écrit ses fichiers
const CSV = 'data/words_fr.csv';
const OUT = 'data/images';
const args = process.argv.slice(2);
const force = args.includes('--force');
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;

// --only 268,270 : régénère uniquement ces lignes (écrase l'image existante)
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',').map(Number) : [];

fs.mkdirSync(OUT, { recursive: true });
const lines = fs.readFileSync(CSV, 'utf8').split(/\r?\n/);
let done = 0;
let failed = 0;

for (let i = 1; i < lines.length && done < limit; i++) {
  if (!lines[i]) continue;
  const [word, , , , hint] = lines[i].split(';');
  const dest = path.join(OUT, `${i + 1}.webp`);
  if (only.length ? !only.includes(i + 1) : !force && fs.existsSync(dest)) continue;
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hint: hint || word, extra: '', style: 'edu-cartoon', size: 768, format: 'webp', quality: 85, webp_size: 400, seed: '' }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
    fs.copyFileSync(path.join(UI_OUT, body.file), dest);
    done++;
    console.log(`${dest} (${word}) seed ${body.seed}`);
  } catch (e) {
    failed++;
    console.error(`ligne ${i + 1} (${word}): ${e.message}`);
  }
}
console.log(`générés: ${done}, échecs: ${failed}`);
if (failed) process.exit(1);
