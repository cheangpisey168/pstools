import { create } from 'zustand';
import type { CvData, CvDraftRecord, TemplateId } from '@/features/cv-builder/types/cv';
import { createDefaultCvData } from '@/features/cv-builder/utils/defaultData';
import {
  clearAllLocalCvData,
  createNewDraft,
  deleteDraftById,
  getLatestSnapshot,
  loadOrInitDrafts,
  persistDraft,
  saveSnapshotForDraft
} from '@/lib/database/cvDb';
import { normalizeCvData } from '@/lib/validation/cvSchema';

interface CvStoreState {
  hydrated: boolean;
  storageMode: 'indexeddb' | 'memory';
  saveState: 'saved' | 'saving' | 'error';
  drafts: CvDraftRecord[];
  activeDraftId: string;
  data: CvData;

  hydrate: () => Promise<void>;
  updateData: (updater: (prev: CvData) => CvData) => void;
  setTemplate: (templateId: TemplateId) => void;
  selectDraft: (draftId: string) => void;
  addDraft: (title?: string) => Promise<void>;
  duplicateActiveDraft: () => Promise<void>;
  removeDraft: (draftId: string) => Promise<void>;
  saveManualSnapshot: () => Promise<void>;
  restoreManualSnapshot: () => Promise<boolean>;
  importJsonData: (rawJson: string) => boolean;
  resetActiveToDefault: () => void;
  clearAllLocalData: () => Promise<void>;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleSave(get: () => CvStoreState, set: (partial: Partial<CvStoreState>) => void, delay = 280) {
  set({ saveState: 'saving' });
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const state = get();
    const existing = state.drafts.find((d) => d.id === state.activeDraftId);
    const now = Date.now();
    const title = state.data.personal.fullName?.trim() || existing?.title || 'Untitled CV';
    const updated: CvDraftRecord = {
      id: state.activeDraftId,
      title,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      data: state.data
    };
    try {
      await persistDraft(updated);
      set({
        ...(get().data === state.data ? { saveState: 'saved' as const } : {}),
        drafts: get().drafts.map((d) => (d.id === updated.id ? updated : d))
      });
    } catch {
      set({ saveState: 'error' });
    }
  }, delay);
}

export const useCvStore = create<CvStoreState>((set, get) => ({
  hydrated: false,
  storageMode: 'indexeddb',
  saveState: 'saved',
  drafts: [],
  activeDraftId: 'draft-primary',
  data: createDefaultCvData(),

  hydrate: async () => {
    if (get().hydrated) return;
    const { drafts, activeDraft, storageMode } = await loadOrInitDrafts();
    set({
      hydrated: true,
      storageMode,
      drafts,
      activeDraftId: activeDraft.id,
      data: activeDraft.data,
      saveState: 'saved'
    });
  },

  updateData: (updater) => {
    const previous = get().data;
    const next = updater(previous);
    set({ data: next });
    scheduleSave(get, set, previous.settings.customFont === next.settings.customFont ? 280 : 0);
  },

  setTemplate: (templateId) => {
    get().updateData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        template: templateId
      }
    }));
  },

  selectDraft: (draftId) => {
    const target = get().drafts.find((d) => d.id === draftId);
    if (!target) return;
    set({ activeDraftId: target.id, data: target.data, saveState: 'saved' });
  },

  addDraft: async (title) => {
    const created = await createNewDraft(title || 'New CV Draft');
    set((s) => ({
      drafts: [created, ...s.drafts],
      activeDraftId: created.id,
      data: created.data,
      saveState: 'saved'
    }));
  },

  duplicateActiveDraft: async () => {
    const state = get();
    const baseName = state.data.personal.fullName?.trim() || 'CV';
    const created = await createNewDraft(`${baseName} (Copy)`, state.data);
    set((s) => ({
      drafts: [created, ...s.drafts],
      activeDraftId: created.id,
      data: created.data,
      saveState: 'saved'
    }));
  },

  removeDraft: async (draftId) => {
    const state = get();
    if (state.drafts.length <= 1) return;
    await deleteDraftById(draftId);
    const remaining = state.drafts.filter((d) => d.id !== draftId);
    const nextActive =
      state.activeDraftId === draftId ? remaining[0]! : remaining.find((d) => d.id === state.activeDraftId) || remaining[0]!;
    set({
      drafts: remaining,
      activeDraftId: nextActive.id,
      data: nextActive.data,
      saveState: 'saved'
    });
  },

  saveManualSnapshot: async () => {
    const state = get();
    await saveSnapshotForDraft(state.activeDraftId, state.data);
    const now = Date.now();
    const existing = state.drafts.find((d) => d.id === state.activeDraftId);
    const record: CvDraftRecord = {
      id: state.activeDraftId,
      title: state.data.personal.fullName?.trim() || existing?.title || 'Untitled CV',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      data: state.data
    };
    await persistDraft(record);
    set({ saveState: 'saved' });
  },

  restoreManualSnapshot: async () => {
    const snap = await getLatestSnapshot(get().activeDraftId);
    if (!snap) return false;
    set({ data: snap.data });
    scheduleSave(get, set);
    return true;
  },

  importJsonData: (rawJson) => {
    try {
      const parsed: unknown = JSON.parse(rawJson);
      const valid = normalizeCvData(parsed);
      if (!valid) return false;
      set({ data: valid });
      scheduleSave(get, set);
      return true;
    } catch {
      return false;
    }
  },

  resetActiveToDefault: () => {
    set({ data: createDefaultCvData() });
    scheduleSave(get, set);
  },

  clearAllLocalData: async () => {
    await clearAllLocalCvData();
    const created = await createNewDraft('Sample Executive CV');
    set({
      drafts: [created],
      activeDraftId: created.id,
      data: created.data,
      saveState: 'saved'
    });
  }
}));
