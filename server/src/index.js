import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { initDatabase, uploadsDir } from './db.js';
import authRoutes from './routes/auth.js';
import reportRoutes from './routes/reports.js';
import contactRoutes from './routes/contact.js';
import backupRoutes from './routes/backup.js';

initDatabase();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistDir = path.resolve(__dirname, '../../client/dist');
const clientIndexFile = path.join(clientDistDir, 'index.html');
const hasClientBuild = fs.existsSync(clientIndexFile);

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use('/backup', express.json({ limit: '50mb' }), backupRoutes);
app.use('/api/backup', express.json({ limit: '50mb' }), backupRoutes);
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'public-waste-monitoring-api' });
});

if (hasClientBuild) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    const isApiOrAsset =
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path === '/health';
    if (!isApiOrAsset && !req.headers.authorization && req.accepts(['html', 'json']) === 'html') {
      return res.sendFile(clientIndexFile);
    }
    return next();
  });
}

// Mount directly as specified (/auth/*, /reports/*, /contact) and under /api/* for Vite proxy convenience
app.use('/auth', authRoutes);
app.use('/reports', reportRoutes);
app.use('/contact', contactRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/contact', contactRoutes);

if (hasClientBuild) {
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/auth') ||
      req.path.startsWith('/reports') ||
      req.path.startsWith('/contact') ||
      req.path.startsWith('/backup') ||
      req.path.startsWith('/uploads') ||
      req.path === '/health'
    ) {
      return next();
    }
    return res.sendFile(clientIndexFile);
  });
}

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Image file size must be 8 MB or smaller.' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Unexpected server error.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Waste Monitoring API running on http://localhost:${PORT}`);
});
