import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const DEVELOPER_EMAIL = 'shanyasrivastava069@gmail.com';
const VALID_ISSUE_TYPES = [
  'Bug Report',
  'Map / GPS Issue',
  'Feature Request',
  'Account / Login Help',
  'General Feedback',
];

router.post('/', (req, res) => {
  const senderName = String(req.body?.name || '').trim();
  const senderEmail = String(req.body?.email || '').trim().toLowerCase();
  const issueType = String(req.body?.issueType || 'General Feedback').trim();
  const subject = String(req.body?.subject || '').trim();
  const description = String(req.body?.description || '').trim();

  if (senderName.length < 2) {
    return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!VALID_ISSUE_TYPES.includes(issueType)) {
    return res.status(400).json({ error: 'Please select a valid issue category.' });
  }
  if (subject.length < 3) {
    return res.status(400).json({ error: 'Please provide a short subject (min 3 characters).' });
  }
  if (description.length < 10) {
    return res.status(400).json({ error: 'Please describe the issue (min 10 characters).' });
  }

  const result = db
    .prepare(
      `INSERT INTO contact_messages (
        sender_name, sender_email, issue_type, subject, description, recipient_email
      ) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(senderName, senderEmail, issueType, subject, description, DEVELOPER_EMAIL);

  const saved = db
    .prepare('SELECT * FROM contact_messages WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  return res.status(201).json({
    message: `Your issue has been logged for ${DEVELOPER_EMAIL}.`,
    ticket: {
      id: saved.id,
      name: saved.sender_name,
      email: saved.sender_email,
      issueType: saved.issue_type,
      subject: saved.subject,
      description: saved.description,
      recipientEmail: saved.recipient_email,
      createdAt: saved.created_at,
    },
  });
});

router.get('/', requireAuth, requireRole('admin'), (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM contact_messages ORDER BY datetime(created_at) DESC, id DESC')
    .all();

  return res.json({ messages: rows });
});

export default router;
