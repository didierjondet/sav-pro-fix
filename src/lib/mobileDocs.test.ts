// @ts-ignore — tests exécutés avec Bun comme les autres tests du projet
import { describe, expect, test } from 'bun:test';
import { checkMobileUpload, mobileFileMime, mergeAttachments, SAV_DOCUMENT_UPLOAD_TYPES } from './mobileDocs';

describe('Documents SAV depuis le téléphone', () => {
  for (const [mime, rule] of Object.entries(SAV_DOCUMENT_UPLOAD_TYPES)) {
    test(`${mime} accepté jusqu’à sa limite`, () => {
      expect(checkMobileUpload(mime, rule.maxBytes, true).ok).toBe(true);
      expect(checkMobileUpload(mime, rule.maxBytes + 1, true).ok).toBe(false);
    });
  }
  test('les autres parcours restent limités aux photos et PDF', () => {
    expect(checkMobileUpload('video/mp4', 100).ok).toBe(false);
    expect(checkMobileUpload('application/msword', 100).ok).toBe(false);
  });
  test('un fichier exécutable est refusé', () => {
    expect(checkMobileUpload('application/x-msdownload', 100, true).ok).toBe(false);
  });
  test('retrouve le format MOV ou DOCX si le téléphone ne fournit pas de type', () => {
    expect(mobileFileMime('', 'test.MOV')).toBe('video/quicktime');
    expect(mobileFileMime('', 'rapport.docx')).toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  });
  test('les notifications successives et doublons ne répètent pas les fichiers', () => {
    expect(mergeAttachments(['a'], ['a', 'b', 'b', null])).toEqual(['a', 'b']);
    expect(mergeAttachments(['a', 'b'], ['a', 'b'])).toEqual(['a', 'b']);
  });
});
