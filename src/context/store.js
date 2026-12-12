// Central application state (Zustand) – single source of truth shared by every module.
// MOCK mode (VITE_USE_MOCK=true): seeded demo data, everything persisted to localStorage, audio blobs in IndexedDB.
// API mode  (VITE_USE_MOCK=false): the store is a cache hydrated from the backend after login.
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { buildSeed, defaultSettings } from '../data/seed';
import { USE_MOCK } from '../services/api/httpClient';

const VERSION = 1;

export const emptyState = () => ({
  clients: [], cases: [], meetings: [], recordings: [], transcripts: {}, speakers: {}, analyses: {}, notes: {}, tasks: [], activities: [], notifications: [],
  settings: defaultSettings,
});

export const useStore = create(
  persist(
    (set) => ({
      ...(USE_MOCK ? buildSeed() : emptyState()),
      processing: {},
      set: (patch) => set(typeof patch === 'function' ? patch : () => patch),
      resetDemo: () => set(() => ({ ...(USE_MOCK ? buildSeed() : emptyState()), processing: {} })),
    }),
    {
      name: USE_MOCK ? 'lexnote-state' : 'lexnote-state-api',
      version: VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => { const { processing: _p, set: _s, resetDemo: _r, ...rest } = s; return rest; },
    }
  )
);

export const getState = () => useStore.getState();
export const setState = (patch) => useStore.setState(patch);
