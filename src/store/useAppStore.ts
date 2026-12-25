import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { AppItem, CategoryItem, CategoryPack, ManifestData, TileSize, FilterBy, ALL_PACK_ID } from "../types";
import { DEFAULT_CATEGORIES } from "../data/categories";

interface AppState {
  apps: AppItem[];
  categories: CategoryItem[];
  packs: CategoryPack[];
  activePackId: string;
  activeCategory: string | "all";
  searchQuery: string;
  tileSize: TileSize;
  filterBy: FilterBy;
  theme: string;
  language: "ru" | "en";
  hotkeys: Record<string, string>;
  isLoading: boolean;
  isCopying: boolean;
  error: string | null;
  setActiveCategory: (cat: string | "all") => void;
  setSearchQuery: (q: string) => void;
  setTileSize: (size: TileSize) => void;
  setFilterBy: (f: FilterBy) => void;
  setTheme: (theme: string) => void;
  setLanguage: (language: "ru" | "en") => void;
  setHotkey: (action: string, combo: string) => void;
  updateCategory: (id: string, updates: Partial<CategoryItem>) => Promise<void>;
  removePackDeep: (id: string) => Promise<void>;
  exportStructure: () => string;
  importStructure: (json: string) => Promise<boolean>;
  getDescendantPackIds: (id: string) => string[];
  loadManifest: () => Promise<void>;
  saveState: () => Promise<void>;
  visibleCategories: () => CategoryItem[];
  setActivePack: (id: string) => void;
  addPack: (pack: Omit<CategoryPack, "id" | "createdAt">) => Promise<void>;
  updatePack: (id: string, updates: Partial<CategoryPack>) => Promise<void>;
  removePack: (id: string) => Promise<void>;
  addApp: (app: Omit<AppItem, "id">, sourcePath?: string) => Promise<void>;
  updateApp: (id: string, app: Partial<AppItem>, sourcePath?: string) => Promise<void>;
  removeApp: (id: string, deleteDirectory?: boolean) => Promise<void>;
  toggleFavorite: (id: string) => void;
  addCategory: (cat: Omit<CategoryItem, "id">) => Promise<void>;
  removeCategory: (id: string, deleteApps?: boolean) => Promise<void>;
  launchApp: (app: AppItem) => Promise<void>;
  completeSetup: (categories: CategoryItem[]) => Promise<void>;
  checkIntegrity: () => Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  apps: [],
  categories: [],
  packs: [],
  activePackId: ALL_PACK_ID,
  activeCategory: "all",
  searchQuery: "",
  tileSize: "md",
  filterBy: "all",
  theme: "dark",
  language: "ru",
  hotkeys: { search: "Ctrl+K", close: "Escape" },
  isLoading: true,
  isCopying: false,
  error: null,

  setActiveCategory: (cat) => set({ activeCategory: cat }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setTileSize: (size) => { set({ tileSize: size }); get().saveState(); },
  setFilterBy: (f) => { set({ filterBy: f }); get().saveState(); },
  setTheme: (theme) => { set({ theme }); get().saveState(); },
  setLanguage: (language) => { set({ language }); get().saveState(); },
  setHotkey: (action, combo) => { set({ hotkeys: { ...get().hotkeys, [action]: combo } }); get().saveState(); },

  updateCategory: async (id, updates) => {
    set({ categories: get().categories.map((c) => (c.id === id ? { ...c, ...updates } : c)) });
    await get().saveState();
  },

  getDescendantPackIds: (id) => {
    const out: string[] = [];
    const queue = [id];
    while (queue.length) {
      const cur = queue.shift()!;
      for (const p of get().packs) {
        if ((p.parentId ?? null) === cur) { out.push(p.id); queue.push(p.id); }
      }
    }
    return out;
  },

  removePackDeep: async (id) => {
    const pack = get().packs.find((p) => p.id === id);
    if (!pack || pack.isSystem) return;
    const packIds = new Set([id, ...get().getDescendantPackIds(id)]);
    const catIds = new Set<string>();
    for (const pid of packIds) {
      get().packs.find((p) => p.id === pid)?.categoryIds.forEach((cid) => catIds.add(cid));
    }
    const appsToDelete = get().apps.filter((a) => catIds.has(a.category));
    for (const app of appsToDelete) {
      if (app.relativePath) {
        try { await invoke("delete_app_directory", { relativePath: app.relativePath }); }
        catch (e) { console.error("Ошибка удаления папки:", e); }
      }
    }
    set({
      apps: get().apps.filter((a) => !catIds.has(a.category)),
      categories: get().categories.filter((c) => !catIds.has(c.id)),
      packs: get().packs.filter((p) => !packIds.has(p.id)).map((p) => ({ ...p, categoryIds: p.categoryIds.filter((cid) => !catIds.has(cid)) })),
      activePackId: packIds.has(get().activePackId) ? ALL_PACK_ID : get().activePackId,
      activeCategory: "all",
    });
    await get().saveState();
  },

  // Экспорт структуры: только категории и паки, без приложений и картинок
  exportStructure: () => {
    const { categories, packs } = get();
    return JSON.stringify({
      kind: "toolbox-structure",
      version: 1,
      categories: categories.map((c) => ({ id: c.id, title: c.title, icon: c.icon, color: c.color })),
      packs: packs.map((p) => ({ id: p.id, title: p.title, categoryIds: [...p.categoryIds], isSystem: p.isSystem ?? false })),
    }, null, 2);
  },

  // Импорт структуры: заменяет категории и паки, приложения не трогает
  importStructure: async (json) => {
    try {
      const parsed = JSON.parse(json);
      if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.packs)) return false;
      const categories: CategoryItem[] = parsed.categories.map((c: any) => ({
        id: String(c.id), title: String(c.title ?? ""), icon: String(c.icon ?? "Folder"), color: String(c.color ?? "blue"),
      }));
      const packs: CategoryPack[] = parsed.packs.map((p: any) => ({
        id: String(p.id), title: String(p.title ?? ""),
        categoryIds: Array.isArray(p.categoryIds) ? p.categoryIds.map(String) : [],
        isSystem: !!p.isSystem, createdAt: Date.now(),
      }));
      if (categories.length === 0) return false;
      set({ categories, packs, activePackId: packs.length ? packs[0].id : ALL_PACK_ID, activeCategory: "all" });
      await get().saveState();
      return true;
    } catch {
      return false;
    }
  },

  saveState: async () => {
    const { apps, categories, packs, activePackId, tileSize, filterBy, theme, language, hotkeys } = get();
    const data: ManifestData = { apps, categories, packs, activePackId, tileSize, filterBy, theme, language, hotkeys };
    await invoke("save_manifest", { data: JSON.stringify(data, null, 2) });
  },

  loadManifest: async () => {
    try {
      const raw = await invoke<string>("load_manifest");
      const parsed: ManifestData = JSON.parse(raw);
      let categories = parsed.categories || [];
      let packs = parsed.packs || [];
      let activePackId = parsed.activePackId || ALL_PACK_ID;
      if (packs.length === 0 && categories.length > 0) {
        packs = [{
          id: "pack_migrated",
          title: "Мои категории",
          parentId: null,
          categoryIds: categories.map((c) => c.id),
          createdAt: Date.now(),
        }];
        activePackId = packs[0].id;
      }
      packs = packs.map((p) => ({ ...p, parentId: p.parentId ?? null }));
      set({
        apps: parsed.apps || [],
        categories,
        packs,
        activePackId,
        tileSize: parsed.tileSize === "lg" || parsed.tileSize === "xl" ? parsed.tileSize : "md",
        filterBy: parsed.filterBy || "all",
        theme: !parsed.theme || parsed.theme === "classic" ? "dark" : parsed.theme,
        language: parsed.language || "ru",
        hotkeys: parsed.hotkeys || { search: "Ctrl+K", close: "Escape" },
        isLoading: false,
        error: null,
      });
      setTimeout(() => get().checkIntegrity(), 300);
    } catch (e) {
      set({ isLoading: false, error: String(e) });
    }
  },

  visibleCategories: () => {
    const { categories, packs, activePackId } = get();
    if (activePackId === ALL_PACK_ID) return categories;
    const packIds = new Set([activePackId, ...get().getDescendantPackIds(activePackId)]);
    const catIds = new Set<string>();
    for (const p of packs) if (packIds.has(p.id)) p.categoryIds.forEach((cid) => catIds.add(cid));
    return categories.filter((c) => catIds.has(c.id));
  },

  setActivePack: (id) => {
    set({ activePackId: id, activeCategory: "all" });
    get().saveState();
  },

  addPack: async (pack) => {
    const newPack: CategoryPack = { ...pack, parentId: pack.parentId ?? null, id: "pack_" + Date.now(), createdAt: Date.now() };
    set({ packs: [...get().packs, newPack] });
    await get().saveState();
  },

  updatePack: async (id, updates) => {
    if (updates.parentId !== undefined && updates.parentId !== null) {
      const forbidden = new Set([id, ...get().getDescendantPackIds(id)]);
      if (forbidden.has(updates.parentId)) {
        set({ error: "Нельзя переместить пак в его собственный подпак" });
        setTimeout(() => set({ error: null }), 3000);
        return;
      }
    }
    set({ packs: get().packs.map((p) => (p.id === id ? { ...p, ...updates } : p)) });
    await get().saveState();
  },

  removePack: async (id) => {
    const pack = get().packs.find((p) => p.id === id);
    if (!pack || pack.isSystem) return;
    const packs = get().packs.filter((p) => p.id !== id);
    const activePackId = get().activePackId === id ? ALL_PACK_ID : get().activePackId;
    set({ packs, activePackId });
    await get().saveState();
  },

  checkIntegrity: async () => {
    const apps = get().apps;
    const validApps: AppItem[] = [];
    const removedNames: string[] = [];
    for (const app of apps) {
      if (!app.relativePath) { removedNames.push(app.name); continue; }
      const exists = await invoke<boolean>("check_file_exists", { relativePath: app.relativePath });
      if (exists) {
        const isFolder = app.relativePath.endsWith("/");
        const size = isFolder ? 0 : await invoke<number>("get_file_size", { relativePath: app.relativePath });
        validApps.push({ ...app, fileSize: size || app.fileSize || 0, isBroken: false });
      } else {
        removedNames.push(app.name);
      }
    }
    if (removedNames.length > 0) {
      set({ error: `Удалены несуществующие записи: ${removedNames.join(", ")}` });
      setTimeout(() => set({ error: null }), 5000);
    }
    set({ apps: validApps });
    await get().saveState();
  },

  completeSetup: async (categories) => {
    const pack: CategoryPack = {
      id: "pack_default",
      title: "Стандартный",
      parentId: null,
      categoryIds: categories.map((c) => c.id),
      isSystem: true,
      createdAt: Date.now(),
    };
    set({ categories, packs: [pack], activePackId: pack.id });
    await get().saveState();
  },

  addApp: async (app, sourcePath) => {
    if (sourcePath) {
      set({ isCopying: true });
      const appId = crypto.randomUUID();
      try {
        const finalPath = await invoke<string>("copy_exe_to_apps", { sourcePath, appId, appName: app.name || "unknown" });
        const newApp: AppItem = { ...app, id: appId, relativePath: finalPath, addedAt: Date.now(), fileSize: 0, isBroken: false };
        set({ apps: [...get().apps, newApp], isCopying: false });
        await get().saveState();
        const isFolder = finalPath.endsWith("/");
        if (!isFolder) {
          const size = await invoke<number>("get_file_size", { relativePath: finalPath });
          set({ apps: get().apps.map((a) => (a.id === appId ? { ...a, fileSize: size } : a)) });
          await get().saveState();
        }
      } catch (e) {
        set({ error: "Ошибка копирования: " + e, isCopying: false });
      }
    } else {
      const newApp: AppItem = { ...app, id: crypto.randomUUID(), addedAt: Date.now() };
      set({ apps: [...get().apps, newApp] });
      await get().saveState();
    }
  },

  updateApp: async (id, updates, sourcePath) => {
    const existing = get().apps.find((a) => a.id === id);
    if (!existing) return;
    let finalPath = existing.relativePath;
    if (sourcePath) {
      set({ isCopying: true });
      try {
        finalPath = await invoke<string>("copy_exe_to_apps", { sourcePath, appId: id, appName: updates.name || existing.name });
        set({ isCopying: false });
      } catch (e) {
        set({ error: "Ошибка копирования: " + e, isCopying: false });
        return;
      }
    }
    set({ apps: get().apps.map((a) => (a.id === id ? { ...a, ...updates, relativePath: finalPath } : a)) });
    await get().saveState();
  },

  removeApp: async (id, deleteDirectory = false) => {
    const app = get().apps.find((a) => a.id === id);
    if (app?.isCritical) return;
    set({ apps: get().apps.filter((a) => a.id !== id) });
    await get().saveState();
    if (deleteDirectory && app?.relativePath) {
      try { await invoke("delete_app_directory", { relativePath: app.relativePath }); }
      catch (e) { set({ error: "Ошибка удаления: " + e }); }
    }
  },

  toggleFavorite: (id) => {
    set({ apps: get().apps.map((a) => (a.id === id ? { ...a, isFavorite: !a.isFavorite } : a)) });
    get().saveState();
  },

  addCategory: async (cat) => {
    const newCat: CategoryItem = { ...cat, id: "custom_" + Date.now() };
    let packs = get().packs;
    const activePackId = get().activePackId;
    if (activePackId !== ALL_PACK_ID) {
      packs = packs.map((p) => (p.id === activePackId ? { ...p, categoryIds: [...p.categoryIds, newCat.id] } : p));
    }
    set({ categories: [...get().categories, newCat], packs });
    await get().saveState();
  },

  removeCategory: async (id, deleteApps = false) => {
    const appsInCategory = get().apps.filter((a) => a.category === id);
    if (deleteApps) {
      for (const app of appsInCategory) {
        if (app.relativePath) {
          try { await invoke("delete_app_directory", { relativePath: app.relativePath }); }
          catch (e) { console.error("Ошибка удаления папки:", e); }
        }
      }
    }
    const categories = get().categories.filter((c) => c.id !== id);
    const packs = get().packs.map((p) => ({ ...p, categoryIds: p.categoryIds.filter((cid) => cid !== id) }));
    const apps = deleteApps
      ? get().apps.filter((a) => a.category !== id)
      : get().apps.map((a) => (a.category === id ? { ...a, category: get().categories[0]?.id || "utilities" } : a));
    set({ categories, packs, apps });
    if (get().activeCategory === id) set({ activeCategory: "all" });
    await get().saveState();
  },

  launchApp: async (app) => {
    try {
      const isFolder = app.relativePath.endsWith("/");
      if (isFolder) {
        await invoke("open_folder", { relativePath: app.relativePath });
      } else if (app.runAsAdmin) {
        await invoke("launch_executable_as_admin", { relativePath: app.relativePath });
      } else {
        await invoke("launch_executable", { relativePath: app.relativePath });
      }
    } catch (e) { set({ error: "Не удалось запустить: " + e }); }
  },
}));

export { DEFAULT_CATEGORIES };
