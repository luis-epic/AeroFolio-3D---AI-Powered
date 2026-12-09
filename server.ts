import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chatService, ttsService } from './server/container.ts';

const PORT = Number(process.env.PORT) || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (
      req.path.startsWith('/models/') ||
      req.path.startsWith('/draco/') ||
      req.path.startsWith('/hero/')
    ) {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    }
    next();
  });
  app.use(express.json({ limit: '128kb' }));

  app.post('/api/chat', async (req, res) => {
    const result = await chatService.execute(req.body, req.ip || 'unknown');
    res.setHeader('Cache-Control', 'no-store');
    if (!result.ok) {
      if (result.retryAfter) {
        res.setHeader('Retry-After', String(result.retryAfter));
      }
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.status).json({ text: result.text });
  });

  app.post('/api/tts', async (req, res) => {
    const result = await ttsService.synthesize(req.body, req.ip || 'unknown');
    if (!result.ok) {
      if (result.retryAfter) {
        res.setHeader('Retry-After', String(result.retryAfter));
      }
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', 'private, max-age=600');
    res.status(result.status).send(result.audio);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.warn(`[server] Listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
