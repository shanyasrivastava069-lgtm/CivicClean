import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { initDatabase, uploadsDir } from './db.js';
import authRoutes from './routes/auth.js';
import reportRoutes from './routes/reports.js';
import contactRoutes from './routes/contact.js';

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'public-waste-monitoring-api' });
});

// Mount directly as specified (/auth/*, /reports/*, /contact) and under /api/* for Vite proxy convenience
app.use('/auth', authRoutes);
app.use('/reports', reportRoutes);
app.use('/contact', contactRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/contact', contactRoutes);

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
