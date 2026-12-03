import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { db, uploadsDir } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';

const router = Router();

const VALID_STATUSES = ['Pending', 'In Progress', 'Resolved'];
const VALID_WASTE_TYPES = [
  'Plastic & Mixed',
  'Organic Waste',
  'Construction Debris',
  'E-Waste',
  'Hazardous / Medical',
];

function mapComplaint(row) {
  return {
    id: row.id,
    citizenId: row.citizen_id,
    citizenName: row.citizen_name || 'Citizen',
    citizenEmail: row.citizen_email || null,
    wasteType: row.waste_type,
    description: row.description,
    imageUrl: row.image_url,
    resolvedImageUrl: row.resolved_image_url,
    latitude: row.latitude,
    longitude: row.longitude,
    address: row.address,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
  };
}

router.get('/stats', (_req, res) => {
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolved
      FROM complaints`
    )
    .get();

  return res.json({
    total: Number(row.total || 0),
    pending: Number(row.pending || 0),
    inProgress: Number(row.in_progress || 0),
    resolved: Number(row.resolved || 0),
  });
});

router.get('/', requireAuth, (req, res) => {
  const { status, wasteType, search } = req.query;
  const conditions = [];
  const params = [];

  if (req.user.role !== 'admin') {
    conditions.push('c.citizen_id = ?');
    params.push(req.user.id);
  }

  if (status && status !== 'All' && VALID_STATUSES.includes(String(status))) {
    conditions.push('c.status = ?');
    params.push(String(status));
  }

  if (wasteType && wasteType !== 'All') {
    conditions.push('c.waste_type = ?');
    params.push(String(wasteType));
  }

  if (search && String(search).trim()) {
    const term = `%${String(search).trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(c.address) LIKE ? OR LOWER(c.description) LIKE ? OR LOWER(c.waste_type) LIKE ? OR LOWER(u.name) LIKE ?)'
    );
    params.push(term, term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(
      `SELECT c.*, u.name AS citizen_name, u.email AS citizen_email
       FROM complaints c
       JOIN users u ON u.id = c.citizen_id
       ${whereClause}
       ORDER BY datetime(c.created_at) DESC, c.id DESC`
    )
    .all(...params);

  return res.json({
    reports: rows.map(mapComplaint),
  });
});

router.post('/', requireAuth, uploadPhoto.single('image'), (req, res) => {
  const wasteType = String(req.body?.wasteType || '').trim();
  const description = String(req.body?.description || '').trim();
  const address = String(req.body?.address || '').trim();
  const latitude = Number(req.body?.latitude);
  const longitude = Number(req.body?.longitude);

  if (!req.file) {
    return res.status(400).json({ error: 'Please capture or upload a garbage photo.' });
  }
  if (!VALID_WASTE_TYPES.includes(wasteType)) {
    return res.status(400).json({ error: 'Please select a valid waste type.' });
  }
  if (description.length < 5) {
    return res.status(400).json({ error: 'Please add a short description (min 5 characters).' });
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return res.status(400).json({ error: 'Valid GPS latitude and longitude are required.' });
  }

  const safeAddress =
    address || `GPS (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;
  const imageUrl = `/uploads/${req.file.filename}`;

  const result = db
    .prepare(
      `INSERT INTO complaints (
        citizen_id, waste_type, description, image_url,
        latitude, longitude, address, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`
    )
    .run(
      req.user.id,
      wasteType,
      description,
      imageUrl,
      latitude,
      longitude,
      safeAddress
    );

  const created = db
    .prepare(
      `SELECT c.*, u.name AS citizen_name, u.email AS citizen_email
       FROM complaints c
       JOIN users u ON u.id = c.citizen_id
       WHERE c.id = ?`
    )
    .get(Number(result.lastInsertRowid));

  return res.status(201).json({ report: mapComplaint(created) });
});

router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  uploadPhoto.single('resolvedImage'),
  (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid report ID.' });
    }

    const existing = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Complaint report not found.' });
    }

    const nextStatus = req.body?.status ? String(req.body.status).trim() : existing.status;
    if (!VALID_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ error: 'Status must be Pending, In Progress, or Resolved.' });
    }

    const adminNotes =
      req.body?.adminNotes !== undefined
        ? String(req.body.adminNotes).trim() || null
        : existing.admin_notes;

    const resolvedImageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : existing.resolved_image_url;

    const resolvedAt =
      nextStatus === 'Resolved'
        ? existing.resolved_at || new Date().toISOString().replace('T', ' ').slice(0, 19)
        : null;

    db.prepare(
      `UPDATE complaints
       SET status = ?,
           admin_notes = ?,
           resolved_image_url = ?,
           resolved_at = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextStatus, adminNotes, resolvedImageUrl, resolvedAt, id);

    const updated = db
      .prepare(
        `SELECT c.*, u.name AS citizen_name, u.email AS citizen_email
         FROM complaints c
         JOIN users u ON u.id = c.citizen_id
         WHERE c.id = ?`
      )
      .get(id);

    return res.json({ report: mapComplaint(updated) });
  }
);

function removeUnusedUpload(assetUrl) {
  if (!assetUrl || !assetUrl.startsWith('/uploads/')) return;
  const filename = path.basename(assetUrl);
  if (filename.startsWith('seed-')) return;

  const refCount = db
    .prepare('SELECT COUNT(*) AS count FROM complaints WHERE image_url = ? OR resolved_image_url = ?')
    .get(assetUrl, assetUrl).count;
  if (refCount > 0) return;

  const fullPath = path.join(uploadsDir, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

router.delete('/:id', requireAuth, requireRole('admin'), (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid report ID.' });
  }

  const existing = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Complaint report not found.' });
  }

  db.prepare('DELETE FROM complaints WHERE id = ?').run(id);
  removeUnusedUpload(existing.image_url);
  removeUnusedUpload(existing.resolved_image_url);

  return res.json({ deletedId: id, message: 'Complaint deleted successfully.' });
});

export default router;
