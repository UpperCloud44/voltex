import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { ValidationError } from '../errors/AppError.js';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const uploadDir = path.resolve(serverRoot, env.UPLOAD_DIR);

// File signatures (magic bytes). The MIME type sent by the client is not trusted.
const SIGNATURES = [
  { ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: 'webp', test: (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
];

export const uploadService = {
  // Validates the content, stores it under a random name and returns the public URL.
  async saveImage(file) {
    if (!file) throw new ValidationError([{ field: 'file', message: 'Выберите изображение для загрузки' }]);

    const signature = SIGNATURES.find((s) => s.test(file.buffer));
    if (!signature) {
      throw new ValidationError([{ field: 'file', message: 'Only JPEG, PNG or WebP images are allowed' }]);
    }

    await fs.mkdir(uploadDir, { recursive: true });
    const filename = `${randomUUID()}.${signature.ext}`;
    await fs.writeFile(path.join(uploadDir, filename), file.buffer, { flag: 'wx' });
    return { url: `/uploads/${filename}`, size: file.size, type: signature.ext };
  },
};
