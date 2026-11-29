import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import zlib from 'zlib';
import { createServer as createViteServer } from 'vite';
import apiRouter from './server/routes/apiRouter';
import authRouter from './server/routes/auth';
import vaultRouter from './server/routes/vault';
import { attachLiveVoiceServer } from './server/services/liveVoiceBridge';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lightweight per-IP rate limiter for /api/* routes (protects Gemini quota)
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

function apiRateLimiter(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60_000;
  const maxReq = 90;

  const entry = requestBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    requestBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    next();
    return;
  }
  if (entry.count >= maxReq) {
    res.status(429).json({ error: 'Too many requests. Please pause a moment and try again.' });
    return;
  }
  entry.count += 1;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Allow up to 12MB JSON payload for /api/transcribe base64 audio clips
  app.use(express.json({ limit: '12mb' }));

  // Gzip/Brotli compression for text assets (HTML, JS, CSS, XML, TXT, JSON, SVG)
  app.use((req, res, next) => {
    const acceptEncoding = req.headers['accept-encoding'] || '';
    const supportsGzip = acceptEncoding.includes('gzip');
    const supportsBrotli = acceptEncoding.includes('br');
    const originalSend = res.send;
    res.send = function (body: unknown) {
      if (
        typeof body === 'string' ||
        Buffer.isBuffer(body)
      ) {
        const contentType = res.getHeader('Content-Type') || '';
        const isCompressible =
          typeof contentType === 'string' &&
          (contentType.includes('text/') ||
            contentType.includes('application/json') ||
            contentType.includes('application/xml') ||
            contentType.includes('application/manifest+json') ||
            contentType.includes('image/svg+xml'));
        if (isCompressible) {
          const buffer = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
          if (supportsBrotli) {
            res.setHeader('Content-Encoding', 'br');
            res.setHeader('Content-Length', String(zlib.brotliCompressSync(buffer).length));
            return originalSend.call(this, zlib.brotliCompressSync(buffer));
          }
          if (supportsGzip) {
            res.setHeader('Content-Encoding', 'gzip');
            res.setHeader('Content-Length', String(zlib.gzipSync(buffer).length));
            return originalSend.call(this, zlib.gzipSync(buffer));
          }
        }
      }
      return originalSend.call(this, body);
    };
    next();
  });

  app.use('/api/auth', apiRateLimiter, authRouter);
  app.use('/api/vault', apiRateLimiter, vaultRouter);
  app.use('/api', apiRateLimiter, apiRouter);

  // Never let unmatched /api/* routes fall through to HTML index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Always return JSON for Express parser/middleware errors on /api/* (e.g. 413 payload too large)
  app.use(
    (
      err: { status?: number; type?: string; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api')) {
        const status = typeof err?.status === 'number' ? err.status : 500;
        const message =
          err?.type === 'entity.too.large'
            ? 'Voice clip is too long. Please keep it under 30 seconds.'
            : err?.message || 'Internal server error.';
        res.status(status).json({ error: message });
        return;
      }
      next(err);
    }
  );

  // Discovery files for AI crawlers & agents (served before the SPA catch-all).
  // Resolve from dist/ in production, fall back to public/ in dev.
  function serveDiscoveryFile(
    req: express.Request,
    res: express.Response,
    fileName: string,
    contentType: string
  ): void {
    const distPath = path.resolve(process.cwd(), 'dist', fileName);
    const publicPath = path.resolve(process.cwd(), 'public', fileName);
    const target = fs.existsSync(distPath) ? distPath : publicPath;
    if (!fs.existsSync(target)) {
      res.status(404).type('text/plain').send('Not Found');
      return;
    }
    res.setHeader('Content-Type', `${contentType}; charset=utf-8`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(target);
  }

  app.get('/robots.txt', (req, res) => {
    serveDiscoveryFile(req, res, 'robots.txt', 'text/plain');
  });
  app.get('/llms.txt', (req, res) => {
    serveDiscoveryFile(req, res, 'llms.txt', 'text/plain');
  });
  app.get('/sitemap.xml', (req, res) => {
    serveDiscoveryFile(req, res, 'sitemap.xml', 'application/xml');
  });
  app.get('/manifest.json', (req, res) => {
    serveDiscoveryFile(req, res, 'manifest.json', 'application/manifest+json');
  });
  app.get('/.well-known/ai.txt', (req, res) => {
    serveDiscoveryFile(req, res, '.well-known/ai.txt', 'text/plain');
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    // Cache immutable assets for 1 year; index.html never cached.
    app.use('/assets', express.static(distDir, { dotfiles: 'allow', maxAge: '1y', immutable: true }));
    app.use(express.static(distDir, { dotfiles: 'allow' }));
    app.get('*', (_req, res) => {
      const { pathname } = new URL(_req.url, 'http://localhost');
      const hasStaticExtension = /\.(txt|xml|json|js|css|svg|png|jpg|webp|ico|map)$/i.test(
        pathname
      );
      if (hasStaticExtension) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      if (pathname === '/' || pathname === '/index.html') {
        res.setHeader('Cache-Control', 'no-cache');
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.status(200).type('text/html').sendFile(indexFile);
      } else {
        res.status(503).send('Build output missing. Run npm run build first.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const httpServer = http.createServer(app);
  attachLiveVoiceServer(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Sakhi Udaan server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Sakhi Udaan server:', err);
  process.exit(1);
});
