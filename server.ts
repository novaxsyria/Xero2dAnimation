import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createExportRouter } from './server/exportRoutes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  let boundPort = PORT;
  app.use('/api/export', createExportRouter(PROJECT_ROOT, () => boundPort));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, studio: 'AmberFrame Animation Studio' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: PROJECT_ROOT,
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(PROJECT_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    const addr = server.address();
    if (addr && typeof addr === 'object') {
      boundPort = addr.port;
    }
    console.log(`AmberFrame Animation Studio running on http://0.0.0.0:${boundPort}`);
  });
}

void startServer();
