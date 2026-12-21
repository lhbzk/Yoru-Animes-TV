import { create } from "zustand";
import { persist } from "zustand/middleware";

export const WATCH_STATUSES = [
  { id: "quero", label: "Quero ver" },
  { id: "vendo", label: "Assistindo" },
  { id: "visto", label: "Concluído" },
  { id: "pausado", label: "Pausado" },
  { id: "dropado", label: "Dropado" },
] as const;

export type WatchStatus = (typeof WATCH_STATUSES)[number]["id"];

export type LibraryEntry = {
  id: number;
  title: string;
  cover: string | null;
  score: number | null;
  episodes: number | null;
  format: string;
  status: WatchStatus;
  progress: number;
  updatedAt: number;
};

type LibrarySeed = {
  id: number;
  title: string;
  cover: string | null;
  score: number | null;
  episodes: number | null;
  format: string;
};

type LibraryState = {
  entries: Record<string, LibraryEntry>;
  save: (seed: LibrarySeed, status?: WatchStatus) => void;
  setStatus: (id: number, status: WatchStatus) => void;
  setProgress: (id: number, progress: number) => void;
  remove: (id: number) => void;
};

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      entries: {},
      save: (seed, status = "quero") => {
        const key = String(seed.id);
        const prev = get().entries[key];
        const episodes = seed.episodes;
        let progress = prev?.progress ?? 0;
        if (status === "visto" && episodes) progress = episodes;
        if (status === "quero") progress = prev?.status === "quero" ? progress : prev ? progress : 0;
        set({
          entries: {
            ...get().entries,
            [key]: {
              ...seed,
              status,
              progress,
              updatedAt: Date.now(),
            },
          },
        });
      },
      setStatus: (id, status) => {
        const key = String(id);
        const prev = get().entries[key];
        if (!prev) return;
        const progress = status === "visto" && prev.episodes ? prev.episodes : prev.progress;
        set({
          entries: {
            ...get().entries,
            [key]: { ...prev, status, progress, updatedAt: Date.now() },
          },
        });
      },
      setProgress: (id, progress) => {
        const key = String(id);
        const prev = get().entries[key];
        if (!prev) return;
        const max = prev.episodes ?? 2000;
        const next = Math.max(0, Math.min(max, Math.trunc(progress)));
        let status = prev.status;
        if (prev.episodes && next >= prev.episodes) status = "visto";
        else if (status === "quero" && next > 0) status = "vendo";
        else if (status === "visto" && prev.episodes && next < prev.episodes) status = "vendo";
        set({
          entries: {
            ...get().entries,
            [key]: { ...prev, progress: next, status, updatedAt: Date.now() },
          },
        });
      },
      remove: (id) => {
        const entries = { ...get().entries };
        delete entries[String(id)];
        set({ entries });
      },
    }),
    { name: "yoru-library", skipHydration: true },
  ),
);

export function watchLabel(status: WatchStatus) {
  return WATCH_STATUSES.find((item) => item.id === status)?.label ?? status;
}
