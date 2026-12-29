import Dexie, { type EntityTable } from 'dexie';
import type { CvData, CvDraftRecord, CvSnapshotRecord } from '@/features/cv-builder/types/cv';
import { createDefaultCvData } from '@/features/cv-builder/utils/defaultData';
import { normalizeCvData } from '@/lib/validation/cvSchema';

export const LEGACY_STORAGE_KEYS = {
  activeData: 'executive_cv_studio_data_v2',
  manualSnapshot: 'executive_cv_studio_manual_snapshot_v2',
  migratedFlag: 'protools_v2_cv_migrated'
} as const;

class ProToolsStudioDB extends Dexie {
  drafts!: EntityTable<CvDraftRecord, 'id'>;
  snapshots!: EntityTable<CvSnapshotRecord, 'id'>;

  constructor() {
    super('ProToolsStudioDB');
    this.version(1).stores({
      drafts: 'id, title, updatedAt, createdAt',
      snapshots: 'id, draftId, savedAt'
    });
  }
}

let dbInstance: ProToolsStudioDB | null = null;

function getDb(): ProToolsStudioDB | null {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') return null;
  if (!dbInstance) {
    dbInstance = new ProToolsStudioDB();
  }
  return dbInstance;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Safe backward-compatible migration from V1 localStorage into IndexedDB.
 * Validates existing user data with Zod before inserting; NEVER deletes legacy data
 * until the migrated record is verified in IndexedDB (and leaves legacy key readable as safety net).
 */
export async function migrateLegacyLocalStorage(): Promise<CvDraftRecord | null> {
  if (typeof window === 'undefined') return null;
  const db = getDb();
  if (!db) return null;

  try {
    const existingCount = await db.drafts.count();
    if (existingCount > 0) return null;

    const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEYS.activeData);
    if (!rawLegacy) return null;

    const parsedJson: unknown = JSON.parse(rawLegacy);
    const validated = normalizeCvData(parsedJson);
    if (!validated) return null;

    const now = Date.now();
    const record: CvDraftRecord = {
      id: 'draft-migrated-v1',
      title: validated.personal.fullName?.trim() || 'Migrated CV',
      createdAt: now,
      updatedAt: now,
      data: validated
    };

    await db.drafts.put(record);
    const verified = await db.drafts.get(record.id);
    if (!verified) return null;

    // Also migrate legacy manual snapshot if present and valid
    const rawSnap = window.localStorage.getItem(LEGACY_STORAGE_KEYS.manualSnapshot);
    if (rawSnap) {
      try {
        const snapValid = normalizeCvData(JSON.parse(rawSnap));
        if (snapValid) {
          await db.snapshots.put({
            id: 'snap-migrated-v1',
            draftId: record.id,
            savedAt: now,
            data: snapValid
          });
        }
      } catch {
        // Ignore malformed legacy snapshot
      }
    }

    window.localStorage.setItem(LEGACY_STORAGE_KEYS.migratedFlag, 'true');
    return verified;
  } catch {
    return null;
  }
}

export async function loadOrInitDrafts(): Promise<{
  drafts: CvDraftRecord[];
  activeDraft: CvDraftRecord;
  storageMode: 'indexeddb' | 'memory';
}> {
  const db = getDb();
  if (!db) {
    const now = Date.now();
    const fallback: CvDraftRecord = {
      id: 'draft-default',
      title: 'Alex Morgan',
      createdAt: now,
      updatedAt: now,
      data: createDefaultCvData()
    };
    return { drafts: [fallback], activeDraft: fallback, storageMode: 'memory' };
  }

  try {
    await migrateLegacyLocalStorage();
    let drafts = await db.drafts.orderBy('updatedAt').reverse().toArray();
    if (drafts.length === 0) {
      const now = Date.now();
      const initial: CvDraftRecord = {
        id: 'draft-primary',
        title: 'Sample Executive CV',
        createdAt: now,
        updatedAt: now,
        data: createDefaultCvData()
      };
      await db.drafts.put(initial);
      drafts = [initial];
    }
    const activeDraft = drafts[0]!;
    return { drafts, activeDraft, storageMode: 'indexeddb' };
  } catch {
    const now = Date.now();
    const fallback: CvDraftRecord = {
      id: 'draft-fallback',
      title: 'Sample Executive CV',
      createdAt: now,
      updatedAt: now,
      data: createDefaultCvData()
    };
    return { drafts: [fallback], activeDraft: fallback, storageMode: 'memory' };
  }
}

export async function persistDraft(record: CvDraftRecord): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    await db.drafts.put(record);
    // Keep legacy key mirrored so users never lose compatibility
    try {
      window.localStorage.setItem(LEGACY_STORAGE_KEYS.activeData, JSON.stringify(record.data));
    } catch {
      // Ignore quota overflow on legacy mirror; IndexedDB holds full data safely
    }
  } catch {
    // Handled gracefully in caller
  }
}

export async function createNewDraft(title: string, seedData?: CvData): Promise<CvDraftRecord> {
  const now = Date.now();
  const data = seedData ? structuredClone(seedData) : createDefaultCvData();
  const record: CvDraftRecord = {
    id: makeId('draft'),
    title: title.trim() || 'Untitled CV',
    createdAt: now,
    updatedAt: now,
    data
  };
  await persistDraft(record);
  return record;
}

export async function deleteDraftById(id: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.drafts.delete(id);
  await db.snapshots.where('draftId').equals(id).delete();
}

export async function saveSnapshotForDraft(draftId: string, data: CvData): Promise<CvSnapshotRecord> {
  const snap: CvSnapshotRecord = {
    id: makeId('snap'),
    draftId,
    savedAt: Date.now(),
    data: structuredClone(data)
  };
  const db = getDb();
  if (db) {
    await db.snapshots.put(snap);
  }
  return snap;
}

export async function getLatestSnapshot(draftId: string): Promise<CvSnapshotRecord | undefined> {
  const db = getDb();
  if (!db) return undefined;
  const list = await db.snapshots.where('draftId').equals(draftId).sortBy('savedAt');
  return list[list.length - 1];
}

export async function clearAllLocalCvData(): Promise<void> {
  const db = getDb();
  if (db) {
    await db.drafts.clear();
    await db.snapshots.clear();
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS.activeData);
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS.manualSnapshot);
    } catch {
      // Ignore
    }
  }
}
