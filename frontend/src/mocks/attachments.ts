import { MOCK_ATTACHMENTS_DB } from './config';
import { loadDb, saveDb } from './db';
import type { DocumentAttachment } from '@/features/documents/types/document';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(MOCK_ATTACHMENTS_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const mockAttachments = {
  async upload(documentId: string, file: File): Promise<DocumentAttachment> {
    const db = await openDb();
    const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const buffer = await file.arrayBuffer();
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put({ id, documentId, fileName: file.name, mimeType: file.type || 'application/octet-stream', sizeBytes: file.size, buffer, createdAt: new Date().toISOString() });
    await new Promise((resolve, reject) => { tx.oncomplete = () => resolve(undefined); tx.onerror = () => reject(tx.error); });
    try {
      const db = loadDb();
      const doc = db.documents.find(d => d.id === documentId);
      if (doc) {
        doc.attachmentCount = (doc.attachmentCount ?? 0) + 1;
        doc.updatedAt = new Date().toISOString();
        saveDb(db);
      }
    } catch { /* ignore */ }
    const attachment: DocumentAttachment = {
      id,
      documentId,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      storageKey: id,
      status: 'uploaded',
      uploadedById: 'mock',
      uploadedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return attachment;
  },
  async list(documentId: string): Promise<DocumentAttachment[]> {
    const db = await openDb();
    const tx = db.transaction('files', 'readonly');
    const store = tx.objectStore('files');
    const req = store.getAll();
    const rows = await new Promise<any[]>((resolve, reject) => { req.onsuccess = () => resolve(req.result ?? []); req.onerror = () => reject(req.error); });
    return rows.filter(r => r.documentId === documentId).map(r => ({
      id: r.id,
      documentId: r.documentId,
      fileName: r.fileName,
      mimeType: r.mimeType,
      sizeBytes: r.sizeBytes,
      storageKey: r.id,
      status: 'uploaded',
      uploadedById: 'mock',
      uploadedAt: r.createdAt,
      createdAt: r.createdAt,
      updatedAt: r.createdAt,
    }));
  },
  async getBlob(id: string): Promise<Blob> {
    const db = await openDb();
    const tx = db.transaction('files', 'readonly');
    const req = tx.objectStore('files').get(id);
    const row = await new Promise<any>((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
    if (!row) throw new Error('Attachment not found');
    return new Blob([row.buffer], { type: row.mimeType });
  },
  async exists(id: string): Promise<boolean> {
    try { await this.getBlob(id); return true; } catch { return false; }
  },
  async remove(id: string): Promise<void> {
    const db = await openDb();
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').delete(id);
    await new Promise((resolve, reject) => { tx.oncomplete = () => resolve(undefined); tx.onerror = () => reject(tx.error); });
  },
};