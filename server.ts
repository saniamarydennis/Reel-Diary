import express from 'express';
import dotenv from 'dotenv';
import {createServer as createViteServer} from 'vite';
import path from 'path';
import {fileURLToPath} from 'url';
import {execFile} from 'child_process';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const PALETTE_SCRIPT_PATH = path.resolve(__dirname, 'scripts', 'extract_palette.py');

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  // Server-side TMDB proxy so TMDB_API_KEY stays off the client bundle on Node hosts
  app.get('/api/tmdb/status', (_req, res) => {
    res.json({configured: Boolean(process.env.TMDB_API_KEY)});
  });

  app.get('/api/tmdb/search', async (req, res) => {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'TMDB_NOT_CONFIGURED',
        message: 'TMDB_API_KEY is not configured on the server.',
      });
      return;
    }

    const q = String(req.query.q ?? '').trim();
    if (q.length < 1 || q.length > 100) {
      res.status(400).json({error: 'INVALID_QUERY', results: []});
      return;
    }

    try {
      const url = new URL('https://api.themoviedb.org/3/search/movie');
      url.searchParams.set('api_key', apiKey);
      url.searchParams.set('query', q);
      url.searchParams.set('include_adult', 'false');
      url.searchParams.set('language', 'en-US');
      url.searchParams.set('page', '1');

      const tmdbRes = await fetch(url.toString());
      if (!tmdbRes.ok) {
        res.status(tmdbRes.status).json({
          error: 'TMDB_UPSTREAM_ERROR',
          message: `TMDB returned status ${tmdbRes.status}.`,
        });
        return;
      }

      const data = await tmdbRes.json();
      res.json({results: Array.isArray(data.results) ? data.results.slice(0, 10) : []});
    } catch (err) {
      res.status(502).json({
        error: 'TMDB_NETWORK_ERROR',
        message: err instanceof Error ? err.message : 'Unable to reach TMDB.',
      });
    }
  });

  // Python k-means dominant palette extractor for uploaded diary photos & ticket stubs
  app.post('/api/palette/extract', (req, res) => {
    const body = req.body as {pixels?: unknown; k?: unknown};
    if (!Array.isArray(body?.pixels) || body.pixels.length === 0) {
      res.status(400).json({error: 'INVALID_PIXELS'});
      return;
    }

    const sanitizedPixels: [number, number, number][] = [];
    const cap = Math.min(body.pixels.length, 4000);
    for (let i = 0; i < cap; i++) {
      const px = body.pixels[i];
      if (!Array.isArray(px) || px.length < 3) continue;
      const r = Number(px[0]);
      const g = Number(px[1]);
      const b = Number(px[2]);
      if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) continue;
      sanitizedPixels.push([
        Math.max(0, Math.min(255, Math.round(r))),
        Math.max(0, Math.min(255, Math.round(g))),
        Math.max(0, Math.min(255, Math.round(b))),
      ]);
    }

    if (sanitizedPixels.length === 0) {
      res.status(400).json({error: 'INVALID_PIXELS'});
      return;
    }

    const kRaw = Number(body.k);
    const k = Number.isFinite(kRaw) ? Math.max(2, Math.min(8, Math.round(kRaw))) : 5;

    const child = execFile(
      'python3',
      [PALETTE_SCRIPT_PATH],
      {timeout: 5000, maxBuffer: 512 * 1024},
      (err, stdout) => {
        if (err) {
          res.status(503).json({error: 'PALETTE_EXTRACTOR_UNAVAILABLE'});
          return;
        }
        try {
          const parsed = JSON.parse(stdout);
          res.json({
            palette: Array.isArray(parsed.palette) ? parsed.palette : [],
            sampleCount: Number(parsed.sampleCount) || sanitizedPixels.length,
            source: 'python',
          });
        } catch {
          res.status(500).json({error: 'PALETTE_PARSE_ERROR'});
        }
      },
    );

    if (child.stdin) {
      child.stdin.on('error', () => {
        // Ignore broken pipe if python exits early
      });
      child.stdin.write(JSON.stringify({pixels: sanitizedPixels, k}));
      child.stdin.end();
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Reel Diary server listening on http://localhost:${PORT}`);
  });
}

startServer();
