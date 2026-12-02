import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { ensureSeedImages } from './utils/seedAssets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..');
const dbPath = path.join(serverRoot, 'waste_monitoring.db');
export const uploadsDir = path.join(serverRoot, 'uploads');

export const db = new DatabaseSync(dbPath);

export function initDatabase() {
  ensureSeedImages(uploadsDir);

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('citizen', 'admin')) DEFAULT 'citizen',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      citizen_id INTEGER NOT NULL,
      waste_type TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      resolved_image_url TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      address TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Pending', 'In Progress', 'Resolved')) DEFAULT 'Pending',
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT,
      FOREIGN KEY (citizen_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_complaints_citizen_id ON complaints(citizen_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      issue_type TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      recipient_email TEXT NOT NULL DEFAULT 'shanyasrivastava069@gmail.com',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const citizenHash = bcrypt.hashSync('Citizen@123', 10);
    const adminHash = bcrypt.hashSync('Admin@123', 10);

    const insertUser = db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    const citizenRes = insertUser.run('Aarav Sharma', 'citizen@civicclean.org', citizenHash, 'citizen');
    insertUser.run('Maya Verma', 'admin@civicclean.org', adminHash, 'admin');

    const citizenId = Number(citizenRes.lastInsertRowid);

    const insertComplaint = db.prepare(`
      INSERT INTO complaints (
        citizen_id, waste_type, description, image_url, resolved_image_url,
        latitude, longitude, address, status, admin_notes, created_at, updated_at, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedRows = [
      [
        citizenId,
        'Plastic & Mixed',
        'Community bin overflowing onto the sidewalk near Market Cross junction. Stray animals are scattering bags.',
        '/uploads/seed-waste-1.svg',
        null,
        12.9756,
        77.6042,
        'Market Cross Road, Ward 14',
        'Pending',
        null,
        '2026-12-01 09:15:00',
        '2026-12-01 09:15:00',
        null,
      ],
      [
        citizenId,
        'Construction Debris',
        'Unmarked rubble and broken concrete dumped beside the park perimeter overnight.',
        '/uploads/seed-waste-2.svg',
        null,
        12.9682,
        77.5895,
        'Lalbagh East Avenue, Ward 22',
        'In Progress',
        'Tipper Truck #07 dispatched. Scheduled clearance before 6 PM.',
        '2026-12-01 11:40:00',
        '2026-12-02 08:20:00',
        null,
      ],
      [
        citizenId,
        'Organic Waste',
        'Rotting vegetable and fruit crates stacked behind the central bus bay causing foul odor.',
        '/uploads/seed-waste-3.svg',
        '/uploads/seed-clean-3.svg',
        12.9784,
        77.5718,
        'Central Bus Bay Gate 3, Ward 09',
        'Resolved',
        'Cleared 420 kg organic waste and sanitized pavement with eco-disinfectant.',
        '2026-11-29 07:45:00',
        '2026-11-29 14:10:00',
        '2026-11-29 14:10:00',
      ],
      [
        citizenId,
        'E-Waste',
        'Discarded monitor casings, packaging foam, and cables left near storm drain inlet.',
        '/uploads/seed-waste-4.svg',
        '/uploads/seed-clean-4.svg',
        12.9614,
        77.6381,
        'Outer Ring Tech Park Gate, Ward 31',
        'Resolved',
        'E-waste routed to authorized recycling center; storm drain cleared.',
        '2026-11-30 10:05:00',
        '2026-11-30 16:45:00',
        '2026-11-30 16:45:00',
      ],
      [
        citizenId,
        'Hazardous / Medical',
        'Broken fluorescent tubes and chemical paint tins abandoned near empty corner plot.',
        '/uploads/seed-waste-1.svg',
        null,
        12.9841,
        77.5964,
        '12th Main Civic Enclave, Ward 05',
        'Pending',
        null,
        '2026-12-02 07:30:00',
        '2026-12-02 07:30:00',
        null,
      ],
    ];

    for (const row of seedRows) {
      insertComplaint.run(...row);
    }
  }
}
