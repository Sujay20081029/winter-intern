  import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { taskRouter } from './routes/tasks.js';
import { userRouter } from './routes/users.js';
import { authRouter } from './routes/auth.js';
import { aiRouter } from './routes/ai.js';

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      const error = new Error('Origin is not allowed by CORS.');
      error.code = 'CORS_ORIGIN_DENIED';
      callback(error);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '100kb', strict: true }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/users', userRouter);

const frontendDir = fileURLToPath(new URL('../../dist/', import.meta.url));
if (existsSync(path.join(frontendDir, 'index.html'))) {
  app.use(express.static(frontendDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && req.accepts('html')) {
      res.sendFile(path.join(frontendDir, 'index.html'));
      return;
    }
    next();
  });
}

app.use(notFoundHandler);
app.use(errorHandler);
