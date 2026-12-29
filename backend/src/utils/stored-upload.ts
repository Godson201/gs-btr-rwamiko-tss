import { BadRequestException, NotFoundException, StreamableFile } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../database/prisma.service';

export type IncomingFile = { buffer: Buffer; originalname: string; mimetype: string };

function detect(data: Buffer) {
  if (data.subarray(0, 5).toString() === '%PDF-') return 'pdf';
  if (data.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (/^GIF8[79]a/.test(data.subarray(0, 6).toString())) return 'gif';
  if (data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP') return 'webp';
  if (data.subarray(4, 12).toString() === 'ftypavif') return 'avif';
  return null;
}

export function prepareUpload(folder: 'avatars' | 'admissions', file: IncomingFile) {
  const ext = detect(file.buffer);
  if (!ext || (ext === 'pdf' && folder === 'avatars') ||
      file.mimetype.replace('image/jpg', 'image/jpeg') !== mime(ext)) {
    throw new BadRequestException('Unsupported or mismatched file content');
  }
  return { key: '/uploads/' + folder + '/' + randomUUID() + '.' + ext, data: new Uint8Array(file.buffer) };
}

function mime(ext: string) {
  return ext === 'pdf' ? 'application/pdf' : ext === 'jpg' ? 'image/jpeg' : 'image/' + ext;
}

export async function download(prisma: PrismaService, folder: 'avatars' | 'admissions', filename: string) {
  if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) throw new NotFoundException();
  const key = '/uploads/' + folder + '/' + filename;
  const stored = await prisma.storedUpload.findUnique({ where: { key } });
  const data = stored ? Buffer.from(stored.data) :
    await readFile(join(process.cwd(), 'uploads', folder, filename)).catch(() => null);
  const ext = data && detect(data);
  if (!data || !ext || (folder === 'avatars' && ext === 'pdf')) throw new NotFoundException();
  return new StreamableFile(data, { type: mime(ext), disposition: ext === 'pdf' ? 'attachment; filename="result.pdf"' : 'inline' });
}
