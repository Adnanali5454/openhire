import fs from 'fs';
import path from 'path';
import axios from 'axios';
import env from '../config/env';
import { uploadFilename } from '../utils/upload-filename';

const USE_VERCEL_BLOB = !!env.BLOB_READ_WRITE_TOKEN;

export class UploadService {
  // ─── Save file (auto-selects Vercel Blob or local disk) ───────────────────

  async saveFile(file: any, type: string, ownerId: string): Promise<string> {
    if (USE_VERCEL_BLOB) {
      return this.saveToVercelBlob(file, type, ownerId);
    }
    return this.saveToLocalDisk(file, type, ownerId);
  }

  // ─── Vercel Blob ──────────────────────────────────────────────────────────

  private async saveToVercelBlob(file: any, type: string, ownerId: string): Promise<string> {
    const fallbackExt = file.mimetype === 'application/pdf' ? '.pdf' : '.bin';
    const filename = `${type}/${uploadFilename(ownerId, file.originalname || fallbackExt)}`;
    const fileBuffer: Buffer = file.buffer || (file.path ? fs.readFileSync(file.path) : file);

    const response = await axios.put(
      `https://blob.vercel-storage.com/${filename}`,
      fileBuffer,
      {
        headers: {
          Authorization: `Bearer ${env.BLOB_READ_WRITE_TOKEN}`,
          'x-api-version': '7',
          'content-type': file.mimetype || 'application/octet-stream',
        },
      }
    );

    return response.data.url as string;
  }

  // ─── Local Disk ───────────────────────────────────────────────────────────

  private async saveToLocalDisk(file: any, type: string, ownerId: string): Promise<string> {
    const uploadDir = path.join(env.UPLOAD_DIR, type);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = uploadFilename(ownerId, file.originalname);
    const filepath = path.join(uploadDir, filename);

    if (file.path) {
      // Multer already wrote the upload to a working folder: move it into place.
      fs.copyFileSync(file.path, filepath);
      fs.unlinkSync(file.path);
    } else {
      fs.writeFileSync(filepath, file.buffer || file);
    }
    return `/uploads/${type}/${filename}`;
  }

  // ─── Delete file ──────────────────────────────────────────────────────────

  async deleteFile(filename: string, type: string): Promise<void> {
    if (USE_VERCEL_BLOB) {
      // Vercel Blob delete via API
      try {
        await axios.delete('https://blob.vercel-storage.com', {
          headers: {
            Authorization: `Bearer ${env.BLOB_READ_WRITE_TOKEN}`,
            'x-api-version': '7',
          },
          data: { urls: [`${type}/${filename}`] },
        });
      } catch (error) {
        console.error('[Blob] Delete failed:', error);
      }
      return;
    }

    const filepath = path.join(env.UPLOAD_DIR, type, filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
  }

  // ─── Utilities ────────────────────────────────────────────────────────────

  async extractPdfText(filePath: string): Promise<string> {
    try {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } catch {
      throw new Error('Failed to extract PDF text');
    }
  }

  validateMimeType(buffer: Buffer, expectedTypes: string[]): boolean {
    const magicNumbers: Record<string, number[]> = {
      'application/pdf': [0x25, 0x50, 0x44, 0x46],
      'image/jpeg': [0xff, 0xd8, 0xff],
      'image/png': [0x89, 0x50, 0x4e, 0x47],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
        0x50, 0x4b, 0x03, 0x04,
      ],
    };

    for (const type of expectedTypes) {
      const magic = magicNumbers[type];
      if (magic && buffer.subarray(0, magic.length).every((byte, i) => byte === magic[i])) {
        return true;
      }
    }
    return false;
  }

  async resizeImage(filePath: string, maxWidth: number, maxHeight: number): Promise<Buffer> {
    try {
      const sharp = require('sharp');
      return await sharp(filePath)
        .resize(maxWidth, maxHeight, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();
    } catch {
      throw new Error('Failed to resize image');
    }
  }
}

export const uploadService = new UploadService();
