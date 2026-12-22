import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db, uploadsDir } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

function readNonSeedUploads() {
  if (!fs.existsSync(uploadsDir)) return [];
  const entries = fs.readdirSync(uploadsDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name.startsWith('seed-')) continue;
    const fullPath = path.join(uploadsDir, entry.name);
    files.push({
      filename: entry.name,
      dataBase64: fs.readFileSync(fullPath).toString('base64'),
    });
  }
  return files;
}

function syncSqliteSequence(tableName) {
  const maxId = db.prepare(`SELECT COALESCE(MAX(id), 0) AS maxId FROM ${tableName}`).get().maxId;
  db.prepare('UPDATE sqlite_sequence SET seq = ? WHERE name = ?').run(maxId, tableName);
}

router.get('/', requireAuth, requireRole('admin'), (_req, res) => {
  const users = db
    .prepare('SELECT id, name, email, password_hash, role, created_at FROM users ORDER BY id ASC')
    .all();
  const complaints = db.prepare('SELECT * FROM complaints ORDER BY id ASC').all();
  const contactMessages = db.prepare('SELECT * FROM contact_messages ORDER BY id ASC').all();
  const uploads = readNonSeedUploads();

  const dateStamp = new Date().toISOString().slice(0, 10);
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    users,
    complaints,
    contactMessages,
    uploads,
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="civicclean-backup-${dateStamp}.json"`
  );
  return res.send(JSON.stringify(payload, null, 2));
});

router.post('/restore', requireAuth, requireRole('admin'), (req, res) => {
  const body = req.body;
  if (!body || !Array.isArray(body.users) || !Array.isArray(body.complaints)) {
    return res.status(400).json({
      error: 'Invalid backup file. Expected JSON containing "users" and "complaints" arrays.',
    });
  }

  const hasAdmin = body.users.some((u) => u && u.role === 'admin' && u.email && u.password_hash);
  if (!hasAdmin) {
    return res.status(400).json({
      error: 'Backup must contain at least one valid admin user so access is preserved.',
    });
  }

  const contactMessages = Array.isArray(body.contactMessages) ? body.contactMessages : [];
  const uploads = Array.isArray(body.uploads) ? body.uploads : [];

  try {
    db.exec('BEGIN IMMEDIATE');

    db.exec('DELETE FROM complaints; DELETE FROM contact_messages; DELETE FROM users;');

    const insertUser = db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const u of body.users) {
      insertUser.run(
        Number(u.id),
        String(u.name || ''),
        String(u.email || '').toLowerCase(),
        String(u.password_hash || ''),
        u.role === 'admin' ? 'admin' : 'citizen',
        String(u.created_at || new Date().toISOString().replace('T', ' ').slice(0, 19))
      );
    }

    const insertComplaint = db.prepare(
      `INSERT INTO complaints (
        id, citizen_id, waste_type, description, image_url, resolved_image_url,
        latitude, longitude, address, status, admin_notes, created_at, updated_at, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const c of body.complaints) {
      insertComplaint.run(
        Number(c.id),
        Number(c.citizen_id),
        String(c.waste_type || 'Plastic & Mixed'),
        String(c.description || ''),
        String(c.image_url || '/uploads/seed-waste-1.webp'),
        c.resolved_image_url ? String(c.resolved_image_url) : null,
        Number(c.latitude),
        Number(c.longitude),
        String(c.address || ''),
        ['Pending', 'In Progress', 'Resolved'].includes(c.status) ? c.status : 'Pending',
        c.admin_notes ? String(c.admin_notes) : null,
        String(c.created_at || new Date().toISOString().replace('T', ' ').slice(0, 19)),
        String(c.updated_at || new Date().toISOString().replace('T', ' ').slice(0, 19)),
        c.resolved_at ? String(c.resolved_at) : null
      );
    }

    const insertMessage = db.prepare(
      `INSERT INTO contact_messages (
        id, sender_name, sender_email, issue_type, subject, description, recipient_email, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const m of contactMessages) {
      insertMessage.run(
        Number(m.id),
        String(m.sender_name || ''),
        String(m.sender_email || ''),
        String(m.issue_type || 'General Feedback'),
        String(m.subject || ''),
        String(m.description || ''),
        String(m.recipient_email || 'shanyasrivastava069@gmail.com'),
        String(m.created_at || new Date().toISOString().replace('T', ' ').slice(0, 19))
      );
    }

    syncSqliteSequence('users');
    syncSqliteSequence('complaints');
    syncSqliteSequence('contact_messages');

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(400).json({ error: err.message || 'Failed to restore database backup.' });
  }

  fs.mkdirSync(uploadsDir, { recursive: true });
  for (const entry of fs.readdirSync(uploadsDir, { withFileTypes: true })) {
    if (entry.isFile() && !entry.name.startsWith('seed-')) {
      fs.unlinkSync(path.join(uploadsDir, entry.name));
    }
  }

  let restoredUploads = 0;
  for (const item of uploads) {
    if (!item || typeof item.filename !== 'string' || typeof item.dataBase64 !== 'string') continue;
    const safeName = path.basename(item.filename);
    if (!safeName || safeName.startsWith('seed-') || safeName.includes('..')) continue;
    fs.writeFileSync(path.join(uploadsDir, safeName), Buffer.from(item.dataBase64, 'base64'));
    restoredUploads += 1;
  }

  return res.json({
    restored: {
      users: body.users.length,
      complaints: body.complaints.length,
      contactMessages: contactMessages.length,
      uploads: restoredUploads,
    },
  });
});

export default router;
