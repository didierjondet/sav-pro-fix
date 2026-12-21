/** Règle des fichiers envoyables depuis le téléphone (miroir dans l'edge function mobile-sav-upload). */
export const MOBILE_UPLOAD_TYPES: Record<string, { ext: string; maxBytes: number }> = {
  'image/jpeg': { ext: 'jpg', maxBytes: 5 * 1024 * 1024 },
  'image/png': { ext: 'png', maxBytes: 5 * 1024 * 1024 },
  'image/webp': { ext: 'webp', maxBytes: 5 * 1024 * 1024 },
  'application/pdf': { ext: 'pdf', maxBytes: 10 * 1024 * 1024 },
};

export const SAV_DOCUMENT_UPLOAD_TYPES: typeof MOBILE_UPLOAD_TYPES = {
  ...MOBILE_UPLOAD_TYPES,
  'video/mp4': { ext: 'mp4', maxBytes: 50 * 1024 * 1024 },
  'video/quicktime': { ext: 'mov', maxBytes: 50 * 1024 * 1024 },
  'video/webm': { ext: 'webm', maxBytes: 50 * 1024 * 1024 },
  'application/msword': { ext: 'doc', maxBytes: 10 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'docx', maxBytes: 10 * 1024 * 1024 },
  'text/plain': { ext: 'txt', maxBytes: 10 * 1024 * 1024 },
};

export function mobileFileMime(mime: string, name: string): string {
  if (mime) return mime;
  const ext = name.split('.').pop()?.toLowerCase();
  return Object.entries(SAV_DOCUMENT_UPLOAD_TYPES).find(([, rule]) => rule.ext === ext)?.[0] || '';
}

export function checkMobileUpload(mime: string, size: number, documents = false): { ok: true } | { ok: false; error: string } {
  const rule = (documents ? SAV_DOCUMENT_UPLOAD_TYPES : MOBILE_UPLOAD_TYPES)[mime];
  if (!rule) return { ok: false, error: documents ? 'Format non accepté (JPG, PNG, WebP, MP4, MOV, WebM, PDF, DOC, DOCX ou TXT)' : 'Format non accepté (photo JPG, PNG, WebP ou PDF)' };
  if (size > rule.maxBytes) return { ok: false, error: mime.startsWith('video/') ? 'Vidéo trop lourde (50 Mo max)' : mime.startsWith('image/') ? 'Photo trop lourde (5 Mo max)' : 'Document trop lourd (10 Mo max)' };
  return { ok: true };
}

/** Ajoute les nouveaux chemins reçus sans doublon. */
export function mergeAttachments(current: string[], incoming: unknown): string[] {
  const list = Array.isArray(incoming) ? incoming.filter((p): p is string => typeof p === 'string') : [];
  return [...new Set([...current, ...list])];
}
