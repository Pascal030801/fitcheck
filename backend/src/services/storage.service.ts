import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { capabilities, env } from '../config/env';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function getExtension(mimeType: string, originalName: string): string {
  const fromName = path.extname(originalName).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif'].includes(fromName)) {
    return fromName;
  }
  if (mimeType.includes('png')) return '.png';
  if (mimeType.includes('webp')) return '.webp';
  if (mimeType.includes('svg')) return '.svg';
  return '.jpg';
}

export async function saveImageFile(
  buffer: Buffer,
  mimeType: string,
  originalName: string,
  folder: 'wardrobe' | 'pins' = 'wardrobe'
): Promise<{ imageUrl: string; storageMode: 'supabase_storage' | 'local_disk' }> {
  const ext = getExtension(mimeType, originalName);
  const objectName = `${folder}/${uuidv4()}${ext}`;

  if (capabilities.hasSupabaseStorage) {
    try {
      const baseUrl = env.supabaseUrl.replace(/\/$/, '');
      const uploadUrl = `${baseUrl}/storage/v1/object/${env.supabaseStorageBucket}/${objectName}`;
      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
          apikey: env.supabaseServiceRoleKey,
          'Content-Type': mimeType || 'application/octet-stream',
          'x-upsert': 'true',
        },
        body: new Uint8Array(buffer),
      });
      if (res.ok) {
        const publicUrl = `${baseUrl}/storage/v1/object/public/${env.supabaseStorageBucket}/${objectName}`;
        return { imageUrl: publicUrl, storageMode: 'supabase_storage' };
      }
      console.warn('[Storage] Supabase Storage upload gagal, fallback ke local disk:', res.status);
    } catch (err) {
      console.warn('[Storage] Error Supabase Storage, fallback ke local disk:', err);
    }
  }

  ensureUploadDir();
  const folderPath = path.join(UPLOAD_DIR, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  const fileName = path.basename(objectName);
  fs.writeFileSync(path.join(folderPath, fileName), buffer);
  return {
    imageUrl: `/uploads/${folder}/${fileName}`,
    storageMode: 'local_disk',
  };
}
