import path from 'node:path';
import multer from 'multer';
import { uploadsDir } from '../db.js';

const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif'];
const HEIC_EXTS = new Set(['.heic', '.heif']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '.jpg').toLowerCase() || '.jpg';
    const safeExt = ALLOWED_IMAGE_EXTS.includes(ext) ? ext : '.jpg';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `waste-${uniqueSuffix}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isImageMime = Boolean(file.mimetype && file.mimetype.startsWith('image/'));
  const isHeicFallback =
    HEIC_EXTS.has(ext) && (!file.mimetype || file.mimetype === 'application/octet-stream');

  if (isImageMime || isHeicFallback) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPG, PNG, WEBP, HEIC) are allowed.'));
  }
};

export const uploadPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB
  },
});
