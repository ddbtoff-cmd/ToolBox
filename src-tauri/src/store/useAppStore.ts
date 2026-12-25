import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { AppItem, AppCategory } from "../types";

interface AppState {
  apps: AppItem[];
  activeCategory: AppCategory | "all";
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  setActiveCategory: (cat: AppCategory | "all") => void;
  setSearchQuery: (q: string) => void;
  loadManifest: () => Promise<void>;
  addApp: (app: Omit<AppItem, "id">) => Promise<void>;
  removeApp: (id: string) => Promise<void>;
  launchApp: (relativePath: string) => Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  apps: [],
  activeCategory: "all",
  searchQuery: "",
  isLoading: true,
  error: null,

  setActiveCategory: (cat) => set({ activeCategory: cat }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  loadManifest: async () => {
    try {
      const raw = await invoke<string>("load_manifest");
      const apps: AppItem[] = JSON.parse(raw);
      set({ apps, isLoading: false, error: null });
    } catch (e) {
      set({ isLoading: false, error: String(e) });
    }
  },

  addApp: async (app) => {
    const newApp: AppItem = { ...app, id: crypto.randomUUID() };
    const updated = [...get().apps, newApp];
    set({ apps: updated });
    await invoke("save_manifest", { data: JSON.stringify(updated, null, 2) });
  },

  removeApp: async (id) => {
    const app = get().apps.find((a) => a.id === id);
    if (app?.isCritical) return;
    const updated = get().apps.filter((a) => a.id !== id);
    set({ apps: updated });
    await invoke("save_manifest", { data: JSON.stringify(updated, null, 2) });
  },

  launchApp: async (relativePath) => {
    try {
      await invoke("launch_executable", { relativePath });
    } catch (e) {
      set({ error: `Не удалось запустить: ${e}` });
    }
  },
}));