import { createServer } from 'http';
import { createReadStream, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILE = join(__dirname, 'src/assets/nrw.pmtiles');
const PORT = 3001;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Range',
};

createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  if (req.url !== '/nrw.pmtiles') { res.writeHead(404); res.end(); return; }

  const { size } = statSync(FILE);
  res.writeHead(200, {
    ...CORS,
    'Content-Type': 'application/octet-stream',
    'Content-Length': size,
    'Accept-Ranges': 'bytes',
  });
  createReadStream(FILE).pipe(res);
}).listen(PORT, () => console.log(`Tile server → http://localhost:${PORT}/nrw.pmtiles`));
