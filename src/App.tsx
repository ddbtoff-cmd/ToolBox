import { useEffect, useRef, useState } from "react";
import { useAppStore } from "./store/useAppStore";
import { Sidebar } from "./components/Sidebar";
import { AppGrid } from "./components/AppGrid";
import { AddAppModal } from "./components/AddAppModal";
import { EditAppModal } from "./components/EditAppModal";
import { AddCategoryModal } from "./components/AddCategoryModal";
import { AppInfoModal } from "./components/AppInfoModal";
import { PackManager } from "./components/PackManager";
import { PackModal } from "./components/PackModal";
import { LogModal } from "./components/LogModal";
import { SettingsModal } from "./components/SettingsModal";
import { Splash } from "./components/Splash";
import { Select } from "./components/ui/Select";
import { Search, Plus, X, LayoutList, LayoutDashboard, Maximize2, Loader2, Settings } from "lucide-react";
import { AppItem, TileSize, FilterBy, CategoryPack } from "./types";
import { tr } from "./data/i18n";
import { comboOf } from "./data/hotkeys";

const SIZE_OPTIONS: { value: TileSize; icon: any; title: string }[] = [
  { value: "md", icon: LayoutList, title: "M" },
  { value: "lg", icon: LayoutDashboard, title: "L" },
  { value: "xl", icon: Maximize2, title: "XL" },
];

export default function App() {
  const { apps, packs, activeCategory, setActivePack, loadManifest, isLoading, error, tileSize, setTileSize, filterBy, setFilterBy, isCopying, searchQuery, setSearchQuery, theme, language, hotkeys } = useAppStore();
  const [view, setView] = useState<"packs" | "main">("packs");
  const [isAddAppOpen, setIsAddAppOpen] = useState(false);
  const [isEditAppOpen, setIsEditAppOpen] = useState(false);
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPackModalOpen, setIsPackModalOpen] = useState(false);
  const [editingPack, setEditingPack] = useState<CategoryPack | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedApp, setSelectedApp] = useState<AppItem | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const t = (k: string) => tr(language, k);

  useEffect(() => { loadManifest(); }, [loadManifest]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const combo = comboOf(e);
      if (!combo) return;
      if (combo === hotkeys.search) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (combo === hotkeys.close) {
        if (isInfoOpen) setIsInfoOpen(false);
        else if (isEditAppOpen) setIsEditAppOpen(false);
        else if (isAddAppOpen) setIsAddAppOpen(false);
        else if (isAddCatOpen) setIsAddCatOpen(false);
        else if (isPackModalOpen) setIsPackModalOpen(false);
        else if (isLogOpen) setIsLogOpen(false);
        else if (isSettingsOpen) setIsSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkeys, isInfoOpen, isEditAppOpen, isAddAppOpen, isAddCatOpen, isPackModalOpen, isLogOpen, isSettingsOpen]);

  useEffect(() => {
    const onScroll = (e: Event) => {
      const st = (e.target as HTMLElement)?.scrollTop ?? 0;
      document.documentElement.style.setProperty("--parallax", String(Math.min(4, st * 0.02)));
    };
    window.addEventListener("scroll", onScroll, true);
    const h = new Date().getHours();
    document.documentElement.style.setProperty("--nature-veil", h >= 18 || h < 6 ? "0.8" : "0.65");
    return () => window.removeEventListener("scroll", onScroll, true);
  }, []);

  // Курсорные переменные для живых фонов тем (--mx/--my, сглаженные --smx/--smy)
  useEffect(() => {
    let raf = 0;
    let tx = 0.5, ty = 0.5, sx = 0.5, sy = 0.5;
    const onMove = (e: MouseEvent) => {
      tx = e.clientX / window.innerWidth;
      ty = e.clientY / window.innerHeight;
    };
    const loop = () => {
      sx += (tx - sx) * 0.075;
      sy += (ty - sy) * 0.075;
      const st = document.documentElement.style;
      st.setProperty("--mx", tx.toFixed(4));
      st.setProperty("--my", ty.toFixed(4));
      st.setProperty("--smx", sx.toFixed(4));
      st.setProperty("--smy", sy.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const splash = !splashDone ? <Splash onDone={() => setSplashDone(true)} /> : null;

  const closePackModal = () => { setIsPackModalOpen(false); setEditingPack(null); setDefaultParentId(null); };

  const modals = (
    <>
      {isPackModalOpen && (
        <PackModal pack={editingPack} defaultParentId={defaultParentId} onClose={closePackModal} />
      )}
      {isAddCatOpen && <AddCategoryModal onClose={() => setIsAddCatOpen(false)} />}
      {isAddAppOpen && <AddAppModal onClose={() => setIsAddAppOpen(false)} />}
      {isEditAppOpen && selectedApp && <EditAppModal app={selectedApp} onClose={() => { setIsEditAppOpen(false); setSelectedApp(null); }} />}
      {isInfoOpen && selectedApp && <AppInfoModal app={selectedApp} onClose={() => { setIsInfoOpen(false); setSelectedApp(null); }} />}
      {isLogOpen && <LogModal onClose={() => setIsLogOpen(false)} />}
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} onOpenLog={() => setIsLogOpen(true)} />}
    </>
  );

  if (isLoading) {
    return (
      <>
        {splash}
        <div className="flex h-screen items-center justify-center bg-slate-950">
          <div className="w-10 h-10 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (view === "packs") {
    return (
      <>
        {splash}
        <PackManager
          onOpenPack={(id) => { setActivePack(id); setView("main"); }}
          onAddPack={(parentId) => { setEditingPack(null); setDefaultParentId(parentId ?? null); setIsPackModalOpen(true); }}
          onEditPack={(id) => { setEditingPack(packs.find((p) => p.id === id) ?? null); setIsPackModalOpen(true); }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        {modals}
      </>
    );
  }

  return (
    <>
      {splash}
      <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 overflow-hidden">
        <Sidebar
          onAddCategory={() => setIsAddCatOpen(true)}
          onHome={() => setView("packs")}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main className="flex-1 flex flex-col p-6 overflow-hidden">
          {error && (
            <div className="mb-4 flex items-center justify-between px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
              <span>{error}</span>
              <button onClick={() => useAppStore.setState({ error: null })} className="hover:text-red-100"><X className="w-4 h-4" /></button>
            </div>
          )}
          {isCopying && (
            <div className="mb-4 flex items-center gap-3 px-4 py-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-300 text-sm animate-pulse-glow">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t("copying_files")}</span>
            </div>
          )}
          <header className="flex items-center gap-3 mb-5">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                ref={searchRef}
                type="text"
                placeholder={t("search")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/40 transition-all"
              />
            </div>
            <Select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as FilterBy)}
              wrapClass="w-40"
              className="px-3 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-sm"
            >
              <option value="all">{t("filter_all")}</option>
              <option value="favorites">{t("filter_fav")}</option>
              <option value="withDescription">{t("filter_desc")}</option>
            </Select>
            <div className="flex items-center gap-0.5 bg-slate-900/60 border border-slate-800 rounded-xl p-1">
              {SIZE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setTileSize(opt.value)}
                    title={opt.title}
                    className={`p-1.5 rounded-lg transition-all ${tileSize === opt.value ? "bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-md shadow-cyan-500/30" : "text-slate-500 hover:text-slate-200"}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 bg-slate-900/60 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-100 hover:border-slate-700 transition-all"
              title={t("settings")}
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsAddAppOpen(true)}
              disabled={isCopying}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl text-sm font-medium shadow-lg shadow-cyan-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Plus className="w-4 h-4" /> {t("add")}
            </button>
          </header>
          <AppGrid
            apps={apps}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            filterBy={filterBy}
            onEdit={(app) => { setSelectedApp(app); setIsEditAppOpen(true); }}
            onInfo={(app) => { setSelectedApp(app); setIsInfoOpen(true); }}
          />
        </main>
        {modals}
      </div>
    </>
  );
}
