import https from 'https';
import fs from 'fs';
import path from 'path';

const font = 'Noto Sans Regular';
const outDir = path.join('src', 'assets', 'fonts', font);
fs.mkdirSync(outDir, { recursive: true });

const ranges = [];
for (let i = 0; i < 65536; i += 256) ranges.push(`${i}-${i + 255}`);

let idx = 0;
const CONCURRENCY = 8;

function next() {
  if (idx >= ranges.length) return;
  const range = ranges[idx++];
  const file = path.join(outDir, `${range}.pbf`);
  if (fs.existsSync(file)) { next(); return; }
  const url = `https://demotiles.maplibre.org/font/${encodeURIComponent(font)}/${range}.pbf`;
  const out = fs.createWriteStream(file);
  https.get(url, res => {
    res.pipe(out);
    out.on('finish', () => { console.log(`✓ ${range}`); next(); });
  }).on('error', err => {
    console.error(`✗ ${range}: ${err.message}`);
    fs.unlinkSync(file);
    next();
  });
}
for (let i = 0; i < CONCURRENCY; i++) next();
