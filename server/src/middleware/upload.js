import multer from 'multer';
import { env } from '../config/env.js';

// Images are kept in memory only long enough to be validated, then written by uploadService.
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.UPLOAD_MAX_SIZE_MB * 1024 * 1024, files: 1 },
}).single('file');
