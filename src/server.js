import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { connectDatabase, isDatabaseConnected } from './config/database.js';
import { seedInitialAvaliacoes, seedInitialPreco } from '../seed.js';
import { createAvaliacoesRouter } from './routes/avaliacoes.js';
import { createContatosRouter } from './routes/contatos.js';
import { createPrecosRouter } from './routes/precos.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, '..', 'public');

export function createApp() {
  const app = express();

  // Necessário atrás de proxy reverso (ex.: Railway) para req.ip refletir o IP real do cliente
  app.set('trust proxy', 1);

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use(express.static(publicDir));

  app.use('/api/avaliacoes', createAvaliacoesRouter());
  app.use('/api/contatos', createContatosRouter());
  app.use('/api/precos', createPrecosRouter());

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      mongodb: isDatabaseConnected() ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('*', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}

export async function startServer() {
  const app = createApp();
  const port = process.env.PORT || 3000;

  const connected = await connectDatabase();
  if (connected) {
    try {
      await seedInitialAvaliacoes();
      await seedInitialPreco();
    } catch (err) {
      console.warn('[Seed] Aviso ao popular dados iniciais:', err.message);
    }
  }

  return app.listen(port, () => {
    console.log(`[Servidor] MacroTerminal LP rodando em http://localhost:${port}`);
  });
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  startServer();
}
