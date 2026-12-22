import path from 'path';
import { randomUUID } from 'crypto';

/** `<ownerId>_<random><ext>`: unguessable, and it says who may read or delete the file. */
export function uploadFilename(ownerId: string | undefined, originalName: string): string {
  const ext = path.extname(originalName || '').toLowerCase().replace(/[^.a-z0-9]/g, '');
  return `${ownerId || 'unknown'}_${randomUUID()}${ext}`;
}
