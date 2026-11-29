import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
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

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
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
