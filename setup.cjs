const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SRC = path.join(ROOT, "src");

// Удаляем шаблонные файлы
const toRemove = [
  path.join(SRC, "App.css"),
  path.join(SRC, "assets"),
];
for (const p of toRemove) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
}

// Создаём папки
const dirs = [
  path.join(SRC, "components"),
  path.join(SRC, "store"),
  path.join(SRC, "types"),
  path.join(SRC, "data"),
];
for (const d of dirs) fs.mkdirSync(d, { recursive: true });

const files = {
  "src/main.tsx": `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,

  "src/index.css": `@import "tailwindcss";

:root {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
}

body { margin: 0; background: #0a0a0f; color: #e2e8f0; overflow: hidden; }

::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #475569; }
`,

  "src/types/index.ts": `export type AppCategory =
  | "browsers" | "communication" | "media" | "multimedia" | "gaming"
  | "remote" | "network" | "drivers" | "virtualization" | "utilities"
  | "bootables" | "hardware" | "stress";

export interface AppItem {
  id: string;
  name: string;
  relativePath: string;
  category: AppCategory;
  subGroup?: string;
  isCritical?: boolean;
}

export interface CategoryMeta {
  id: AppCategory;
  title: string;
  icon: string;
  color: string;
}
`,

  "src/data/categories.ts": `import { CategoryMeta } from "../types";

export const CATEGORIES: CategoryMeta[] = [
  { id: "browsers", title: "Веб-браузеры", icon: "Globe", color: "blue" },
  { id: "communication", title: "Связь", icon: "MessageSquare", color: "indigo" },
  { id: "media", title: "Медиаплееры", icon: "Play", color: "pink" },
  { id: "multimedia", title: "Медиа и Захват", icon: "Video", color: "purple" },
  { id: "gaming", title: "Игры и Отладка", icon: "Gamepad2", color: "red" },
  { id: "remote", title: "Удаленный доступ", icon: "Monitor", color: "cyan" },
  { id: "network", title: "Сеть (Инженер)", icon: "Network", color: "orange" },
  { id: "drivers", title: "Драйверы", icon: "Cpu", color: "green" },
  { id: "virtualization", title: "Виртуализация", icon: "Boxes", color: "teal" },
  { id: "utilities", title: "Системные утилиты", icon: "Wrench", color: "yellow" },
  { id: "bootables", title: "Загрузочные ISO", icon: "Disc", color: "slate" },
  { id: "hardware", title: "Мониторинг железа", icon: "Activity", color: "emerald" },
  { id: "stress", title: "Стресс-тесты", icon: "Flame", color: "rose" },
];
`,

  "src/store/useAppStore.ts": `import { create } from "zustand";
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
      set({ error: \`Не удалось запустить: \${e}\` });
    }
  },
}));
`,

  "src/App.tsx": `import { useEffect, useState } from "react";
import { useAppStore } from "./store/useAppStore";
import { Sidebar } from "./components/Sidebar";
import { AppGrid } from "./components/AppGrid";
import { AddAppModal } from "./components/AddAppModal";
import { Search, Plus, X } from "lucide-react";

export default function App() {
  const { apps, activeCategory, searchQuery, setSearchQuery, loadManifest, isLoading, error } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { loadManifest(); }, [loadManifest]);

  const filteredApps = apps.filter((app) => {
    const matchCat = activeCategory === "all" || app.category === activeCategory;
    const matchSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col p-6 overflow-hidden">
        {error && (
          <div className="mb-4 flex items-center justify-between px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
            <span>{error}</span>
            <button onClick={() => useAppStore.setState({ error: null })} aria-label="Скрыть ошибку">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <header className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Поиск утилиты..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-xl backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              aria-label="Поиск приложений"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition-colors shadow-lg shadow-blue-600/20 active:scale-95"
            aria-label="Добавить новое приложение"
          >
            <Plus className="w-5 h-5" />
            Добавить
          </button>
        </header>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : (
          <AppGrid apps={filteredApps} />
        )}
      </main>

      {isModalOpen && <AddAppModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}
`,

  "src/components/Sidebar.tsx": `import { useAppStore } from "../store/useAppStore";
import { CATEGORIES } from "../data/categories";
import {
  LayoutGrid, Globe, MessageSquare, Play, Video, Gamepad2, Monitor,
  Network, Cpu, Boxes, Wrench, Disc, Activity, Flame, LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Globe, MessageSquare, Play, Video, Gamepad2, Monitor,
  Network, Cpu, Boxes, Wrench, Disc, Activity, Flame,
};

export const Sidebar = () => {
  const { activeCategory, setActiveCategory, apps } = useAppStore();
  const count = (id: string) => apps.filter((a) => a.category === id).length;

  return (
    <aside className="w-64 bg-slate-950/80 backdrop-blur-xl border-r border-slate-800 flex flex-col">
      <div className="p-5 border-b border-slate-800">
        <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          Portable Launcher
        </h1>
        <p className="text-xs text-slate-500 mt-1">v1.0.0 - USB Edition</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <button
          onClick={() => setActiveCategory("all")}
          className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all \${
            activeCategory === "all"
              ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
              : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
          }\`}
        >
          <LayoutGrid className="w-4 h-4" />
          Все приложения
          <span className="ml-auto text-xs text-slate-500">{apps.length}</span>
        </button>

        {CATEGORIES.map((cat) => {
          const Icon = ICON_MAP[cat.icon];
          const isActive = activeCategory === cat.id;
          const n = count(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all \${
                isActive
                  ? "bg-slate-800/80 text-white border border-slate-700"
                  : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
              }\`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="truncate">{cat.title}</span>
              {n > 0 && <span className="ml-auto text-xs text-slate-500">{n}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-600">(c) 2026 - Portable Edition</div>
    </aside>
  );
};
`,

  "src/components/AppGrid.tsx": `import { AppItem } from "../types";
import { AppCard } from "./AppCard";
import { Package } from "lucide-react";

interface Props { apps: AppItem[]; }

export const AppGrid: React.FC<Props> = ({ apps }) => {
  if (apps.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
        <Package className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium">Нет приложений</p>
        <p className="text-sm mt-1">Нажмите "Добавить", чтобы добавить первое</p>
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-y-auto pr-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {apps.map((app) => <AppCard key={app.id} app={app} />)}
      </div>
    </div>
  );
};
`,

  "src/components/AppCard.tsx": `import { AppItem } from "../types";
import { useAppStore } from "../store/useAppStore";
import { Trash2, AlertTriangle } from "lucide-react";
import { CATEGORIES } from "../data/categories";

const COLOR_MAP: Record<string, string> = {
  blue:    "bg-blue-500/10 text-blue-400 border-blue-500/20",
  indigo:  "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  pink:    "bg-pink-500/10 text-pink-400 border-pink-500/20",
  purple:  "bg-purple-500/10 text-purple-400 border-purple-500/20",
  red:     "bg-red-500/10 text-red-400 border-red-500/20",
  cyan:    "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  orange:  "bg-orange-500/10 text-orange-400 border-orange-500/20",
  green:   "bg-green-500/10 text-green-400 border-green-500/20",
  teal:    "bg-teal-500/10 text-teal-400 border-teal-500/20",
  yellow:  "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  slate:   "bg-slate-500/10 text-slate-400 border-slate-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rose:    "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

interface Props { app: AppItem; }

export const AppCard: React.FC<Props> = ({ app }) => {
  const { launchApp, removeApp } = useAppStore();
  const cat = CATEGORIES.find((c) => c.id === app.category);
  const colorClass = COLOR_MAP[cat?.color ?? "blue"] ?? COLOR_MAP.blue;

  return (
    <div
      className="group relative flex flex-col items-center p-4 bg-slate-900/40 border border-slate-800 rounded-2xl hover:bg-slate-800/60 hover:border-slate-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer backdrop-blur-sm"
      onClick={() => launchApp(app.relativePath)}
      role="button"
      tabIndex={0}
      aria-label={\`Запустить \${app.name}\`}
      onKeyDown={(e) => e.key === "Enter" && launchApp(app.relativePath)}
    >
      <div className={\`w-14 h-14 mb-3 flex items-center justify-center rounded-xl text-2xl font-bold shadow-lg border \${colorClass}\`}>
        {app.name.charAt(0).toUpperCase()}
      </div>

      <h3 className="text-sm font-semibold text-center truncate w-full">{app.name}</h3>
      {app.subGroup && (
        <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">{app.subGroup}</span>
      )}

      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!app.isCritical ? (
          <button
            onClick={(e) => { e.stopPropagation(); if (confirm(\`Удалить "\${app.name}"?\`)) removeApp(app.id); }}
            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
            aria-label={\`Удалить \${app.name}\`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        ) : (
          <AlertTriangle className="w-3.5 h-3.5 text-yellow-500/50" />
        )}
      </div>
    </div>
  );
};
`,

  "src/components/AddAppModal.tsx": `import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { CATEGORIES } from "../data/categories";
import { X, FolderOpen } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { AppCategory } from "../types";

interface Props { onClose: () => void; }

export const AddAppModal: React.FC<Props> = ({ onClose }) => {
  const { addApp } = useAppStore();
  const [name, setName] = useState("");
  const [relativePath, setRelativePath] = useState("");
  const [category, setCategory] = useState<AppCategory>("utilities");
  const [subGroup, setSubGroup] = useState("");
  const [isCritical, setIsCritical] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  const handlePickFile = async () => {
    setIsPicking(true);
    try {
      const path = await invoke<string | null>("pick_exe_file");
      if (path) {
        setRelativePath(path);
        if (!name) setName(path.split("/").pop()?.replace(/\\.(exe|bat|cmd)$/i, "") ?? "");
      }
    } catch (e) { console.error(e); }
    finally { setIsPicking(false); }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !relativePath.trim()) { alert("Заполните имя и путь"); return; }
    await addApp({ name: name.trim(), relativePath: relativePath.trim(), category, subGroup: subGroup.trim() || undefined, isCritical });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">Добавить приложение</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg" aria-label="Закрыть"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Название</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например: Winbox"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Путь к EXE</label>
            <div className="flex gap-2">
              <input type="text" value={relativePath} onChange={(e) => setRelativePath(e.target.value)} placeholder="./Apps/Winbox/winbox.exe"
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm font-mono" />
              <button onClick={handlePickFile} disabled={isPicking} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-50" title="Выбрать файл">
                <FolderOpen className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">Путь относительно корня флешки</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Категория</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as AppCategory)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50">
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Подгруппа (опционально)</label>
            <input type="text" value={subGroup} onChange={(e) => setSubGroup(e.target.value)} placeholder="Например: MikroTik"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
            Защита от удаления
          </label>
        </div>

        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">Отмена</button>
          <button onClick={handleSubmit} className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium shadow-lg shadow-blue-600/20">Добавить</button>
        </div>
      </div>
    </div>
  );
};
`,
};

// Запись файлов
for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
  console.log(`✅ ${relPath}`);
}

// Проверка index.html
const indexPath = path.join(ROOT, "index.html");
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, "utf8");
  if (!html.includes('src="/src/main.tsx"')) {
    html = html.replace(/src="\/src\/[^"]*\.tsx?"/, 'src="/src/main.tsx"');
    fs.writeFileSync(indexPath, html, "utf8");
    console.log("✅ index.html исправлен -> main.tsx");
  } else {
    console.log("✅ index.html уже ссылается на main.tsx");
  }
}

console.log("\n🎉 Все файлы созданы. Теперь запустите: npm run tauri dev");