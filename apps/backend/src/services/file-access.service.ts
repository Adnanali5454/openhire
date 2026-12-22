import prisma from '../config/database';

/**
 * Who may read an uploaded file.
 *
 * New files are named `<ownerId>_<random><ext>`, so the owner is part of the name and cannot be claimed by
 * someone else. Resumes uploaded before that change are matched to the first account that stored them.
 */
export const PUBLIC_UPLOAD_TYPES = ['avatars'];
export const UPLOAD_TYPES = ['avatars', 'resume', 'resumes', 'documents'];

const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const OWNED_NAME = /^([A-Za-z0-9-]+)_.+$/;

export function isSafeUploadPath(type: string, filename: string): boolean {
  return UPLOAD_TYPES.includes(type) && SAFE_NAME.test(filename) && !filename.includes('..');
}

export function ownerFromFilename(filename: string): string | null {
  return OWNED_NAME.exec(filename)?.[1] ?? null;
}

export async function fileOwner(type: string, filename: string): Promise<string | null> {
  const owner = ownerFromFilename(filename);
  if (owner) return owner;
  const first = await prisma.resume.findFirst({
    where: { pdfUrl: `/uploads/${type}/${filename}` },
    orderBy: { createdAt: 'asc' },
    select: { userId: true },
  });
  return first?.userId ?? null;
}

export async function canReadFile(user: { id: string; role: string }, type: string, filename: string): Promise<boolean> {
  if (user.role === 'ADMIN') return true;
  const owner = await fileOwner(type, filename);
  if (!owner) return false;
  if (owner === user.id) return true;
  const url = `/uploads/${type}/${filename}`;

  // A recruiter may open the resume a candidate attached to one of the recruiter's own jobs.
  const application = await prisma.application.findFirst({
    where: { userId: owner, job: { postedById: user.id }, resume: { userId: owner, pdfUrl: url } },
    select: { id: true },
  });
  if (application) return true;

  // A file its owner sent in a conversation is readable by the other people in that conversation.
  const message = await prisma.message.findFirst({
    where: { fileUrl: url, senderId: owner, conversation: { participants: { some: { userId: user.id } } } },
    select: { id: true },
  });
  return message !== null;
}
