================================================================================
TOOLBOX SNAPSHOT · 2026-12-22T13:27:44.735Z
================================================================================

### src/App.tsx (240 lines, 10.7 KB)
```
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

```

### src/index.css (286 lines, 47.8 KB)
```
@import "tailwindcss";

:root { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; }
body { margin: 0; background: #0a0a0f; color: #e2e8f0; overflow: hidden; }
/* Запрет выделения текста вне полей ввода */
* { user-select: none; -webkit-user-select: none; }
input, textarea, [contenteditable="true"] { user-select: text; -webkit-user-select: text; }
::selection { background: rgba(6, 182, 212, 0.3); }
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--srf-3, #334155); border-radius: 4px; }
select option { background-color: #0f172a; color: #e2e8f0; }

@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; opacity: 0; }
@keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(6,182,212,.4); } 50% { box-shadow: 0 0 20px 5px rgba(6,182,212,.2); } }
.animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
@keyframes gradient-shift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
.animate-gradient { background-size: 200% 200%; animation: gradient-shift 3s ease infinite; }
@keyframes splash-bar { from { width: 0%; } to { width: 100%; } }
.animate-splash-bar { animation: splash-bar 2s ease-out forwards; }
@keyframes splash-pop { 0% { transform: scale(.5) rotate(-40deg); opacity: 0; } 60% { transform: scale(1.1) rotate(6deg); opacity: 1; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
.animate-splash-pop { animation: splash-pop .9s cubic-bezier(.34,1.56,.64,1) forwards; }
@keyframes float-orbs { 0% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(3%,-4%,0) scale(1.1); } 100% { transform: translate3d(-3%,3%,0) scale(1.05); } }
@keyframes paperPop { from { opacity: 0; transform: scale(.95); } to { opacity: 1; transform: scale(1); } }

/* ===== БАЗОВЫЕ ТЕМЫ (переработка v2.20) ===== */
[data-theme="dark"] { --a200:#a5f3fc; --a300:#67e8f9; --a400:#22d3ee; --a500:#06b6d4; --a600:#0891b2; --b300:#5eead4; --b400:#2dd4bf; --b500:#14b8a6; --b600:#0d9488; --a-soft:rgba(6,182,212,0.14); --a-border:rgba(6,182,212,0.5); --a-border-soft:rgba(6,182,212,0.28); --a-ring:rgba(6,182,212,0.45); --a-glow:rgba(8,145,178,0.3); --bg-from:#020617; --bg-via:#0f172a; --srf-0:#020617; --srf-1:#0b1220; --srf-2:#15202f; --srf-3:#233246; --line:#1e293b; --line-2:#334155; --txt-1:#f1f5f9; --txt-2:#cbd5e1; --txt-3:#94a3b8; --txt-4:#64748b; --overlay:rgba(0,0,0,.72); --label-from:#0b1220f2; --label-via:#0b122099; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="dark"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: radial-gradient(900px at 75% -10%, rgba(34,211,238,.07), transparent 60%), radial-gradient(700px at 10% 110%, rgba(20,184,166,.05), transparent 60%); }
[data-theme="light"] { --a200:#0e7490; --a300:#0e7490; --a400:#0891b2; --a500:#06b6d4; --a600:#0891b2; --b300:#0f766e; --b400:#0d9488; --b500:#14b8a6; --b600:#0d9488; --a-soft:rgba(6,182,212,0.14); --a-border:rgba(6,182,212,0.5); --a-border-soft:rgba(6,182,212,0.28); --a-ring:rgba(6,182,212,0.45); --a-glow:rgba(8,145,178,0.3); --bg-from:#f8fafc; --bg-via:#e2e8f0; --srf-0:#eef2f7; --srf-1:#ffffff; --srf-2:#e2e8f0; --srf-3:#cbd5e1; --line:#cbd5e1; --line-2:#94a3b8; --txt-1:#0f172a; --txt-2:#334155; --txt-3:#64748b; --txt-4:#94a3b8; --overlay:rgba(15,23,42,.45); --label-from:#fffffff2; --label-via:#ffffff99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="light"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: radial-gradient(800px at 80% -10%, rgba(6,182,212,.10), transparent 60%); }
[data-theme="violet"] { --a200:#ede9fe; --a300:#ddd6fe; --a400:#c4b5fd; --a500:#a78bfa; --a600:#8b5cf6; --b300:#fce7f3; --b400:#f0abfc; --b500:#e879f9; --b600:#d946ef; --a-soft:rgba(167,139,250,0.14); --a-border:rgba(167,139,250,0.5); --a-border-soft:rgba(167,139,250,0.28); --a-ring:rgba(167,139,250,0.45); --a-glow:rgba(139,92,246,0.3); --bg-from:#0d0716; --bg-via:#1a1030; --srf-0:#0d0716; --srf-1:#170b28; --srf-2:#241338; --srf-3:#321b4d; --line:#241338; --line-2:#3b2358; --txt-1:#f4f0ff; --txt-2:#ddd2f2; --txt-3:#a99ac2; --txt-4:#7c6f93; --overlay:rgba(5,2,10,.72); --label-from:#170b28f2; --label-via:#170b2899; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="violet"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: radial-gradient(700px at 20% 0%, rgba(139,92,246,.12), transparent 60%), radial-gradient(600px at 90% 100%, rgba(217,70,239,.10), transparent 60%); }
[data-theme="matrix"] { --a200:#dcfce7; --a300:#bbf7d0; --a400:#86efac; --a500:#4ade80; --a600:#22c55e; --b300:#ecfccb; --b400:#d9f99d; --b500:#a3e635; --b600:#84cc16; --a-soft:rgba(74,222,128,0.14); --a-border:rgba(74,222,128,0.5); --a-border-soft:rgba(74,222,128,0.28); --a-ring:rgba(74,222,128,0.45); --a-glow:rgba(34,197,94,0.3); --bg-from:#03120a; --bg-via:#0a1f10; --srf-0:#03120a; --srf-1:#071b0e; --srf-2:#0c2814; --srf-3:#123a1e; --line:#0c2814; --line-2:#1a4a28; --txt-1:#eefbef; --txt-2:#d2f0d4; --txt-3:#9cc3a0; --txt-4:#6f9372; --overlay:rgba(1,8,4,.75); --label-from:#071b0ef2; --label-via:#071b0e99; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="matrix"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: repeating-linear-gradient(0deg, rgba(74,222,128,.05) 0 1px, transparent 1px 4px); }
[data-theme="sunset"] { --a200:#ffedd5; --a300:#fed7aa; --a400:#fdba74; --a500:#fb923c; --a600:#f97316; --b300:#fce7f3; --b400:#f9a8d4; --b500:#f472b6; --b600:#ec4899; --a-soft:rgba(251,146,60,0.14); --a-border:rgba(251,146,60,0.5); --a-border-soft:rgba(251,146,60,0.28); --a-ring:rgba(251,146,60,0.45); --a-glow:rgba(249,115,22,0.3); --bg-from:#150a06; --bg-via:#241214; --srf-0:#150a06; --srf-1:#1f0e09; --srf-2:#2c150e; --srf-3:#3b1d13; --line:#2c150e; --line-2:#4a2718; --txt-1:#fdf1e8; --txt-2:#f0d9c8; --txt-3:#c2a08c; --txt-4:#8f7260; --overlay:rgba(10,4,2,.75); --label-from:#1f0e09f2; --label-via:#1f0e0999; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="sunset"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: radial-gradient(800px at 50% 115%, rgba(249,115,22,.14), transparent 65%); }
[data-theme="ocean"] { --a200:#dbeafe; --a300:#bfdbfe; --a400:#93c5fd; --a500:#60a5fa; --a600:#3b82f6; --b300:#e0e7ff; --b400:#a5b4fc; --b500:#818cf8; --b600:#6366f1; --a-soft:rgba(96,165,250,0.14); --a-border:rgba(96,165,250,0.5); --a-border-soft:rgba(96,165,250,0.28); --a-ring:rgba(96,165,250,0.45); --a-glow:rgba(59,130,246,0.3); --bg-from:#060d1f; --bg-via:#0c1631; --srf-0:#060d1f; --srf-1:#0a142b; --srf-2:#101d3a; --srf-3:#17294f; --line:#101d3a; --line-2:#1f3865; --txt-1:#eef4ff; --txt-2:#d3e0f5; --txt-3:#9db1d0; --txt-4:#7186a3; --overlay:rgba(2,6,16,.75); --label-from:#0a142bf2; --label-via:#0a142b99; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="ocean"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0; background: radial-gradient(900px at 50% -20%, rgba(59,130,246,.12), transparent 60%); }
/* ===== СТИЛЕВЫЕ ТЕМЫ: живые фоны, реагирующие на курсор (v2.23) ===== */
/* JS пишет в :root переменные: --mx/--my (курсора 0..1), --smx/--smy (сглаженные) */
:root { --mx: .5; --my: .5; --smx: .5; --smy: .5; }

/* — Плавающая: орбы тянутся к курсору, аура под курсором — */
[data-theme="float"] { --a200:#f5d0fe; --a300:#f0abfc; --a400:#e879f9; --a500:#c084fc; --a600:#a855f7; --b300:#cffafe; --b400:#67e8f9; --b500:#22d3ee; --b600:#06b6d4; --a-soft:rgba(192,132,252,0.14); --a-border:rgba(192,132,252,0.5); --a-border-soft:rgba(192,132,252,0.28); --a-ring:rgba(192,132,252,0.45); --a-glow:rgba(168,85,247,0.3); --bg-from:#1e1b4b; --bg-via:#0f172a; --srf-0:#12102a; --srf-1:#1a1638; --srf-2:#251d4d; --srf-3:#322766; --line:#251d4d; --line-2:#3b2f7a; --txt-1:#f4f0ff; --txt-2:#ded4f7; --txt-3:#ab9cc9; --txt-4:#7e7199; --overlay:rgba(8,6,20,.72); --label-from:#1a1638f2; --label-via:#1a163899; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="float"] .bg-gradient-to-br.from-slate-950 { background-size:300% 300%; animation: gradient-shift 16s ease infinite; --tw-gradient-from:#1e1b4b; --tw-gradient-via:#0f172a; --tw-gradient-to:#3b0764; }
[data-theme="float"]::before { content:""; position:fixed; inset:-20%; pointer-events:none; z-index:0;
  background:
    radial-gradient(500px circle at calc(25% + (var(--smx,.5) - .5) * 18%) calc(30% + (var(--smy,.5) - .5) * 14%), rgba(56,189,248,.16), transparent 60%),
    radial-gradient(450px circle at calc(75% - (var(--smx,.5) - .5) * 22%) calc(65% - (var(--smy,.5) - .5) * 16%), rgba(236,72,153,.14), transparent 60%),
    radial-gradient(400px circle at calc(55% + (var(--smx,.5) - .5) * 10%) calc(20% + (var(--smy,.5) - .5) * 20%), rgba(168,85,247,.14), transparent 60%);
  animation: float-orbs 20s ease-in-out infinite alternate; }
[data-theme="float"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background: radial-gradient(320px circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%), rgba(192,132,252,.15), transparent 70%); }

/* — Космическая тишина: звёздный параллакс + туманность под курсором — */
[data-theme="space"] { --a200:#e0dcff; --a300:#c9c2ff; --a400:#a79bff; --a500:#8b7cf6; --a600:#6c5ce7; --b300:#dbe4ff; --b400:#91a7ff; --b500:#748ffc; --b600:#5c7cfa; --a-soft:rgba(139,124,246,0.14); --a-border:rgba(139,124,246,0.5); --a-border-soft:rgba(139,124,246,0.28); --a-ring:rgba(139,124,246,0.45); --a-glow:rgba(108,92,231,0.3); --bg-from:#0F111A; --bg-via:#221a30; --srf-0:#0F111A; --srf-1:#1A1C25; --srf-2:#232634; --srf-3:#2E3242; --line:#232634; --line-2:#34394b; --txt-1:#FFFFFF; --txt-2:#A0A5B0; --txt-3:#7d8290; --txt-4:#5f6472; --overlay:rgba(5,6,10,.78); --label-from:#1A1C25f2; --label-via:#1A1C2599; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="space"] .bg-gradient-to-br.from-slate-950 { background-image: linear-gradient(to top, #0F111A 0%, #1a1626 55%, #2B1E3A 100%); }
[data-theme="space"]::before { content:""; position:fixed; inset:-60px; pointer-events:none; z-index:0;
  background-image:
    radial-gradient(2px 2px at 18% 28%, rgba(255,255,255,.5), transparent),
    radial-gradient(3px 3px at 72% 14%, rgba(255,255,255,.35), transparent),
    radial-gradient(4px 4px at 86% 62%, rgba(255,255,255,.3), transparent),
    radial-gradient(2px 2px at 38% 76%, rgba(255,255,255,.45), transparent),
    radial-gradient(3px 3px at 56% 44%, rgba(255,255,255,.3), transparent);
  background-position:
    calc((var(--smx,.5) - .5) * -26px) calc(var(--parallax,0)*1px + (var(--smy,.5) - .5) * -20px),
    calc((var(--smx,.5) - .5) * -18px) calc(var(--parallax,0)*1px + (var(--smy,.5) - .5) * -14px),
    calc((var(--smx,.5) - .5) * -12px) calc(var(--parallax,0)*1px + (var(--smy,.5) - .5) * -9px),
    calc((var(--smx,.5) - .5) * -30px) calc(var(--parallax,0)*1px + (var(--smy,.5) - .5) * -24px),
    calc((var(--smx,.5) - .5) * -22px) calc(var(--parallax,0)*1px + (var(--smy,.5) - .5) * -17px); }
[data-theme="space"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background-image:
    radial-gradient(circle at 76% 24%, transparent 58px, rgba(108,92,231,.2) 59px, rgba(108,92,231,.2) 60px, transparent 61px),
    radial-gradient(circle at 24% 72%, transparent 88px, rgba(108,92,231,.15) 89px, rgba(108,92,231,.15) 90px, transparent 91px),
    radial-gradient(420px circle at calc(var(--smx,.5)*100%) calc(var(--smy,.5)*100%), rgba(139,124,246,.16), transparent 70%);
  background-position:
    calc((var(--smx,.5) - .5) * -40px) calc((var(--smy,.5) - .5) * -30px),
    calc((var(--smx,.5) - .5) * -56px) calc((var(--smy,.5) - .5) * -42px),
    0 0; }

/* — Утренний кофе: зёрна скользят и качаются, тёплый свет под курсором — */
[data-theme="coffee"] { --a200:#4e342e; --a300:#6D4C41; --a400:#8D6748; --a500:#A67B5B; --a600:#8D6E63; --b300:#795548; --b400:#8D6E63; --b500:#A1887F; --b600:#8D6E63; --a-soft:rgba(166,123,91,0.14); --a-border:rgba(166,123,91,0.5); --a-border-soft:rgba(166,123,91,0.28); --a-ring:rgba(166,123,91,0.45); --a-glow:rgba(141,110,99,0.3); --bg-from:#FFF8E1; --bg-via:#F5E6D3; --srf-0:#F6EDD8; --srf-1:#FAF3E8; --srf-2:#EFE3CC; --srf-3:#DCCCA3; --line:#E7D9BF; --line-2:#c9ab84; --txt-1:#333333; --txt-2:#555555; --txt-3:#77685C; --txt-4:#A1887F; --overlay:rgba(62,44,35,.4); --label-from:#FAF3E8f2; --label-via:#FAF3E899; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="coffee"] .bg-gradient-to-br.from-slate-950 { background-image: linear-gradient(to bottom, #F5E6D3, #FFF8E1 60%); }
[data-theme="coffee"]::before { content:""; position:fixed; inset:-40px; pointer-events:none; z-index:0;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='0.05'/></svg>"), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><ellipse cx='30' cy='30' rx='15' ry='21' transform='rotate(24 30 30)' fill='none' stroke='%23A67B5B' stroke-opacity='.14' stroke-width='3'/><path d='M23 13 C34 26 26 34 37 47' stroke='%23A67B5B' stroke-opacity='.14' stroke-width='3' fill='none'/></svg>"), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M30 8 C38 22 46 30 46 40 a16 16 0 0 1 -32 0 C14 30 22 22 30 8 Z' fill='%23A67B5B' fill-opacity='.12'/></svg>"), url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='70' height='70'><path d='M0 0 L70 0 L0 70 Z' fill='%23A67B5B' fill-opacity='.10'/></svg>");
  background-position: 0 0, 92% 6%, 6% 88%, 96% 92%;
  background-repeat: repeat, no-repeat, no-repeat, no-repeat;
  translate: calc((var(--smx,.5) - .5) * -12px) calc((var(--smy,.5) - .5) * -9px);
  animation: coffee-sway 7s ease-in-out infinite alternate; }
[data-theme="coffee"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background: radial-gradient(360px circle at calc(var(--smx,.5)*100%) calc(var(--smy,.5)*100%), rgba(166,123,91,.20), transparent 70%);
  animation: steam-pulse 5s ease-in-out infinite; }
[data-theme="coffee"] .rounded-2xl { border-radius: 20px; box-shadow: 0 8px 16px rgba(161,136,107,.12); }
@keyframes coffee-sway { from { rotate: -0.6deg; } to { rotate: 0.6deg; } }
@keyframes steam-pulse { 0%, 100% { opacity: .7; } 50% { opacity: 1; } }

/* — Техно-стекло: блик-полоса скользит за курсором, пятна в противофазе — */
[data-theme="glass"] { --a200:#1e40af; --a300:#1d4ed8; --a400:#2563eb; --a500:#3b82f6; --a600:#2563eb; --b300:#0369a1; --b400:#0284c7; --b500:#0ea5e9; --b600:#38bdf8; --a-soft:rgba(59,130,246,0.14); --a-border:rgba(59,130,246,0.5); --a-border-soft:rgba(59,130,246,0.28); --a-ring:rgba(59,130,246,0.45); --a-glow:rgba(37,99,235,0.3); --bg-from:#FFFFFF; --bg-via:#F0F2F5; --srf-0:#F0F2F5; --srf-1:#ffffff; --srf-2:#f4f6f9; --srf-3:#e4e8ee; --line:rgba(255,255,255,.7); --line-2:rgba(37,99,235,.3); --txt-1:#111111; --txt-2:#222222; --txt-3:#555555; --txt-4:#888888; --overlay:rgba(15,23,42,.3); --label-from:#fffffff2; --label-via:#ffffff99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="glass"] .bg-gradient-to-br.from-slate-950 { background-image: linear-gradient(to bottom, #FFFFFF, #F0F2F5); }
[data-theme="glass"]::before { content:""; position:fixed; inset:-15%; pointer-events:none; z-index:0;
  background:
    radial-gradient(520px circle at calc(20% - (var(--smx,.5) - .5) * 16%) calc(25% - (var(--smy,.5) - .5) * 12%), rgba(59,130,246,.10), transparent 60%),
    radial-gradient(480px circle at calc(80% - (var(--smx,.5) - .5) * 20%) calc(70% - (var(--smy,.5) - .5) * 14%), rgba(14,165,233,.10), transparent 60%);
  animation: float-orbs 24s ease-in-out infinite alternate; }
[data-theme="glass"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background: linear-gradient(105deg, transparent 42%, rgba(255,255,255,.55) 50%, transparent 58%);
  background-size: 260% 100%;
  background-position: calc(var(--smx,.5) * 100%) 0; }
[data-theme="glass"] aside, [data-theme="glass"] .rounded-2xl { backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
[data-theme="glass"] .from-cyan-600 { background-image:none; background-color:transparent; border:1px solid #2563EB; color:#2563EB; box-shadow:none; }
[data-theme="glass"] .from-cyan-600:hover { background-color:#2563EB; color:#fff; }

/* — Природные слои: кольца качаются, солнечный зайчик под курсором — */
[data-theme="nature"] { --a200:#1b5e20; --a300:#2e7d32; --a400:#388e3c; --a500:#4caf50; --a600:#388e3c; --b300:#00695c; --b400:#00796b; --b500:#00897b; --b600:#26a69a; --a-soft:rgba(76,175,80,0.14); --a-border:rgba(76,175,80,0.5); --a-border-soft:rgba(76,175,80,0.28); --a-ring:rgba(76,175,80,0.45); --a-glow:rgba(56,142,60,0.3); --bg-from:#E0F7FA; --bg-via:#C8E6C9; --srf-0:#DCEFE7; --srf-1:#FFFFFF; --srf-2:#F1F8F4; --srf-3:#E0EDE6; --line:rgba(128,203,196,.55); --line-2:rgba(77,182,172,.6); --txt-1:#2E7D32; --txt-2:#424242; --txt-3:#607060; --txt-4:#86a29a; --overlay:rgba(20,40,35,.4); --label-from:#FFFFFFf2; --label-via:#FFFFFF99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="nature"] .bg-gradient-to-br.from-slate-950 { background-image: radial-gradient(600px at 20% 20%, rgba(46,125,50,.30), transparent 60%), radial-gradient(700px at 80% 30%, rgba(0,137,123,.26), transparent 60%), linear-gradient(#a5d6a7, #80cbc4); }
[data-theme="nature"]::before { content:""; position:fixed; inset:-50px; pointer-events:none; z-index:0;
  background-image: repeating-radial-gradient(circle at 30% 110%, transparent 0 60px, rgba(46,125,50,.07) 60px 62px);
  translate: calc((var(--smx,.5) - .5) * -14px) calc((var(--smy,.5) - .5) * -10px);
  animation: nature-sway 9s ease-in-out infinite alternate; }
[data-theme="nature"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background: radial-gradient(300px circle at calc(var(--smx,.5)*100%) calc(var(--smy,.5)*100%), rgba(255,255,220,.35), transparent 70%); }
[data-theme="nature"] .rounded-2xl { border-radius: 22px; box-shadow: 0 12px 24px rgba(0,0,0,.06); }
@keyframes nature-sway { from { rotate: -0.4deg; } to { rotate: 0.4deg; } }

/* — Графитовый блокнот: сет скользит под рукой, лампа светит за курсором — */
[data-theme="graphite"] { --a200:#fff9c4; --a300:#fff3b0; --a400:#ffe866; --a500:#ffdd33; --a600:#ffd700; --b300:#f5f5f5; --b400:#e0e0e0; --b500:#bdbdbd; --b600:#9e9e9e; --a-soft:rgba(255,221,51,0.14); --a-border:rgba(255,221,51,0.5); --a-border-soft:rgba(255,221,51,0.28); --a-ring:rgba(255,221,51,0.45); --a-glow:rgba(255,215,0,0.3); --bg-from:#1E1E1E; --bg-via:#222222; --srf-0:#1E1E1E; --srf-1:#2D2D2D; --srf-2:#333333; --srf-3:#3D3D3D; --line:#333333; --line-2:#454545; --txt-1:#FFFFFF; --txt-2:#B0B0B0; --txt-3:#9A9A9A; --txt-4:#7A7A7A; --overlay:rgba(0,0,0,.78); --label-from:#2D2D2Df2; --label-via:#2D2D2D99; --sem-red:#f87171; --sem-green:#4ade80; --sem-yellow:#facc15; --sem-orange:#fb923c; --sem-blue:#60a5fa; --sem-purple:#c084fc; }
[data-theme="graphite"]::before { content:""; position:fixed; inset:-40px; pointer-events:none; z-index:0;
  background-image: linear-gradient(#333333 1px, transparent 1px), linear-gradient(90deg, #333333 1px, transparent 1px);
  background-size: 24px 24px;
  opacity:.5;
  translate: calc((var(--smx,.5) - .5) * -8px) calc((var(--smy,.5) - .5) * -8px); }
[data-theme="graphite"]::after { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background: radial-gradient(340px circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%), rgba(255,221,51,.10), transparent 70%); }
[data-theme="graphite"] .rounded-2xl { border-radius: 10px; }

/* — Ретро-волны: волны бегут, солнце ходит по X за курсором — */
[data-theme="retro"] { --a200:#4a148c; --a300:#6a1b9a; --a400:#8e24aa; --a500:#9d4ed8; --a600:#8438be; --b300:#01579b; --b400:#0277bd; --b500:#0288d1; --b600:#039be5; --a-soft:rgba(157,78,216,0.14); --a-border:rgba(157,78,216,0.5); --a-border-soft:rgba(157,78,216,0.28); --a-ring:rgba(157,78,216,0.45); --a-glow:rgba(132,56,190,0.3); --bg-from:#FFE5B4; --bg-via:#F8F0E0; --srf-0:#F8F0E0; --srf-1:#FFFFFF; --srf-2:#F3E9D6; --srf-3:#EADFC6; --line:#EACB92; --line-2:#D9B374; --txt-1:#4A3722; --txt-2:#5C4630; --txt-3:#7A6248; --txt-4:#988066; --overlay:rgba(60,30,80,.4); --label-from:#FFFFFFf2; --label-via:#FFFFFF99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="retro"] .bg-gradient-to-br.from-slate-950 { background-image: linear-gradient(#FFE5B4, #F8F0E0); }
[data-theme="retro"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background-image:
    radial-gradient(220px circle at calc(var(--smx,.5)*100%) 16%, rgba(157,78,216,.28), transparent 70%),
    repeating-radial-gradient(circle at 50% 120%, transparent 0 46px, rgba(157,78,216,.10) 46px 48px),
    url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='0.05'/></svg>");
  background-repeat: no-repeat, repeat, repeat;
  animation: retro-waves 12s linear infinite; }
[data-theme="retro"] .rounded-2xl { border-radius: 28px; box-shadow: 0 10px 30px rgba(90,60,20,.10); }
@keyframes retro-waves { from { background-position: 0 0, 0 0, 0 0; } to { background-position: 0 0, 0 96px, 0 0; } }

/* — Геометрическая мозаика: плитки дышат, у курсора загораются — */
[data-theme="mosaic"] { --a200:#881337; --a300:#9f1239; --a400:#e11d48; --a500:#f43f5e; --a600:#e11d48; --b300:#3730a3; --b400:#4338ca; --b500:#4f46e5; --b600:#6366f1; --a-soft:rgba(244,63,94,0.14); --a-border:rgba(244,63,94,0.5); --a-border-soft:rgba(244,63,94,0.28); --a-ring:rgba(244,63,94,0.45); --a-glow:rgba(225,29,72,0.3); --bg-from:#F4F4F6; --bg-via:#EDEDF2; --srf-0:#F4F4F6; --srf-1:#FFFFFF; --srf-2:#ECECF0; --srf-3:#E0E0E6; --line:#E2E0EE; --line-2:#C9C6DC; --txt-1:#22252E; --txt-2:#44485A; --txt-3:#6B7080; --txt-4:#9297A6; --overlay:rgba(30,20,50,.4); --label-from:#FFFFFFf2; --label-via:#FFFFFF99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="mosaic"]::before { content:""; position:fixed; inset:-30px; pointer-events:none; z-index:0;
  background-image: conic-gradient(from 0deg at 50% 50%, rgba(99,102,241,.10) 0 60deg, transparent 60deg 120deg, rgba(225,29,72,.08) 120deg 180deg, transparent 180deg 240deg, rgba(99,102,241,.10) 240deg 300deg, transparent 300deg 360deg);
  background-size: 140px 140px;
  background-position: calc((var(--smx,.5) - .5) * -60px) calc((var(--smy,.5) - .5) * -60px);
  animation: mosaic-breathe 14s ease-in-out infinite; }
[data-theme="mosaic"]::after { content:""; position:fixed; inset:-30px; pointer-events:none; z-index:0;
  background-image: conic-gradient(from 0deg at 50% 50%, rgba(99,102,241,.35) 0 60deg, transparent 60deg 120deg, rgba(225,29,72,.30) 120deg 180deg, transparent 180deg 240deg, rgba(99,102,241,.35) 240deg 300deg, transparent 300deg 360deg);
  background-size: 140px 140px;
  background-position: calc((var(--smx,.5) - .5) * -60px) calc((var(--smy,.5) - .5) * -60px);
  -webkit-mask-image: radial-gradient(260px circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%), black, transparent 72%);
  mask-image: radial-gradient(260px circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%), black, transparent 72%); }
[data-theme="mosaic"] .rounded-2xl { border-radius: 16px; box-shadow: 0 4px 14px rgba(30,30,60,.08); }
@keyframes mosaic-breathe { 0%, 100% { scale: 1; } 50% { scale: 1.05; } }

/* — Бумажные карточки: свет от курсора, тень напротив, зерно скользит — */
[data-theme="paper"] { --a200:#bf360c; --a300:#e65100; --a400:#ef6c00; --a500:#f57c00; --a600:#ef6c00; --b300:#4e342e; --b400:#5d4037; --b500:#6d4c41; --b600:#795548; --a-soft:rgba(245,124,0,0.14); --a-border:rgba(245,124,0,0.5); --a-border-soft:rgba(245,124,0,0.28); --a-ring:rgba(245,124,0,0.45); --a-glow:rgba(239,108,0,0.3); --bg-from:#FFFFFF; --bg-via:#FAFAFA; --srf-0:#FAFAFA; --srf-1:#FFFFFF; --srf-2:#F2F2F2; --srf-3:#E8E8E8; --line:#E6E6E6; --line-2:#D0D0D0; --txt-1:#37342F; --txt-2:#4B4740; --txt-3:#6E6A62; --txt-4:#98948C; --overlay:rgba(0,0,0,.35); --label-from:#FFFFFFf2; --label-via:#FFFFFF99; --sem-red:#c62828; --sem-green:#2e7d32; --sem-yellow:#b58900; --sem-orange:#d84315; --sem-blue:#1565c0; --sem-purple:#6a1b9a; }
[data-theme="paper"]::before { content:""; position:fixed; inset:0; pointer-events:none; z-index:0;
  background:
    radial-gradient(420px circle at calc(var(--mx,.5)*100%) calc(var(--my,.5)*100%), rgba(255,255,255,.55), transparent 70%),
    radial-gradient(900px circle at calc(100% - var(--mx,.5)*100%) calc(100% - var(--my,.5)*100%), rgba(0,0,0,.05), transparent 70%); }
[data-theme="paper"]::after { content:""; position:fixed; inset:-30px; pointer-events:none; z-index:0;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='0.04'/></svg>");
  translate: calc((var(--smx,.5) - .5) * -6px) calc((var(--smy,.5) - .5) * -6px); }
[data-theme="paper"] .rounded-2xl { border-radius: 18px; box-shadow: 0 6px 18px rgba(0,0,0,.07); background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='0.04'/></svg>"); }
[data-theme="paper"] .animate-fade-in-up { animation: paperPop .35s ease-out forwards; }

/* ===== УНИВЕРСАЛЬНЫЕ ПОВЕРХНОСТИ ===== */
[data-theme] .bg-slate-950, [data-theme] .bg-slate-950\/60, [data-theme] .bg-slate-950\/40, [data-theme] .bg-slate-950\/50, [data-theme] .bg-slate-950\/70, [data-theme] .bg-slate-950\/80 { background-color: var(--srf-0); }
[data-theme] .bg-slate-900, [data-theme] .bg-slate-900\/60, [data-theme] .bg-slate-900\/40, [data-theme] .bg-slate-900\/50, [data-theme] .bg-slate-900\/80, [data-theme] .bg-slate-900\/20 { background-color: var(--srf-1); }
[data-theme] .bg-slate-800, [data-theme] .bg-slate-800\/80, [data-theme] .bg-slate-800\/60, [data-theme] .bg-slate-800\/50, [data-theme] .bg-slate-800\/40, [data-theme] .bg-slate-800\/30 { background-color: var(--srf-2); }
[data-theme] .bg-slate-700, [data-theme] .bg-slate-700\/40 { background-color: var(--srf-3); }
[data-theme] .hover\:bg-slate-800:hover, [data-theme] .hover\:bg-slate-800\/40:hover, [data-theme] .hover\:bg-slate-800\/50:hover, [data-theme] .hover\:bg-slate-800\/60:hover, [data-theme] .hover\:bg-slate-800\/70:hover { background-color: var(--srf-2); }
[data-theme] .hover\:bg-slate-700:hover { background-color: var(--srf-3); }
[data-theme] .border-slate-800, [data-theme] .border-slate-800\/60 { border-color: var(--line); }
[data-theme] .border-slate-700, [data-theme] .border-slate-700\/50, [data-theme] .border-slate-700\/40 { border-color: var(--line-2); }
[data-theme] .hover\:border-slate-700:hover { border-color: var(--line-2); }
[data-theme] .text-slate-100, [data-theme] .text-slate-200, [data-theme] .text-white { color: var(--txt-1); }
[data-theme] .hover\:text-slate-200:hover, [data-theme] .hover\:text-slate-100:hover, [data-theme] .hover\:text-white:hover { color: var(--txt-1); }
[data-theme] .text-slate-300 { color: var(--txt-2); }
[data-theme] .text-slate-400 { color: var(--txt-3); }
[data-theme] .hover\:text-slate-400:hover { color: var(--txt-3); }
[data-theme] .text-slate-500, [data-theme] .text-slate-600 { color: var(--txt-4); }
[data-theme] .bg-black\/70 { background-color: var(--overlay); }
[data-theme] div.fixed.inset-0 { color: var(--txt-1); }
[data-theme] input, [data-theme] textarea, [data-theme] select { color: var(--txt-1); }
[data-theme] input::placeholder, [data-theme] textarea::placeholder { color: var(--txt-4); }

/* ===== Семантика ===== */
[data-theme] .text-red-300, [data-theme] .text-red-400 { color: var(--sem-red); }
[data-theme] .text-green-300, [data-theme] .text-green-400 { color: var(--sem-green); }
[data-theme] .text-yellow-300, [data-theme] .text-yellow-400 { color: var(--sem-yellow); }
[data-theme] .fill-yellow-400 { fill: var(--sem-yellow); }
[data-theme] .text-orange-300, [data-theme] .text-orange-400 { color: var(--sem-orange); }
[data-theme] .text-blue-300, [data-theme] .text-blue-400 { color: var(--sem-blue); }
[data-theme] .text-purple-300, [data-theme] .text-purple-400 { color: var(--sem-purple); }

/* ===== Лейблы плиток ===== */
[data-theme] .from-slate-950\/95, [data-theme] .from-slate-950\/90 { --tw-gradient-from: var(--label-from); }
[data-theme] .via-slate-950\/60, [data-theme] .via-slate-950\/50 { --tw-gradient-via: var(--label-via); }

/* ===== Select ===== */
[data-theme] select option { background-color: var(--srf-1); color: var(--txt-1); }
[data-theme] select option:checked { background-color: var(--a600); color: #ffffff; }

/* ===== Акцент ===== */
[data-theme] .from-cyan-600 { --tw-gradient-from: var(--a600); }
[data-theme] .from-cyan-500, [data-theme] .hover\:from-cyan-500:hover { --tw-gradient-from: var(--a500); }
[data-theme] .to-teal-600 { --tw-gradient-to: var(--b600); }
[data-theme] .to-teal-500, [data-theme] .hover\:to-teal-500:hover { --tw-gradient-to: var(--b500); }
[data-theme] .bg-cyan-600 { background-color: var(--a600); }
[data-theme] .bg-cyan-500 { background-color: var(--a500); }
[data-theme] .text-cyan-200, [data-theme] .text-cyan-300 { color: var(--a300); }
[data-theme] .text-cyan-400 { color: var(--a400); }
[data-theme] .text-teal-300 { color: var(--b300); }
[data-theme] .text-teal-400 { color: var(--b400); }
[data-theme] .hover\:text-cyan-300:hover, [data-theme] .hover\:text-cyan-200:hover { color: var(--a300); }
[data-theme] .hover\:text-cyan-400:hover { color: var(--a400); }
[data-theme] .border-cyan-500\/30, [data-theme] .border-cyan-500\/40, [data-theme] .border-cyan-500\/60 { border-color: var(--a-border); }
[data-theme] .border-cyan-500\/20 { border-color: var(--a-border-soft); }
[data-theme] .hover\:border-cyan-500\/40:hover, [data-theme] .hover\:border-cyan-500\/50:hover { border-color: var(--a-border); }
[data-theme] .focus\:ring-cyan-500\/40:focus, [data-theme] .focus\:ring-cyan-500\/50:focus { --tw-ring-color: var(--a-ring); }
[data-theme] .focus\:border-cyan-500\/40:focus { border-color: var(--a-border); }
[data-theme] .bg-cyan-500\/10, [data-theme] .bg-cyan-500\/15, [data-theme] .bg-cyan-500\/20 { background-color: var(--a-soft); }
[data-theme] .shadow-cyan-600\/20, [data-theme] .shadow-cyan-500\/30, [data-theme] .shadow-cyan-500\/10 { --tw-shadow-color: var(--a-glow); }
[data-theme] .accent-cyan-500 { accent-color: var(--a500); }
[data-theme] .from-slate-950 { --tw-gradient-from: var(--bg-from); }
[data-theme] .via-slate-900 { --tw-gradient-via: var(--bg-via); }
[data-theme] .to-slate-950 { --tw-gradient-to: var(--bg-from); }

/* ===== Кастомный dropdown ===== */
.tb-opt { color: var(--txt-2); background: transparent; }
.tb-opt:hover { background: var(--srf-2); }
.tb-opt-sel { background: var(--a-soft); color: var(--a300); }



/* ===== Брендовый курсор v2: 24px, хотспот — верхний кончик ===== */
body, div, p, h1, h2, h3, h4, span, nav, aside, main, header { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f1f5f9' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2394a3b8' stroke='%2394a3b8' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
button, a, select, [role="button"], label, .cursor-pointer { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%2394a3b8' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f1f5f9' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2394a3b8' stroke='%2394a3b8' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="dark"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f1f5f9' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2394a3b8' stroke='%2394a3b8' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="dark"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%2394a3b8' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f1f5f9' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2394a3b8' stroke='%2394a3b8' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="light"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%230f172a' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%230891b2' stroke='%230891b2' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="light"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%230891b2' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%230f172a' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%230891b2' stroke='%230891b2' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="violet"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f4f0ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23a78bfa' stroke='%23a78bfa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="violet"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23a78bfa' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f4f0ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23a78bfa' stroke='%23a78bfa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="matrix"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23eefbef' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%234ade80' stroke='%234ade80' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="matrix"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%234ade80' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23eefbef' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%234ade80' stroke='%234ade80' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="sunset"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23fdf1e8' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23fb923c' stroke='%23fb923c' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="sunset"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23fb923c' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23fdf1e8' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23fb923c' stroke='%23fb923c' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="ocean"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23eef4ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2360a5fa' stroke='%2360a5fa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="ocean"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%2360a5fa' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23eef4ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2360a5fa' stroke='%2360a5fa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="float"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f4f0ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23c084fc' stroke='%23c084fc' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="float"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23c084fc' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23f4f0ff' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23c084fc' stroke='%23c084fc' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="space"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%238b7cf6' stroke='%238b7cf6' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="space"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%238b7cf6' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%238b7cf6' stroke='%238b7cf6' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="coffee"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23333333' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23A67B5B' stroke='%23A67B5B' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="coffee"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23A67B5B' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23333333' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23A67B5B' stroke='%23A67B5B' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="glass"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23111111' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2360a5fa' stroke='%2360a5fa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="glass"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%2360a5fa' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23111111' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2360a5fa' stroke='%2360a5fa' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="nature"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%232E7D32' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2366bb6a' stroke='%2366bb6a' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="nature"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%2366bb6a' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%232E7D32' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%2366bb6a' stroke='%2366bb6a' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="graphite"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23ffdd33' stroke='%23ffdd33' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="graphite"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23ffdd33' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23ffdd33' stroke='%23ffdd33' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="retro"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%234A3722' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23b873e4' stroke='%23b873e4' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="retro"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23b873e4' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%234A3722' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23b873e4' stroke='%23b873e4' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="mosaic"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%2322252E' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23fb7185' stroke='%23fb7185' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="mosaic"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23fb7185' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%2322252E' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23fb7185' stroke='%23fb7185' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
[data-theme="paper"] :where(body,div,p,h1,h2,h3,h4,h5,span,nav,aside,main,header,section,ul,li) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%2337342F' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23ffa750' stroke='%23ffa750' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, auto; }
[data-theme="paper"] :where(button,a,select,[role='button'],label,.cursor-pointer) { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='11' cy='11' r='9' fill='%23ffa750' fill-opacity='.22'/><path d='M4 2 L20 11 L4 20 Z' fill='none' stroke='%2337342F' stroke-width='2' stroke-linejoin='round'/><path d='M6.5 5.5 L16.5 11 L6.5 16.5 Z' fill='%23ffa750' stroke='%23ffa750' stroke-width='1.5' stroke-linejoin='round'/></svg>") 4 2, pointer; }
input, textarea { cursor: text; }

/* ===== Hover-подсветка имён ===== */
.tb-name { transition: color .15s ease, text-shadow .15s ease; }
.group:hover .tb-name, .group\/row:hover .tb-name { color: var(--a300); text-shadow: 0 0 14px var(--a-glow); }

```

### src/types/index.ts (55 lines, 1.2 KB)
```
export type AppCategory =
  | "browsers" | "communication" | "media" | "multimedia" | "gaming"
  | "remote" | "network" | "drivers" | "virtualization" | "utilities"
  | "bootables" | "hardware" | "stress";

export type TileSize = "md" | "lg" | "xl";
export type FilterBy = "all" | "favorites" | "withDescription";

export const ALL_PACK_ID = "__all__";

export interface CategoryItem {
  id: AppCategory | string;
  title: string;
  icon: string;
  color: string;
  imagePath?: string;
}

export interface CategoryPack {
  id: string;
  title: string;
  parentId?: string | null;
  imagePath?: string;
  categoryIds: string[];
  isSystem?: boolean;
  createdAt?: number;
}

export interface AppItem {
  id: string;
  name: string;
  relativePath: string;
  category: AppCategory | string;
  description?: string;
  iconPath?: string;
  isCritical?: boolean;
  isFavorite?: boolean;
  runAsAdmin?: boolean;
  fileSize?: number;
  addedAt?: number;
  isBroken?: boolean;
}

export interface ManifestData {
  apps: AppItem[];
  categories: CategoryItem[];
  packs: CategoryPack[];
  activePackId: string;
  tileSize?: TileSize;
  filterBy?: FilterBy;
  theme?: string;
  language?: "ru" | "en";
  hotkeys?: Record<string, string>;
}

```

### src/store/useAppStore.ts (376 lines, 14.8 KB)
```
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

```

### src/data/i18n.ts (126 lines, 10.7 KB)
```
export type Lang = "ru" | "en";

export const DICT: Record<Lang, Record<string, string>> = {
  ru: {
    // Хедер
    search: "Поиск...", add: "Добавить", logs: "Логи", settings: "Настройки",
    toggle_sidebar: "Свернуть/развернуть сайдбар",
    filter_all: "Все", filter_fav: "★ Избранные", filter_desc: "С описанием",
    // Сайдбар
    all_apps: "Все приложения", categories_head: "Категории пака", new_category: "Новая категория",
    allCats: "Все категории", packsTitle: "Управление паками",
    packsSub: "Пак — это набор категорий. Выберите пак или создайте свой.",
    newPack: "Новый пак", standardBtn: "Загрузить стандартный набор (13 категорий)",
    active: "Активен", catsShort: "кат.", appsShort: "прил.",
    delete_category: "Удалить категорию", rename_category: "Переименовать категорию",
    // Модалка приложения
    about: "Описание:", launch: "Запустить", admin_launch: "Запуск от имени администратора",
    no_description: "Описание не добавлено", not_found: "⚠ Не найдено", folder: "Папка",
    // Карточка
    protected: "Защищено", to_fav: "В избранное", edit: "Редактировать", delete: "Удалить",
    // Удаление
    del_app_title: "Удалить приложение?",
    del_with_files: "Удалить с файлами", del_with_files_desc: "Папка на флешке будет удалена безвозвратно",
    del_only_list: "Только из списка", del_only_list_desc: "Файлы останутся на флешке",
    del_pack_title: "Удалить пак?",
    del_pack_desc: "Вместе с паком будут удалены его категории, приложения и файлы на флешке.",
    del_pack_btn: "Удалить всё содержимое",
    del_cat_title: "Удалить категорию?",
    del_cat_with: "Удалить с приложениями", del_cat_with_desc: "Приложения этой категории будут удалены с файлами",
    del_cat_only: "Только категорию", del_cat_only_desc: "Приложения останутся в общем пуле",
    // Редактирование
    rename_title: "Переименовать категорию", name: "Название", icon: "Иконка", color: "Цвет",
    save: "Сохранить", cancel: "Отмена", close: "Закрыть",
    // Настройки
    set_title: "Настройки", set_themes: "Темы", set_log: "Журнал событий",
    set_lang: "Язык интерфейса", set_keys: "Горячие клавиши", set_about: "О программе", set_data: "Экспорт и импорт", set_data_desc: "Структура (категории и паки) без приложений и картинок — для переноса на другую флешку.",
    open_log: "Открыть журнал событий", open_log_desc: "Полная история запусков, копирований и удалений.",
    key_search: "Фокус на поиск", key_close: "Закрыть верхнее окно",
    rebind: "Сменить", binding: "Нажмите комбинацию…",
    about_desc: "Портативный лаунчер инженерных утилит для USB-накопителя.",
    about_stack: "Tauri 2 · React · TypeScript · Tailwind CSS",
    // Добавление/редактирование приложения
    add_app_title: "Добавить приложение", edit_app: "Редактировать",
    app_name: "Название", source: "Источник", file: "Файл", folder_src: "Папка",
    source_empty: "Файл или папка не выбраны", pick_icon: "Выбрать картинку", change_icon: "Сменить значок", remove_icon: "Убрать значок",
    category: "Категория", description: "Описание",
    run_as_admin: "Запуск от админа", protect_delete: "Защита от удаления",
    copying: "Копирование...", copying_files: "Копирование файлов на флешку...",
    // Пустое состояние
    no_apps: "Нет приложений", no_apps_hint: "Нажмите «Добавить», чтобы начать",
    // Пак модалка
    new_pack: "Новый пак", edit_pack: "Редактировать пак", pack_name: "Название пака",
     parent_pack: "Родительский пак",
    pack_image: "Изображение пака", change_image: "Сменить изображение", remove_image: "Убрать изображение",
    cats_in_pack: "Категории в паке", no_cats_yet: "Категорий пока нет",
    add_cat_btn: "Добавить категорию", create: "Создать",
    add_app: "Добавить приложение", no_cats: "Категорий пока нет — сначала создайте категорию",
    group_base: "Стандартные", group_styles: "Стили",
    enter_name: "Введите название!", select_source: "Выберите файл или папку!", select_category: "Выберите категорию!",
    not_selected: "Ничего не выбрано", hotkey_off: "Отключить",
    replace_source: "Заменить файл или папку", source_keep: "Не выбрано — текущий источник останется:",
    replace_hint: "При замене старое содержимое папки приложения удаляется",
    enter_pack_name: "Введите название пака!",
    pack_empty_hint: "Новый пак создаётся пустым. Категории добавляются позже кнопкой «+» в сайдбаре.",
    export_structure: "Экспорт структуры", import_structure: "Импорт структуры",
    export_hint: "Файл структуры: категории и паки, без приложений и картинок",
    export_done: "Структура сохранена в файл", import_done: "Структура импортирована", import_fail: "Ошибка импорта структуры",
  },
  en: {
    search: "Search...", add: "Add", logs: "Logs", settings: "Settings",
    toggle_sidebar: "Toggle sidebar",
    filter_all: "All", filter_fav: "★ Favorites", filter_desc: "With description",
    all_apps: "All apps", categories_head: "Pack categories", new_category: "New category",
    allCats: "All categories", packsTitle: "Pack manager",
    packsSub: "A pack is a set of categories. Pick a pack or create your own.",
    newPack: "New pack", standardBtn: "Load standard set (13 categories)",
    active: "Active", catsShort: "cats", appsShort: "apps",
    delete_category: "Delete category", rename_category: "Rename category",
    about: "About:", launch: "Launch", admin_launch: "Run as administrator",
    no_description: "No description", not_found: "⚠ Not found", folder: "Folder",
    protected: "Protected", to_fav: "Favorite", edit: "Edit", delete: "Delete",
    del_app_title: "Delete app?",
    del_with_files: "Delete with files", del_with_files_desc: "Folder on the drive will be removed permanently",
    del_only_list: "Remove from list only", del_only_list_desc: "Files stay on the drive",
    del_pack_title: "Delete pack?",
    del_pack_desc: "Its categories, apps and files on the drive will be deleted.",
    del_pack_btn: "Delete all contents",
    del_cat_title: "Delete category?",
    del_cat_with: "Delete with apps", del_cat_with_desc: "Apps in this category will be deleted with files",
    del_cat_only: "Category only", del_cat_only_desc: "Apps will stay in the pool",
    rename_title: "Rename category", name: "Name", icon: "Icon", color: "Color",
    save: "Save", cancel: "Cancel", close: "Close",
    set_title: "Settings", set_themes: "Themes", set_log: "Event log",
    set_lang: "Interface language", set_keys: "Hotkeys", set_about: "About", set_data: "Export & Import", set_data_desc: "Structure (categories and packs) without apps and images — for transferring to another drive.",
    open_log: "Open event log", open_log_desc: "Full history of launches, copies and deletions.",
    key_search: "Focus search", key_close: "Close top window",
    rebind: "Change", binding: "Press keys…",
    about_desc: "Portable launcher of engineering tools for USB drives.",
    about_stack: "Tauri 2 · React · TypeScript · Tailwind CSS",
    add_app_title: "Add app", edit_app: "Edit",
    app_name: "Name", source: "Source", file: "File", folder_src: "Folder",
    source_empty: "No file or folder selected", pick_icon: "Pick icon", change_icon: "Change icon", remove_icon: "Remove icon",
    category: "Category", description: "Description",
    run_as_admin: "Run as admin", protect_delete: "Protect from deletion",
    copying: "Copying...", copying_files: "Copying files to drive...",
    no_apps: "No apps", no_apps_hint: "Click Add to get started",
    new_pack: "New pack", edit_pack: "Edit pack", pack_name: "Pack name",
     parent_pack: "Parent pack",
    pack_image: "Pack image", change_image: "Change image", remove_image: "Remove image",
    cats_in_pack: "Categories in pack", no_cats_yet: "No categories yet",
    add_cat_btn: "Add category", create: "Create",
    add_app: "Add app", no_cats: "No categories yet — create one first",
    group_base: "Standard", group_styles: "Styles",
    enter_name: "Enter a name!", select_source: "Select a file or folder!", select_category: "Select a category!",
    not_selected: "Nothing selected", hotkey_off: "Off",
    replace_source: "Replace file or folder", source_keep: "Not selected — current source stays:",
    replace_hint: "Replacing deletes the old contents of the app folder",
    enter_pack_name: "Enter a pack name!",
    pack_empty_hint: "New packs start empty. Add categories later via the «+» button in the sidebar.",
    export_structure: "Export structure", import_structure: "Import structure",
    export_hint: "Structure file: categories and packs, without apps and images",
    export_done: "Structure saved to file", import_done: "Structure imported", import_fail: "Structure import failed",
  },
};

export const tr = (lang: Lang, key: string): string => DICT[lang]?.[key] ?? DICT.ru[key] ?? key;
```

### src/data/themes.ts (27 lines, 1.9 KB)
```
export interface ThemeMeta {
  id: string;
  ru: string;
  en: string;
  preview: [string, string];
  group: "base" | "style";
}

export const THEMES: ThemeMeta[] = [
  // — Стандартные —
  { id: "light", ru: "Светлая", en: "Light", preview: ["#f8fafc", "#cbd5e1"], group: "base" },
  { id: "dark", ru: "Тёмная", en: "Dark", preview: ["#475569", "#0f172a"], group: "base" },
  { id: "violet", ru: "Фиолет", en: "Violet", preview: ["#7c3aed", "#c026d3"], group: "base" },
  { id: "matrix", ru: "Матрица", en: "Matrix", preview: ["#16a34a", "#65a30d"], group: "base" },
  { id: "sunset", ru: "Закат", en: "Sunset", preview: ["#ea580c", "#db2777"], group: "base" },
  { id: "ocean", ru: "Океан", en: "Ocean", preview: ["#2563eb", "#4f46e5"], group: "base" },
  // — Стили —
  { id: "float", ru: "Плавающая", en: "Floating", preview: ["#a855f7", "#22d3ee"], group: "style" },
  { id: "space", ru: "Космическая тишина", en: "Space Silence", preview: ["#0f111a", "#6c5ce7"], group: "style" },
  { id: "coffee", ru: "Утренний кофе", en: "Morning Coffee", preview: ["#fff8e1", "#a67b5b"], group: "style" },
  { id: "glass", ru: "Техно-стекло", en: "Tech Glass", preview: ["#ffffff", "#2563eb"], group: "style" },
  { id: "nature", ru: "Природные слои", en: "Nature Layers", preview: ["#e0f7fa", "#4caf50"], group: "style" },
  { id: "graphite", ru: "Графитовый блокнот", en: "Graphite Notebook", preview: ["#1e1e1e", "#ffd700"], group: "style" },
  { id: "retro", ru: "Ретро-волны", en: "Retro Waves", preview: ["#ffe5b4", "#9d4ed8"], group: "style" },
  { id: "mosaic", ru: "Геометрическая мозаика", en: "Geo Mosaic", preview: ["#f6f4fb", "#e11d48"], group: "style" },
  { id: "paper", ru: "Бумажные карточки", en: "Paper Cards", preview: ["#ffffff", "#ef6c00"], group: "style" },
];
```

### src/data/categories.ts (133 lines, 9.5 KB)
```
import { CategoryItem } from "../types";

export const DEFAULT_CATEGORIES: CategoryItem[] = [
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

export const COLOR_OPTIONS = [
  { value: "blue", label: "Синий" }, { value: "indigo", label: "Индиго" },
  { value: "pink", label: "Розовый" }, { value: "purple", label: "Фиолетовый" },
  { value: "red", label: "Красный" }, { value: "cyan", label: "Голубой" },
  { value: "orange", label: "Оранжевый" }, { value: "green", label: "Зелёный" },
  { value: "teal", label: "Бирюзовый" }, { value: "yellow", label: "Жёлтый" },
  { value: "slate", label: "Серый" }, { value: "emerald", label: "Изумрудный" },
  { value: "rose", label: "Алый" },
  { value: "gradient-cyan", label: "🌊 Бирюза" }, { value: "gradient-purple", label: "🔮 Фиолет" },
  { value: "gradient-orange", label: "🔥 Огонь" }, { value: "gradient-green", label: "🌿 Лес" },
  { value: "gradient-blue", label: "💎 Океан" }, { value: "gradient-sunset", label: "🌅 Закат" },
  { value: "gradient-ocean", label: "🌊 Море" }, { value: "gradient-fire", label: "🔥 Пламя" },
  { value: "gradient-forest", label: "🌲 Лес" }, { value: "gradient-royal", label: "👑 Королевский" },
];

export const ICON_OPTIONS = [
  { value: "Globe", label: "Глобус" }, { value: "MessageSquare", label: "Сообщение" },
  { value: "Play", label: "Play" }, { value: "Video", label: "Видео" },
  { value: "Gamepad2", label: "Геймпад" }, { value: "Monitor", label: "Монитор" },
  { value: "Network", label: "Сеть" }, { value: "Cpu", label: "CPU" },
  { value: "Boxes", label: "Коробки" }, { value: "Wrench", label: "Ключ" },
  { value: "Disc", label: "Диск" }, { value: "Activity", label: "Активность" },
  { value: "Flame", label: "Пламя" }, { value: "Folder", label: "Папка" },
  { value: "Shield", label: "Щит" }, { value: "Database", label: "База данных" },
  { value: "Terminal", label: "Терминал" }, { value: "Code", label: "Код" },
  { value: "Zap", label: "Молния" }, { value: "Lock", label: "Замок" },
  { value: "Key", label: "Ключ" }, { value: "Cloud", label: "Облако" },
  { value: "Server", label: "Сервер" }, { value: "HardDrive", label: "Диск" },
  { value: "Usb", label: "USB" }, { value: "Wifi", label: "WiFi" },
  { value: "Bluetooth", label: "Bluetooth" }, { value: "Camera", label: "Камера" },
  { value: "Music", label: "Музыка" }, { value: "Image", label: "Изображение" },
  { value: "FileText", label: "Документ" }, { value: "Settings", label: "Настройки" },
  { value: "Tool", label: "Инструмент" }, { value: "Cog", label: "Шестерня" },
  { value: "Package", label: "Пакет" }, { value: "Download", label: "Загрузка" },
  { value: "Upload", label: "Выгрузка" }, { value: "Archive", label: "Архив" },
  { value: "GitBranch", label: "Git" }, { value: "Bug", label: "Баг" },
  { value: "TestTube", label: "Тест" }, { value: "Microscope", label: "Микроскоп" },
  { value: "Rocket", label: "Ракета" }, { value: "Star", label: "Звезда" },
  { value: "Heart", label: "Сердце" }, { value: "Eye", label: "Глаз" },
  { value: "Brain", label: "Мозг" }, { value: "MemoryStick", label: "RAM" },
  { value: "Battery", label: "Батарея" }, { value: "Power", label: "Питание" },
  { value: "Plug", label: "Розетка" }, { value: "Cable", label: "Кабель" },
  { value: "Ethernet", label: "Ethernet" }, { value: "Fingerprint", label: "Отпечаток" },
  { value: "Scan", label: "Скан" }, { value: "Barcode", label: "Штрих-код" },
  { value: "QrCode", label: "QR-код" }, { value: "Film", label: "Плёнка" },
  { value: "Radio", label: "Радио" }, { value: "Tv", label: "ТВ" },
  { value: "Smartphone", label: "Смартфон" }, { value: "Tablet", label: "Планшет" },
  { value: "Laptop", label: "Ноутбук" }, { value: "Printer", label: "Принтер" },
  { value: "Scanner", label: "Сканер" },
];

export const COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  pink: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  green: "bg-green-500/10 text-green-400 border-green-500/20",
  teal: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  slate: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  "gradient-cyan": "bg-gradient-to-r from-cyan-500/20 to-teal-500/20 text-cyan-400 border-cyan-500/30",
  "gradient-purple": "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
  "gradient-orange": "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border-orange-500/30",
  "gradient-green": "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30",
  "gradient-blue": "bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30",
  "gradient-sunset": "bg-gradient-to-r from-orange-500/20 via-pink-500/20 to-purple-500/20 text-orange-400 border-orange-500/30",
  "gradient-ocean": "bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-teal-500/20 text-cyan-400 border-cyan-500/30",
  "gradient-fire": "bg-gradient-to-r from-red-500/20 via-orange-500/20 to-yellow-500/20 text-red-400 border-red-500/30",
  "gradient-forest": "bg-gradient-to-r from-green-500/20 via-teal-500/20 to-emerald-500/20 text-green-400 border-green-500/30",
  "gradient-royal": "bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
};

export const ICON_TEXT_COLOR: Record<string, string> = {
  blue: "text-blue-400", indigo: "text-indigo-400", pink: "text-pink-400",
  purple: "text-purple-400", red: "text-red-400", cyan: "text-cyan-400",
  orange: "text-orange-400", green: "text-green-400", teal: "text-teal-400",
  yellow: "text-yellow-400", slate: "text-slate-400", emerald: "text-emerald-400",
  rose: "text-rose-400", "gradient-cyan": "text-cyan-400",
  "gradient-purple": "text-purple-400", "gradient-orange": "text-orange-400",
  "gradient-green": "text-green-400", "gradient-blue": "text-blue-400",
  "gradient-sunset": "text-orange-400", "gradient-ocean": "text-cyan-400",
  "gradient-fire": "text-red-400", "gradient-forest": "text-green-400",
  "gradient-royal": "text-purple-400",
};

export const DOT_COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-500", indigo: "bg-indigo-500", pink: "bg-pink-500",
  purple: "bg-purple-500", red: "bg-red-500", cyan: "bg-cyan-500",
  orange: "bg-orange-500", green: "bg-green-500", teal: "bg-teal-500",
  yellow: "bg-yellow-500", slate: "bg-slate-500", emerald: "bg-emerald-500",
  rose: "bg-rose-500", "gradient-cyan": "bg-gradient-to-r from-cyan-500 to-teal-500",
  "gradient-purple": "bg-gradient-to-r from-purple-500 to-pink-500",
  "gradient-orange": "bg-gradient-to-r from-orange-500 to-red-500",
  "gradient-green": "bg-gradient-to-r from-green-500 to-emerald-500",
  "gradient-blue": "bg-gradient-to-r from-blue-500 to-indigo-500",
  "gradient-sunset": "bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500",
  "gradient-ocean": "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500",
  "gradient-fire": "bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500",
  "gradient-forest": "bg-gradient-to-r from-green-500 via-teal-500 to-emerald-500",
  "gradient-royal": "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500",
};

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}

```

### src/data/hotkeys.ts (15 lines, 0.7 KB)
```
// Комбинация из ФИЗИЧЕСКОГО кода клавиши — не зависит от раскладки
export function comboOf(e: KeyboardEvent): string | null {
  if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.altKey) parts.push("Alt");
  if (e.shiftKey) parts.push("Shift");
  let k: string;
  if (/^Key[A-Z]$/.test(e.code)) k = e.code.slice(3);          // KeyK -> K
  else if (/^Digit[0-9]$/.test(e.code)) k = e.code.slice(5);   // Digit1 -> 1
  else if (e.code === "Space") k = "Space";
  else k = e.key;                                               // Escape, F1-F12, Enter...
  parts.push(k);
  return parts.join("+");
}
```

### src/components/Sidebar.tsx (210 lines, 12.1 KB)
```
import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { Plus, X, LucideIcon, Trash2, FolderOpen, AlertTriangle, Boxes, Edit3, ChevronLeft, ChevronRight } from "lucide-react";
import { ICON_TEXT_COLOR } from "../data/categories";
import { ALL_PACK_ID } from "../types";
import { tr } from "../data/i18n";
import * as LucideIcons from "lucide-react";
import { Logo } from "./Logo";
import { IconPicker } from "./IconPicker";
import { ColorPicker } from "./ColorPicker";

const getIcon = (name: string): LucideIcon | null => (LucideIcons as any)[name] || null;

interface Props {
  onAddCategory: () => void;
  onHome: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<Props> = ({ onAddCategory, onHome, collapsed, onToggleCollapse }) => {
  const { activeCategory, setActiveCategory, apps, packs, activePackId, visibleCategories, removeCategory, updateCategory, language } = useAppStore();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [renameTarget, setRenameTarget] = useState<{ id: string; title: string } | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameIcon, setRenameIcon] = useState("Folder");
  const [renameColor, setRenameColor] = useState("blue");
  const cats = visibleCategories();
  const activePack = packs.find((p) => p.id === activePackId);
  const count = (id: string) => apps.filter((a) => a.category === id).length;
  const t = (k: string) => tr(language, k);
  const canAdd = activePackId !== ALL_PACK_ID;

  return (
    <aside className={`${collapsed ? "w-16" : "w-80"} bg-slate-950/60 border-r border-slate-800/60 flex flex-col shrink-0 transition-all duration-200`}>
      <div className={`border-b border-slate-800/60 ${collapsed ? "p-3 flex justify-center" : "p-4"}`}>
        {collapsed ? (
          <button onClick={onToggleCollapse} title={t("toggle_sidebar")} className="w-9 h-9 flex items-center justify-center rounded-lg bg-slate-800/40 hover:bg-slate-800/70 text-slate-400 hover:text-cyan-300 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1"><Logo /></div>
            <button onClick={onToggleCollapse} title={t("toggle_sidebar")} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-800/70 text-slate-500 hover:text-cyan-300 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="px-4 pb-3 pt-3 border-b border-slate-800/60">
          <button onClick={onHome} title={t("packsTitle")} className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800/40 hover:bg-slate-800/70 border border-slate-700/40 text-xs text-slate-400 hover:text-cyan-200 transition-all">
            <Boxes className="w-3.5 h-3.5 shrink-0 text-cyan-400" />
            <span className="truncate">{activePackId === ALL_PACK_ID ? t("allCats") : activePack?.title ?? "—"}</span>
          </button>
        </div>
      )}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        {collapsed ? (
          <>
            {canAdd && (
              <button onClick={onAddCategory} title={t("new_category")} className="w-10 h-10 mx-auto flex items-center justify-center rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 text-slate-300 hover:text-white transition-colors mb-1">
                <Plus className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <div className="pt-1 pb-1.5 px-3 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-slate-600 font-semibold">{t("categories_head")}</span>
            {canAdd && (
              <button onClick={onAddCategory} title={t("new_category")} className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 text-slate-400 hover:text-white transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {cats.map((cat) => {
          const Icon = getIcon(cat.icon);
          const isActive = activeCategory === cat.id;
          const n = count(cat.id);
          const iconColor = ICON_TEXT_COLOR[cat.color] ?? "text-slate-400";
          return (
            <div key={cat.id} className={`group flex items-center min-w-0 ${collapsed ? "justify-center" : ""}`}>
              <button
                onClick={() => setActiveCategory(isActive ? "all" : cat.id)}
                title={collapsed ? cat.title : undefined}
                className={`flex items-center gap-2.5 rounded-lg text-sm transition-all ${
                  collapsed ? "w-10 h-10 justify-center mx-auto" : "flex-1 min-w-0 px-3 py-2"
                } ${
                  isActive
                    ? "bg-slate-800/80 text-white"
                    : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                }`}
              >
                <span className={`${collapsed ? "w-6 h-6" : "w-4 h-4"} flex items-center justify-center shrink-0 text-[11px] font-bold ${iconColor}`}>
  {cat.imagePath ? (
    <img src={cat.imagePath} alt="" className="w-full h-full rounded object-cover" />
  ) : Icon ? (
    <Icon className={`${collapsed ? "w-5 h-5" : "w-4 h-4"}`} strokeWidth={2.2} />
  ) : (
    cat.title.charAt(0).toUpperCase()
  )}
</span>
                {!collapsed && (
                  <>
                    <span className="tb-name truncate min-w-0 flex-1 text-left">{cat.title}</span>
                    {n > 0 && (
                      <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-md shrink-0 ${isActive ? "bg-slate-700 text-slate-300" : "bg-slate-800/60 text-slate-500"}`}>
                        {n}
                      </span>
                    )}
                  </>
                )}
              </button>
              {!collapsed && (
                <>
                  <button
                    onClick={() => { setRenameTarget({ id: cat.id, title: cat.title }); setRenameValue(cat.title); setRenameIcon(cat.icon); setRenameColor(cat.color); }}
                    className="w-7 shrink-0 flex items-center justify-center text-slate-600 hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
                    title={t("rename_category")}
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ id: cat.id, title: cat.title })}
                    className="w-7 shrink-0 flex items-center justify-center text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    title={t("delete_category")}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          );
        })}
      </nav>
      {!collapsed && (
        <div className="px-4 py-3 border-t border-slate-800/60 text-[10px] text-slate-600">
          ToolBox v2.19 · Packs Edition
        </div>
      )}
      {renameTarget && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 1000 }}>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl" style={{ zIndex: 1001 }}>
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="text-lg font-semibold">{t("rename_title")}</h2>
              <button onClick={() => setRenameTarget(null)} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("name")}</label>
                <input type="text" value={renameValue} maxLength={24} autoFocus onChange={(e) => setRenameValue(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
                <p className="text-[10px] text-slate-500 mt-1 text-right">{renameValue.length}/24</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("icon")}</label>
                <IconPicker value={renameIcon} onChange={setRenameIcon} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("color")}</label>
                <ColorPicker value={renameColor} onChange={setRenameColor} />
              </div>
            </div>
            <div className="flex gap-2 p-5 border-t border-slate-800">
              <button onClick={() => setRenameTarget(null)} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl">{t("cancel")}</button>
              <button
                onClick={() => { if (renameValue.trim()) { updateCategory(renameTarget.id, { title: renameValue.trim(), icon: renameIcon, color: renameColor }); setRenameTarget(null); } }}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl font-medium shadow-lg shadow-cyan-600/20"
              >
                {t("save")}
              </button>
            </div>
          </div>
        </div>
      )}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 1000 }}>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl" style={{ zIndex: 1001 }}>
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <h2 className="text-lg font-semibold">{t("del_cat_title")}</h2>
              </div>
              <button onClick={() => setDeleteTarget(null)} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5">
              <p className="text-sm text-slate-300">«<span className="font-semibold text-white">{deleteTarget.title}</span>» — <span className="text-cyan-300 font-semibold">{count(deleteTarget.id)}</span> {t("appsShort")}</p>
            </div>
            <div className="flex flex-col gap-2 px-5 pb-5">
              <button onClick={() => { removeCategory(deleteTarget.id, true); setDeleteTarget(null); }} className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-left">
                <Trash2 className="w-5 h-5 text-red-400 shrink-0" />
                <div><p className="font-semibold text-red-300">{t("del_cat_with")}</p><p className="text-xs text-slate-400 mt-0.5">{t("del_cat_with_desc")}</p></div>
              </button>
              <button onClick={() => { removeCategory(deleteTarget.id, false); setDeleteTarget(null); }} className="w-full flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-xl text-left">
                <FolderOpen className="w-5 h-5 text-cyan-400 shrink-0" />
                <div><p className="font-semibold text-slate-200">{t("del_cat_only")}</p><p className="text-xs text-slate-400 mt-0.5">{t("del_cat_only_desc")}</p></div>
              </button>
            </div>
            <div className="p-5 border-t border-slate-800">
              <button onClick={() => setDeleteTarget(null)} className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">{t("cancel")}</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

```

### src/components/AppCard.tsx (108 lines, 7.1 KB)
```
import { useState } from "react";
import { createPortal } from "react-dom";
import { AppItem } from "../types";
import { useAppStore } from "../store/useAppStore";
import { Trash2, Edit3, Info, Star, Shield, FolderOpen, X, AlertTriangle } from "lucide-react";
import { COLOR_MAP, ICON_TEXT_COLOR, formatFileSize } from "../data/categories";
import { tr } from "../data/i18n";
import * as LucideIcons from "lucide-react";

interface Props { app: AppItem; onEdit: () => void; onInfo: () => void; }

export const AppCard: React.FC<Props> = ({ app, onEdit, onInfo }) => {
  const { launchApp, removeApp, categories, tileSize, toggleFavorite, language } = useAppStore();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const t = (k: string) => tr(language, k);
  const cat = categories.find((c) => c.id === app.category);
  const colorClass = COLOR_MAP[cat?.color ?? "blue"] ?? COLOR_MAP.blue;
  const iconTextColor = ICON_TEXT_COLOR[cat?.color ?? "blue"] ?? "text-slate-400";
  const Icon = (LucideIcons as any)[cat?.icon ?? "Folder"] || (LucideIcons as any).Folder;
  const isFolder = app.relativePath.endsWith("/");

  const iconContainerSize = { md: "w-[75%] h-[65%]", lg: "w-[80%] h-[70%]", xl: "w-[85%] h-[75%]" }[tileSize] ?? "w-[75%] h-[65%]";
  const iconInnerSize = { md: "w-8 h-8", lg: "w-10 h-10", xl: "w-12 h-12" }[tileSize] ?? "w-8 h-8";
  const labelSize = { md: "text-xs", lg: "text-sm", xl: "text-base" }[tileSize] ?? "text-xs";

  return (
    <div
      className={`group relative aspect-square flex flex-col items-center justify-center p-2 bg-slate-900/50 border rounded-2xl cursor-pointer overflow-hidden backdrop-blur-sm transition-all duration-200 ${
        app.isBroken
          ? "border-red-500/40 bg-red-950/20 hover:border-red-500/60"
          : "border-slate-800 hover:bg-slate-800/60 hover:border-cyan-500/40 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/10"
      }`}
      onClick={() => !app.isBroken && launchApp(app)}
      role="button"
      aria-label={`${isFolder ? t("folder") : t("launch")} ${app.name}`}
    >
      <div className={`relative ${iconContainerSize} flex items-center justify-center rounded-xl overflow-hidden border ${colorClass} bg-slate-950/60 mb-1.5 transition-transform group-hover:scale-105`}>
        {app.iconPath ? (
          <img src={app.iconPath} alt="" className="w-full h-full object-cover" />
        ) : Icon ? (
          <Icon className={`${iconInnerSize} ${iconTextColor}`} strokeWidth={2} />
        ) : (
          <span className={`font-bold ${iconTextColor} text-lg`}>{app.name.charAt(0).toUpperCase()}</span>
        )}
      </div>
      <h3 className={`tb-name font-semibold text-center w-full px-1 leading-tight line-clamp-2 ${labelSize} ${app.isBroken ? "text-red-300" : "text-slate-200"}`}>{app.name}</h3>
      <p className={`text-[8px] mt-0.5 ${app.isBroken ? "text-red-400" : "text-slate-500"}`}>
        {app.isBroken ? t("not_found") : isFolder ? t("folder") : formatFileSize(app.fileSize || 0)}
      </p>
      <div className="absolute top-1.5 left-1.5 flex gap-1">
        {app.isFavorite && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 drop-shadow" />}
        {app.runAsAdmin && <Shield className="w-3 h-3 text-orange-400 drop-shadow" />}
        {isFolder && !app.isBroken && <FolderOpen className="w-3 h-3 text-cyan-400 drop-shadow" />}
      </div>
      <div className="absolute top-1.5 right-1.5 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {app.description && !app.isBroken && (
          <button onClick={(e) => { e.stopPropagation(); onInfo(); }} className="p-1 bg-slate-950/80 hover:bg-cyan-500/30 text-cyan-300 rounded-md backdrop-blur-sm" title={t("about")}>
            <Info className="w-3 h-3" />
          </button>
        )}
        <button onClick={(e) => { e.stopPropagation(); toggleFavorite(app.id); }} className={`p-1 bg-slate-950/80 rounded-md backdrop-blur-sm ${app.isFavorite ? "text-yellow-300" : "text-slate-400 hover:text-yellow-300"}`} title={t("to_fav")}>
          <Star className="w-3 h-3" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="p-1 bg-slate-950/80 hover:bg-blue-500/30 text-blue-300 rounded-md backdrop-blur-sm" title={t("edit")}>
          <Edit3 className="w-3 h-3" />
        </button>
        {!app.isCritical ? (
          <button onClick={(e) => { e.stopPropagation(); setDeleteOpen(true); }} className="p-1 bg-slate-950/80 hover:bg-red-500/30 text-red-300 rounded-md backdrop-blur-sm" title={t("delete")}>
            <Trash2 className="w-3 h-3" />
          </button>
        ) : (
          <span className="p-1 text-yellow-500/60 text-[9px]" title={t("protected")}>🔒</span>
        )}
      </div>

      {deleteOpen && createPortal(
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 1000 }} onClick={(e) => e.stopPropagation()}>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <h2 className="text-lg font-semibold">{t("del_app_title")}</h2>
              </div>
              <button onClick={() => setDeleteOpen(false)} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5"><p className="text-sm text-slate-300">«<span className="font-semibold text-white">{app.name}</span>»</p></div>
            <div className="flex flex-col gap-2 px-5 pb-5">
              <button onClick={() => { setDeleteOpen(false); removeApp(app.id, true); }} className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-left transition-colors">
                <Trash2 className="w-5 h-5 text-red-400 shrink-0" />
                <div><p className="font-semibold text-red-300">{t("del_with_files")}</p><p className="text-xs text-slate-400 mt-0.5">{t("del_with_files_desc")}</p></div>
              </button>
              <button onClick={() => { setDeleteOpen(false); removeApp(app.id, false); }} className="w-full flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-xl text-left transition-colors">
                <X className="w-5 h-5 text-cyan-400 shrink-0" />
                <div><p className="font-semibold text-slate-200">{t("del_only_list")}</p><p className="text-xs text-slate-400 mt-0.5">{t("del_only_list_desc")}</p></div>
              </button>
            </div>
            <div className="p-5 border-t border-slate-800">
              <button onClick={() => setDeleteOpen(false)} className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">{t("cancel")}</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
```

### src/components/AppGrid.tsx (69 lines, 2.5 KB)
```
import { AppItem, FilterBy } from "../types";
import { AppCard } from "./AppCard";
import { Package } from "lucide-react";
import { useAppStore } from "../store/useAppStore";
import { tr } from "../data/i18n";

interface Props {
  apps: AppItem[];
  activeCategory: string | "all";
  searchQuery: string;
  filterBy: FilterBy;
  onEdit: (app: AppItem) => void;
  onInfo: (app: AppItem) => void;
}

// Минимальный размер плитки в пикселях для каждого режима.
// Grid автоматически подбирает количество колонок под ширину окна.
const MIN_TILE_PX: Record<string, number> = {
  md: 150,
  lg: 190,
  xl: 240,
};

export const AppGrid: React.FC<Props> = ({ apps, activeCategory, searchQuery, filterBy, onEdit, onInfo }) => {
  const { tileSize, visibleCategories, language } = useAppStore();
  const t = (k: string) => tr(language, k);
  const visibleCatIds = new Set(visibleCategories().map((c) => c.id));

  let filtered = apps.filter((app) => {
    const inPack = visibleCatIds.has(app.category);
    const matchCat = activeCategory === "all" ? inPack : inPack && app.category === activeCategory;
    const matchSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter = filterBy === "all" ||
      (filterBy === "favorites" && app.isFavorite) ||
      (filterBy === "withDescription" && app.description);
    return matchCat && matchSearch && matchFilter;
  });

  filtered.sort((a, b) => {
    if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
    return a.name.localeCompare(b.name, language === "ru" ? "ru" : "en");
  });

  const minPx = MIN_TILE_PX[tileSize] ?? 150;

  if (filtered.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
        <Package className="w-14 h-14 mb-4 opacity-30" />
        <p className="text-lg font-medium">{t("no_apps")}</p>
        <p className="text-sm mt-1">{t("no_apps_hint")}</p>
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-y-auto pr-1">
      <div
        className="grid gap-2.5 auto-rows-fr"
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minPx}px, 1fr))` }}
      >
        {filtered.map((app, idx) => (
          <div key={app.id} className="animate-fade-in-up" style={{ animationDelay: `${Math.min(idx * 25, 400)}ms` }}>
            <AppCard app={app} onEdit={() => onEdit(app)} onInfo={() => onInfo(app)} />
          </div>
        ))}
      </div>
    </div>
  );
};
```

### src/components/AppInfoModal.tsx (75 lines, 4.0 KB)
```
import { AppItem } from "../types";
import { useAppStore } from "../store/useAppStore";
import { X, Play, Shield } from "lucide-react";
import { COLOR_MAP, ICON_TEXT_COLOR } from "../data/categories";
import { invoke } from "@tauri-apps/api/core";
import { tr } from "../data/i18n";
import * as LucideIcons from "lucide-react";

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

interface Props { app: AppItem; onClose: () => void; }

export const AppInfoModal: React.FC<Props> = ({ app, onClose }) => {
  const { categories, launchApp, language } = useAppStore();
  const t = (k: string) => tr(language, k);
  const cat = categories.find((c) => c.id === app.category);
  const colorClass = COLOR_MAP[cat?.color ?? "blue"] ?? COLOR_MAP.blue;
  const iconTextColor = ICON_TEXT_COLOR[cat?.color ?? "blue"] ?? "text-slate-400";
  const Icon = (LucideIcons as any)[cat?.icon ?? "Folder"] || (LucideIcons as any).Folder;

  const openUrl = async (url: string) => {
    try { await invoke("open_url", { url }); } catch (e) { console.error(e); }
  };

  const renderDesc = (text: string) => {
    const parts = text.split(URL_REGEX);
    return parts.map((part, i) =>
      /^https?:\/\//.test(part) ? (
        <a key={i} href={part} onClick={(e) => { e.preventDefault(); openUrl(part); }} className="text-cyan-400 underline hover:text-cyan-300 cursor-pointer break-all">{part}</a>
      ) : (<span key={i}>{part}</span>)
    );
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">{t("about")} {app.name}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg" aria-label={t("close")}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-20 h-20 rounded-xl flex items-center justify-center overflow-hidden border shadow-xl ${colorClass} bg-slate-950/40 shrink-0`}>
              {app.iconPath ? <img src={app.iconPath} alt="" className="w-full h-full object-cover" /> : Icon ? <Icon className={`w-10 h-10 ${iconTextColor}`} /> : <span className={`text-3xl font-bold ${iconTextColor}`}>{app.name.charAt(0).toUpperCase()}</span>}
            </div>
            <div className="min-w-0">
              <h3 className="text-2xl font-bold break-words">{app.name}</h3>
              <p className="text-sm text-slate-400 mt-1">{cat?.title ?? "—"}</p>
              {app.runAsAdmin && (
                <p className="flex items-center gap-1.5 text-xs text-orange-400 mt-1">
                  <Shield className="w-3.5 h-3.5" /> {t("admin_launch")}
                </p>
              )}
            </div>
          </div>
          {app.description ? (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 max-h-96 overflow-y-auto">
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap break-words">{renderDesc(app.description)}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">{t("no_description")}</p>
          )}
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">{t("close")}</button>
          <button onClick={() => { launchApp(app); onClose(); }} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl font-medium shadow-lg shadow-cyan-600/20">
            <Play className="w-4 h-4" /> {t("launch")}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/AddAppModal.tsx (173 lines, 8.7 KB)
```
import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { X, FolderOpen, Folder, Image as ImageIcon, Shield, AlertTriangle } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { Select } from "./ui/Select";
import { tr } from "../data/i18n";

interface Props { onClose: () => void; }

export const AddAppModal: React.FC<Props> = ({ onClose }) => {
  const { addApp, isCopying, visibleCategories, language, activeCategory } = useAppStore();
  const cats = visibleCategories();
  const [name, setName] = useState("");
  const [sourcePath, setSourcePath] = useState("");
  const [sourceType, setSourceType] = useState<"file" | "folder" | null>(null);
  const [category, setCategory] = useState(activeCategory !== "all" && cats.some((c) => c.id === activeCategory) ? activeCategory : "");
  const [description, setDescription] = useState("");
  const [iconPath, setIconPath] = useState("");
  const [isCritical, setIsCritical] = useState(false);
  const [runAsAdmin, setRunAsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = (k: string) => tr(language, k);

  const pickFile = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await invoke<string | null>("pick_exe_file");
      if (p) {
        setSourcePath(p);
        setSourceType("file");
        if (!name) {
          const fileName = p.split("\\").pop()?.split("/").pop()?.replace(/\.(exe|bat|cmd)$/i, "") ?? "";
          setName(fileName);
        }
      }
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const pickFolder = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await invoke<string | null>("pick_folder");
      if (p) {
        setSourcePath(p);
        setSourceType("folder");
        if (!name) {
          const folderName = p.split("\\").pop()?.split("/").pop() ?? "";
          setName(folderName);
        }
      }
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const pickIcon = async () => {
    if (busy) return;
    setBusy(true);
    try { const p = await invoke<string | null>("pick_and_copy_icon"); if (p) setIconPath(p); }
    catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const noCats = cats.length === 0;

  const handleSubmit = async () => {
    if (isSubmitting || isCopying) return;
    if (!name.trim()) { alert(t("enter_name")); return; }
    if (!sourcePath) { alert(t("select_source")); return; }
    if (!category) { alert(t("select_category")); return; }
    setIsSubmitting(true);
    try {
      await addApp(
        {
          name: name.trim(),
          relativePath: "",
          category,
          description: description.trim() || undefined,
          iconPath: iconPath || undefined,
          isCritical,
          runAsAdmin,
        },
        sourcePath
      );
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const disabled = isSubmitting || isCopying || busy || noCats;
  const cancelDisabled = isSubmitting || isCopying || busy;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
          <h2 className="text-lg font-semibold">{t("add_app")}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          {noCats && (
            <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-yellow-300 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t("no_cats")}</span>
            </div>
          )}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
              {iconPath ? <img src={iconPath} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-slate-600" />}
            </div>
            <div className="flex-1 space-y-2">
              <button onClick={pickIcon} disabled={busy} className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm disabled:opacity-50">{iconPath ? t("change_icon") : t("pick_icon")}</button>
              {iconPath && <button onClick={() => setIconPath("")} className="w-full px-3 py-1.5 text-xs text-red-400 hover:text-red-300">{t("remove_icon")}</button>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("name")}</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Winbox" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("source")}</label>
            <div className="flex gap-2">
              <button onClick={pickFile} disabled={busy} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sourceType === "file" ? "bg-cyan-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}>
                <FolderOpen className="w-4 h-4" /> {t("file")}
              </button>
              <button onClick={pickFolder} disabled={busy} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sourceType === "folder" ? "bg-cyan-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}>
                <Folder className="w-4 h-4" /> {t("folder")}
              </button>
            </div>
            {sourcePath ? (
              <p title={sourcePath} className="mt-2 text-xs font-mono text-cyan-300 bg-slate-950/60 border border-slate-800/60 rounded-lg px-3 py-2 truncate">{sourcePath}</p>
            ) : (
              <p className="mt-2 text-xs text-slate-500 px-1">{t("not_selected")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("category")} *</label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg" disabled={noCats}>
              <option value="" disabled>{t("select_category")}</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("description")}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={runAsAdmin} onChange={(e) => setRunAsAdmin(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
              <Shield className="w-4 h-4 text-orange-400" /> {t("run_as_admin")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
              {t("protect_delete")}
            </label>
          </div>
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800 sticky bottom-0 bg-slate-900">
          <button onClick={onClose} disabled={cancelDisabled} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium disabled:opacity-50">{t("cancel")}</button>
          <button onClick={handleSubmit} disabled={disabled} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl font-medium shadow-lg shadow-cyan-600/20 disabled:opacity-50 disabled:cursor-not-allowed">
            {isCopying ? t("copying") : t("add")}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/EditAppModal.tsx (150 lines, 7.9 KB)
```
import { useState } from "react";
import { AppItem } from "../types";
import { useAppStore } from "../store/useAppStore";
import { X, FolderOpen, Folder, Image as ImageIcon, Shield } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { Select } from "./ui/Select";
import { tr } from "../data/i18n";

interface Props { app: AppItem; onClose: () => void; }

export const EditAppModal: React.FC<Props> = ({ app, onClose }) => {
  const { updateApp, categories, isCopying, language } = useAppStore();
  const t = (k: string) => tr(language, k);
  const [name, setName] = useState(app.name);
  const [sourcePath, setSourcePath] = useState("");
  const [sourceType, setSourceType] = useState<"file" | "folder" | null>(null);
  const [category, setCategory] = useState(app.category);
  const [description, setDescription] = useState(app.description || "");
  const [iconPath, setIconPath] = useState(app.iconPath || "");
  const [isCritical, setIsCritical] = useState(app.isCritical || false);
  const [runAsAdmin, setRunAsAdmin] = useState(app.runAsAdmin || false);
  const [busy, setBusy] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pickFile = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await invoke<string | null>("pick_exe_file");
      if (p) { setSourcePath(p); setSourceType("file"); }
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const pickFolder = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await invoke<string | null>("pick_folder");
      if (p) { setSourcePath(p); setSourceType("folder"); }
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const pickIcon = async () => {
    if (busy) return;
    setBusy(true);
    try { const p = await invoke<string | null>("pick_and_copy_icon"); if (p) setIconPath(p); }
    catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const handleSubmit = async () => {
    if (isSubmitting || isCopying) return;
    if (!name.trim()) { alert(t("enter_name")); return; }
    setIsSubmitting(true);
    try {
      await updateApp(
        app.id,
        {
          name: name.trim(),
          category,
          description: description.trim() || undefined,
          iconPath: iconPath || undefined,
          isCritical,
          runAsAdmin,
        },
        sourcePath || undefined
      );
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const disabled = isSubmitting || isCopying || busy;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
          <h2 className="text-lg font-semibold">{t("edit_app")}: {app.name}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
              {iconPath ? <img src={iconPath} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-slate-600" />}
            </div>
            <div className="flex-1 space-y-2">
              <button onClick={pickIcon} disabled={busy} className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm disabled:opacity-50">
                {iconPath ? t("change_icon") : t("pick_icon")}
              </button>
              {iconPath && <button onClick={() => setIconPath("")} className="w-full px-3 py-1.5 text-xs text-red-400 hover:text-red-300">{t("remove_icon")}</button>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("name")}</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("replace_source")}</label>
            <div className="flex gap-2">
              <button onClick={pickFile} disabled={busy} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sourceType === "file" ? "bg-cyan-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}>
                <FolderOpen className="w-4 h-4" /> {t("file")}
              </button>
              <button onClick={pickFolder} disabled={busy} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${sourceType === "folder" ? "bg-cyan-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`}>
                <Folder className="w-4 h-4" /> {t("folder_src")}
              </button>
            </div>
            {sourcePath ? (
              <p title={sourcePath} className="mt-2 text-xs font-mono text-cyan-300 bg-slate-950/60 border border-slate-800/60 rounded-lg px-3 py-2 truncate">{sourcePath}</p>
            ) : (
              <p className="mt-2 text-xs text-slate-500 px-1">{t("source_keep")} <span className="font-mono break-all">{app.relativePath}</span></p>
            )}
            <p className="mt-1 text-[10px] text-slate-600">{t("replace_hint")}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("category")}</label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("description")}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={runAsAdmin} onChange={(e) => setRunAsAdmin(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
              <Shield className="w-4 h-4 text-orange-400" /> {t("run_as_admin")}
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
              {t("protect_delete")}
            </label>
          </div>
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800 sticky bottom-0 bg-slate-900">
          <button onClick={onClose} disabled={disabled} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium disabled:opacity-50">{t("cancel")}</button>
          <button onClick={handleSubmit} disabled={disabled} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl font-medium shadow-lg shadow-cyan-600/20 disabled:opacity-50 disabled:cursor-not-allowed">
            {isCopying ? t("copying") : t("save")}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/AddCategoryModal.tsx (51 lines, 2.6 KB)
```
import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { X } from "lucide-react";
import { IconPicker } from "./IconPicker";
import { ColorPicker } from "./ColorPicker";

interface Props { onClose: () => void; }

export const AddCategoryModal: React.FC<Props> = ({ onClose }) => {
  const { addCategory } = useAppStore();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("Folder");
  const [color, setColor] = useState("blue");

  const handleSubmit = async () => {
    if (!title.trim()) { alert("Введите название"); return; }
    await addCategory({ title: title.trim(), icon, color });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">Новая категория</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Название</label>
            <input type="text" value={title} maxLength={24} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Безопасность"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
            <p className="text-[10px] text-slate-500 mt-1 text-right">{title.length}/24</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Иконка</label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Цвет</label>
            <ColorPicker value={color} onChange={setColor} />
          </div>
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl">Отмена</button>
          <button onClick={handleSubmit} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 rounded-xl shadow-lg shadow-cyan-600/20">Создать</button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/SettingsModal.tsx (226 lines, 10.8 KB)
```
import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { X, Palette, ScrollText, Languages, Keyboard, Info, Check, Download, Upload } from "lucide-react";
import { THEMES } from "../data/themes";
import { comboOf } from "../data/hotkeys";
import { tr } from "../data/i18n";
import { invoke } from "@tauri-apps/api/core";

interface Props { onClose: () => void; onOpenLog: () => void; }

type Section = "themes" | "data" | "log" | "lang" | "keys" | "about";

export const SettingsModal: React.FC<Props> = ({ onClose, onOpenLog }) => {
  const { theme, setTheme, language, setLanguage, hotkeys, setHotkey, exportStructure, importStructure } = useAppStore();
  const [section, setSection] = useState<Section>("themes");
  const [binding, setBinding] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(null), 4000); };
  const handleExport = async () => {
    try {
      const json = exportStructure();
      const saved = await invoke<boolean>("save_text_file", { defaultName: "toolbox-structure.json", content: json });
      if (saved) flash(t("export_done"));
    } catch (e) { flash(t("import_fail") + ": " + e); }
  };
  const handleImport = async () => {
    try {
      const content = await invoke<string | null>("load_text_file");
      if (!content) return;
      const ok = await importStructure(content);
      flash(ok ? t("import_done") : t("import_fail"));
    } catch (e) { flash(t("import_fail") + ": " + e); }
  };
  const t = (k: string) => tr(language, k);

  // Захват комбинации клавиш для ребинда
  useEffect(() => {
    if (!binding) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const combo = comboOf(e);
      if (combo) {
        setHotkey(binding, combo);
        setBinding(null);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [binding, setHotkey]);

  const SECTIONS: { id: Section; icon: any; label: string }[] = [
    { id: "themes", icon: Palette, label: t("set_themes") },
    { id: "data", icon: Download, label: t("set_data") },
    { id: "log", icon: ScrollText, label: t("set_log") },
    { id: "lang", icon: Languages, label: t("set_lang") },
    { id: "keys", icon: Keyboard, label: t("set_keys") },
    { id: "about", icon: Info, label: t("set_about") },
  ];

  const KEY_ROWS: { action: string; desc: string }[] = [
    { action: "search", desc: t("key_search") },
    { action: "close", desc: t("key_close") },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">{t("set_title")}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <nav className="w-52 shrink-0 border-r border-slate-800 p-2.5 space-y-1 overflow-y-auto">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    section === s.id
                      ? "bg-slate-800/80 text-white"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-5">
            {section === "themes" && (
              <div className="space-y-6">
                {(["base", "style"] as const).map((g) => (
                  <div key={g}>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
                      {g === "base" ? t("group_base") : t("group_styles")}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {THEMES.filter((th) => th.group === g).map((th) => (
                        <button
                          key={th.id}
                          onClick={() => setTheme(th.id)}
                          className={`relative rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 ${
                            theme === th.id
                              ? "border-cyan-500/60 bg-slate-800/60"
                              : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                          }`}
                        >
                          <div
                            className="h-12 rounded-lg mb-2"
                            style={{ background: `linear-gradient(135deg, ${th.preview[0]}, ${th.preview[1]})` }}
                          />
                          <p className="text-sm font-medium leading-tight">{language === "ru" ? th.ru : th.en}</p>
                          {theme === th.id && (
                            <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center">
                              <Check className="w-3 h-3 text-cyan-300" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === "data" && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400">{t("set_data_desc")}</p>
                <div className="flex gap-2">
                  <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium transition-all">
                    <Download className="w-4 h-4" /> {t("export_structure")}
                  </button>
                  <button onClick={handleImport} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium transition-all">
                    <Upload className="w-4 h-4" /> {t("import_structure")}
                  </button>
                </div>
                {notice && <p className="text-xs text-cyan-300 animate-fade-in-up">{notice}</p>}
              </div>
            )}
            {section === "log" && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400">{t("open_log_desc")}</p>
                <button
                  onClick={() => { onClose(); onOpenLog(); }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl text-sm font-medium shadow-lg shadow-cyan-600/20"
                >
                  <ScrollText className="w-4 h-4" /> {t("open_log")}
                </button>
              </div>
            )}

            {section === "lang" && (
              <div className="flex gap-3">
                {(["ru", "en"] as const).map((lng) => (
                  <button
                    key={lng}
                    onClick={() => setLanguage(lng)}
                    className={`flex-1 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                      language === lng
                        ? "border-cyan-500/60 bg-cyan-500/10 text-cyan-200"
                        : "border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {lng === "ru" ? "🇷🇺 Русский" : "🇬🇧 English"}
                  </button>
                ))}
              </div>
            )}

            {section === "keys" && (
              <div className="space-y-2">
                {KEY_ROWS.map((row) => (
                  <div key={row.action} className="flex items-center justify-between p-3 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-sm text-slate-300">{row.desc}</span>
                    <div className="flex items-center gap-2">
                      <kbd className={`px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono ${binding === row.action ? "text-yellow-300 animate-pulse" : "text-cyan-300"}`}>
                        {binding === row.action ? t("binding") : hotkeys[row.action] || "—"}
                      </kbd>
                      <button
                        onClick={() => setBinding(binding === row.action ? null : row.action)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-colors"
                      >
                        {binding === row.action ? t("cancel") : t("rebind")}
                      </button>
                      <button
                        onClick={() => setHotkey(row.action, "")}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-red-500/20 border border-slate-700 rounded-lg text-xs text-slate-400 hover:text-red-300 transition-colors"
                        title={t("hotkey_off")}
                      >
                        {t("hotkey_off")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === "about" && (
              <div className="space-y-4 text-center py-6">
                <p className="text-3xl font-black bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</p>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Portable Command Deck</p>
                <p className="text-sm text-slate-400 max-w-sm mx-auto">{t("about_desc")}</p>
                <p className="text-xs text-slate-500">{t("about_stack")}</p>
                <p className="text-xs text-slate-600">v2.11.1</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onClose} className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/PackManager.tsx (251 lines, 13.3 KB)
```
import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { ALL_PACK_ID, CategoryPack, AppItem } from "../types";
import { Plus, LayoutGrid, Boxes, Edit3, Trash2, Check, X, AlertTriangle, ChevronLeft, ChevronRight , Settings } from "lucide-react";
import { Logo } from "./Logo";
import { tr } from "../data/i18n";

interface Props {
  onOpenPack: (id: string) => void;
  onAddPack: (parentId?: string | null) => void;
  onEditPack: (id: string) => void;
  onOpenSettings: () => void;
}

const descendantsOf = (id: string, packs: CategoryPack[]): string[] => {
  const out: string[] = [];
  const q = [id];
  while (q.length) {
    const cur = q.shift()!;
    for (const p of packs) if ((p.parentId ?? null) === cur) { out.push(p.id); q.push(p.id); }
  }
  return out;
};

const packStats = (pack: CategoryPack, packs: CategoryPack[], apps: AppItem[]) => {
  const descIds = [pack.id, ...descendantsOf(pack.id, packs)];
  const catIds = new Set<string>();
  for (const pid of descIds) packs.find((p) => p.id === pid)?.categoryIds.forEach((c) => catIds.add(c));
  const appCount = apps.filter((a) => catIds.has(a.category)).length;
  const children = packs.filter((p) => (p.parentId ?? null) === pack.id);
  return { catIds, appCount, children };
};

interface Ctx {
  packs: CategoryPack[];
  apps: AppItem[];
  activePackId: string;
  onOpenPack: (id: string) => void;
  onAddPack: (parentId?: string | null) => void;
  onEditPack: (id: string) => void;
  onDrill: (id: string) => void;
  onDelete: (id: string, title: string, cats: number, appCount: number) => void;
  t: (k: string) => string;
  L: (ru: string, en: string) => string;
}

const PackTile: React.FC<{ pack: CategoryPack; ctx: Ctx }> = ({ pack, ctx }) => {
  const { packs, apps, activePackId, onOpenPack, onAddPack, onEditPack, onDrill, onDelete, t, L } = ctx;
  const s = packStats(pack, packs, apps);
  const isActive = activePackId === pack.id;
  const hasChildren = s.children.length > 0;
  return (
    <div className="group relative min-w-0">
      <button
        onClick={() => (hasChildren ? onDrill(pack.id) : onOpenPack(pack.id))}
        className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col text-left ${
          isActive ? "border-cyan-500/60 shadow-cyan-500/10" : "border-slate-800 hover:border-cyan-500/40"
        } bg-slate-900/50`}
      >
        <div className="relative flex-1 min-h-0">
          {pack.imagePath ? (
            <img src={pack.imagePath} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800/60 to-slate-900/60">
              <Boxes className="w-12 h-12 text-teal-400 group-hover:scale-110 transition-transform" />
            </div>
          )}
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {isActive && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-medium backdrop-blur-sm">
                <Check className="w-3 h-3" /> {t("active")}
              </span>
            )}
            {hasChildren && (
              <span className="px-2 py-0.5 rounded-full bg-slate-950/70 border border-slate-700 text-slate-300 text-[10px] font-medium backdrop-blur-sm">
                {s.children.length} {L("подп.", "sub.")}
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 px-3 py-2 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent">
          <p className="font-semibold truncate text-sm flex items-center gap-1">
            <span className="truncate">{pack.title}</span>
            {hasChildren && <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
          </p>
          <p className="text-xs text-slate-400 truncate">{s.catIds.size} {t("catsShort")} · {s.appCount} {t("appsShort")}</p>
        </div>
      </button>
      <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onAddPack(pack.id)} title={L("Добавить подпак", "Add sub-pack")} className="p-1.5 bg-slate-950/80 hover:bg-cyan-500/30 text-cyan-300 rounded-md backdrop-blur-sm">
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onEditPack(pack.id)} title={t("edit")} className="p-1.5 bg-slate-950/80 hover:bg-blue-500/30 text-blue-300 rounded-md backdrop-blur-sm">
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        {!pack.isSystem && (
          <button onClick={() => onDelete(pack.id, pack.title, s.catIds.size, s.appCount)} title={t("delete")} className="p-1.5 bg-slate-950/80 hover:bg-red-500/30 text-red-300 rounded-md backdrop-blur-sm">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export const PackManager: React.FC<Props> = ({ onOpenPack, onAddPack, onEditPack, onOpenSettings }) => {
  const { packs, categories, apps, activePackId, removePackDeep, language } = useAppStore();
  const [drillPath, setDrillPath] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string; cats: number; appCount: number } | null>(null);
  const t = (k: string) => tr(language, k);
  const L = (ru: string, en: string) => (language === "ru" ? ru : en);

  // Если текущий уровень удалён — возвращаемся на корень
  useEffect(() => {
    if (drillPath.length && !packs.some((p) => p.id === drillPath[drillPath.length - 1])) setDrillPath([]);
  }, [packs, drillPath]);

  const current = drillPath.length ? packs.find((p) => p.id === drillPath[drillPath.length - 1]) ?? null : null;
  const levelPacks = current
    ? packs.filter((p) => (p.parentId ?? null) === current.id)
    : packs.filter((p) => !(p.parentId ?? null));

  const ctx: Ctx = {
    packs, apps, activePackId, onOpenPack, onAddPack, onEditPack,
    onDrill: (id) => setDrillPath((d) => [...d, id]),
    onDelete: (id, title, cats, appCount) => setDeleteTarget({ id, title, cats, appCount }),
    t, L,
  };

  return (
    <div className="h-screen overflow-y-auto bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <button
        onClick={onOpenSettings}
        title={t("settings")}
        className="fixed top-4 right-4 z-40 p-2.5 bg-slate-900/70 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-100 hover:border-slate-700 backdrop-blur-sm transition-all"
      >
        <Settings className="w-5 h-5" />
      </button>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex justify-center mb-5"><Logo /></div>
        <h2 className="text-center text-2xl font-bold mb-2">{t("packsTitle")}</h2>
        <p className="text-center text-sm text-slate-400 mb-8">{t("packsSub")}</p>

        {current && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <button
              onClick={() => setDrillPath((d) => d.slice(0, -1))}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> {L("Назад", "Back")}
            </button>
            <nav className="flex items-center gap-1 text-xs text-slate-400 min-w-0">
              <button onClick={() => setDrillPath([])} className="hover:text-cyan-300 shrink-0">{L("Паки", "Packs")}</button>
              {drillPath.map((id, i) => {
                const p = packs.find((x) => x.id === id);
                if (!p) return null;
                return (
                  <span key={id} className="flex items-center gap-1 min-w-0">
                    <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
                    <button
                      onClick={() => setDrillPath(drillPath.slice(0, i + 1))}
                      className={`truncate ${i === drillPath.length - 1 ? "text-cyan-300 font-medium" : "hover:text-cyan-300"}`}
                    >
                      {p.title}
                    </button>
                  </span>
                );
              })}
            </nav>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-start">
          {!current && (
            <button
              onClick={() => onOpenPack(ALL_PACK_ID)}
              className={`relative w-full aspect-[4/3] rounded-2xl overflow-hidden border transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col text-left ${
                activePackId === ALL_PACK_ID ? "border-cyan-500/60 shadow-cyan-500/10" : "border-slate-800 hover:border-cyan-500/40"
              } bg-slate-900/50`}
            >
              <div className="relative flex-1 min-h-0 flex items-center justify-center bg-gradient-to-br from-cyan-500/15 to-teal-500/15">
                <LayoutGrid className="w-12 h-12 text-cyan-400 transition-transform hover:scale-110" />
                {activePackId === ALL_PACK_ID && (
                  <span className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[10px] font-medium">
                    <Check className="w-3 h-3" /> {t("active")}
                  </span>
                )}
              </div>
              <div className="shrink-0 px-3 py-2 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent">
                <p className="font-semibold truncate text-sm">{t("allCats")}</p>
                <p className="text-xs text-slate-400 truncate">{categories.length} {t("catsShort")} · {L("системный", "system")}</p>
              </div>
            </button>
          )}

          {levelPacks.map((p) => (<PackTile key={p.id} pack={p} ctx={ctx} />))}

          {current && levelPacks.length === 0 && (
            <p className="col-span-full text-center text-sm text-slate-500 py-6">
              {L("В этом паке пока нет подпаков.", "No sub-packs here yet.")}
            </p>
          )}

          <button
            onClick={() => onAddPack(current?.id ?? null)}
            className="group aspect-[4/3] rounded-2xl border-2 border-dashed border-slate-700 hover:border-cyan-500/50 bg-slate-900/30 hover:bg-slate-900/60 transition-all flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-cyan-300"
          >
            <Plus className="w-10 h-10 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium">{current ? L("Новый подпак", "New sub-pack") : t("newPack")}</span>
          </button>
        </div>

        {deleteTarget && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 1000 }}>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl" style={{ zIndex: 1001 }}>
              <div className="flex items-center justify-between p-5 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  </div>
                  <h2 className="text-lg font-semibold">{t("del_pack_title")}</h2>
                </div>
                <button onClick={() => setDeleteTarget(null)} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-sm text-slate-300">«<span className="font-semibold text-white">{deleteTarget.title}</span>»</p>
                <p className="text-sm text-slate-400">{t("del_pack_desc")}</p>
                <div className="flex gap-3 text-xs">
                  <span className="px-2.5 py-1.5 bg-slate-800/60 border border-slate-700 rounded-lg text-slate-300">{deleteTarget.cats} {t("catsShort")}</span>
                  <span className="px-2.5 py-1.5 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300">{deleteTarget.appCount} {t("appsShort")}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 px-5 pb-5">
                <button
                  onClick={() => { removePackDeep(deleteTarget.id); setDeleteTarget(null); }}
                  className="w-full flex items-center justify-center gap-2 p-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 rounded-xl font-semibold text-red-300 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> {t("del_pack_btn")}
                </button>
              </div>
              <div className="p-5 border-t border-slate-800">
                <button onClick={() => setDeleteTarget(null)} className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">{t("cancel")}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

```

### src/components/PackModal.tsx (102 lines, 5.3 KB)
```
import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { CategoryPack } from "../types";
import { X, Boxes } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { tr } from "../data/i18n";
import { Select } from "./ui/Select";

interface Props {
  pack: CategoryPack | null;
  onClose: () => void;
  defaultParentId?: string | null;
}

export const PackModal: React.FC<Props> = ({ pack, onClose, defaultParentId = null }) => {
  const { addPack, updatePack, packs, language } = useAppStore();
  const t = (k: string) => tr(language, k);
  const L = (ru: string, en: string) => (language === "ru" ? ru : en);
  const [title, setTitle] = useState(pack?.title ?? "");
  const [imagePath, setImagePath] = useState(pack?.imagePath ?? "");
  const [parentId, setParentId] = useState<string | null>(pack?.parentId ?? defaultParentId);
  const [busy, setBusy] = useState(false);

  // Защита от циклов: исключаем сам пак и всех его потомков
  const forbidden = new Set<string>();
  if (pack) {
    forbidden.add(pack.id);
    const q = [pack.id];
    while (q.length) {
      const cur = q.shift()!;
      for (const p of packs) if ((p.parentId ?? null) === cur) { forbidden.add(p.id); q.push(p.id); }
    }
  }
  const availableParents = packs.filter((p) => !forbidden.has(p.id));

  const pickImage = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await invoke<string | null>("pick_and_copy_icon");
      if (p) setImagePath(p);
    } catch (e) { console.error(e); }
    finally { setBusy(false); }
  };

  const handleSubmit = async () => {
    if (!title.trim()) { alert(t("enter_pack_name")); return; }
    if (pack) {
      await updatePack(pack.id, { title: title.trim(), parentId, imagePath: imagePath || undefined });
    } else {
      await addPack({ title: title.trim(), parentId, imagePath: imagePath || undefined, categoryIds: [] });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
          <h2 className="text-lg font-semibold">{pack ? t("edit_pack") : t("new_pack")}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-[72px] rounded-xl bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
              {imagePath ? <img src={imagePath} alt="" className="w-full h-full object-cover" /> : <Boxes className="w-8 h-8 text-slate-600" />}
            </div>
            <div className="flex-1 space-y-2">
              <button onClick={pickImage} disabled={busy} className="w-full px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm disabled:opacity-50">
                {imagePath ? t("change_image") : t("pack_image")}
              </button>
              {imagePath && <button onClick={() => setImagePath("")} className="w-full px-3 py-1.5 text-xs text-red-400 hover:text-red-300">{t("remove_image")}</button>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{L("Родительский пак", "Parent pack")}</label>
            <Select value={parentId ?? "__root__"} onChange={(e) => setParentId(e.target.value === "__root__" ? null : e.target.value)} className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg">
              <option value="__root__">{L("— Корень (верхний уровень) —", "— Root (top level) —")}</option>
              {availableParents.map((p) => (<option key={p.id} value={p.id}>{p.title}</option>))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">{t("pack_name")}</label>
            <input type="text" value={title} maxLength={24} onChange={(e) => setTitle(e.target.value)} placeholder={t("pack_name")}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
            <p className="text-[10px] text-slate-500 mt-1 text-right">{title.length}/24</p>
          </div>
          {!pack && (
            <p className="text-xs text-slate-500 bg-slate-950/50 border border-slate-800 rounded-lg px-3 py-2">{t("pack_empty_hint")}</p>
          )}
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800 sticky bottom-0 bg-slate-900">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl">{t("cancel")}</button>
          <button onClick={handleSubmit} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl font-medium shadow-lg shadow-cyan-600/20">
            {pack ? t("save") : t("create")}
          </button>
        </div>
      </div>
    </div>
  );
};

```

### src/components/LogModal.tsx (97 lines, 3.9 KB)
```
import { useEffect, useState } from "react";
import { X, Trash2, RefreshCw, FileText } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";

interface Props { onClose: () => void; }

export const LogModal: React.FC<Props> = ({ onClose }) => {
  const [log, setLog] = useState("");
  const [loading, setLoading] = useState(true);

  const loadLog = async () => {
    setLoading(true);
    try {
      const content = await invoke<string>("get_log");
      setLog(content);
    } catch (e) {
      setLog("Ошибка чтения лога: " + e);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!confirm("Очистить весь лог?")) return;
    try {
      await invoke("clear_log");
      setLog("");
    } catch (e) {
      alert("Ошибка очистки: " + e);
    }
  };

  useEffect(() => { loadLog(); }, []);

  const lines = log.split("\n").filter((l) => l.trim());

  const getLineClass = (line: string) => {
    if (line.includes("FAIL") || line.includes("Ошибка")) return "bg-red-500/10 text-red-300";
    if (line.includes("DELETE")) return "bg-orange-500/10 text-orange-300";
    if (line.includes("COPY")) return "bg-cyan-500/10 text-cyan-300";
    if (line.includes("LAUNCH")) return "bg-green-500/10 text-green-300";
    if (line.includes("OPEN_FOLDER")) return "bg-purple-500/10 text-purple-300";
    if (line.includes("запущен")) return "bg-blue-500/10 text-blue-300";
    return "text-slate-400";
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Журнал событий</h2>
              <p className="text-xs text-slate-500">toolbox.log — рядом с ToolBox.exe</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadLog} className="p-2 hover:bg-slate-800 rounded-lg" title="Обновить">
              <RefreshCw className={"w-4 h-4 " + (loading ? "animate-spin" : "")} />
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-slate-950/60 font-mono text-xs">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : lines.length === 0 ? (
            <p className="text-center text-slate-500 py-12">Лог пуст</p>
          ) : (
            <div className="space-y-1">
              {lines.map((line, idx) => (
                <div key={idx} className={"px-3 py-1.5 rounded " + getLineClass(line)}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={handleClear} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-xl font-medium">
            <Trash2 className="w-4 h-4" /> Очистить
          </button>
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">Закрыть</button>
        </div>
      </div>
    </div>
  );
};
```

### src/components/Splash.tsx (33 lines, 1.7 KB)
```
import { useEffect, useState } from "react";
import { AppIcon } from "./AppIcon";

interface Props { onDone: () => void; }

export const Splash: React.FC<Props> = ({ onDone }) => {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1900);
    const t2 = setTimeout(() => onDone(), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/60 transition-opacity duration-500 ${leaving ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
      <div className="relative">
        <div className="absolute -inset-8 rounded-full bg-cyan-500/20 blur-2xl animate-pulse-glow" />
        <AppIcon className="relative w-32 h-32 animate-splash-pop drop-shadow-[0_0_25px_rgba(0,229,255,0.35)]" />
      </div>
      <h1 className="mt-7 text-4xl font-black tracking-tight animate-fade-in-up">
        <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</span>
      </h1>
      <p className="mt-2 text-[11px] uppercase tracking-[0.35em] text-slate-500 animate-fade-in-up" style={{ animationDelay: "250ms" }}>
        Portable Command Deck
      </p>
      <div className="mt-9 w-60 h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-cyan-400 via-teal-400 to-cyan-400 rounded-full animate-splash-bar" />
      </div>
      <p className="mt-3 text-[10px] text-slate-600 animate-pulse">Загрузка модулей...</p>
    </div>
  );
};
```

### src/components/Logo.tsx (13 lines, 0.6 KB)
```
import { AppIcon } from "./AppIcon";

export const Logo = () => (
  <div className="flex items-center gap-3">
    <AppIcon className="w-10 h-10 shrink-0 drop-shadow-[0_0_10px_rgba(0,229,255,0.4)]" />
    <div className="min-w-0">
      <h1 className="text-xl font-black tracking-tight leading-none">
        <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</span>
      </h1>
      <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-0.5 truncate">Portable Command Deck</p>
    </div>
  </div>
);
```

### src/components/AppIcon.tsx (49 lines, 2.4 KB)
```
import { useId } from "react";

interface Props { className?: string; }

// Иконка по концепту: полу-шестерня слева + диск справа, cyan/teal
export const AppIcon: React.FC<Props> = ({ className = "" }) => {
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="298" height="512" />
        </clipPath>
      </defs>
      {/* Шестерня (левая часть) */}
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(212 252)">
          <g fill="#2f8f88">
            <rect x="-30" y="-198" width="60" height="78" rx="14" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(45)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(90)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(135)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(180)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(225)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(270)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(315)" />
          </g>
          <circle r="152" fill="#2f8f88" />
          <path d="M0,0 L-58,-140 A152,152 0 0 1 58,-140 Z" fill="#00e5ff" />
          <path d="M0,0 L-140,58 A152,152 0 0 1 -58,140 Z" fill="#00e5ff" />
          <path d="M0,0 L58,140 A152,152 0 0 0 140,58 Z" fill="#00e5ff" />
        </g>
      </g>
      {/* Диск (справа поверх) */}
      <g transform="translate(342 322)">
        <circle r="118" fill="#2f8f88" />
        <path d="M0,0 L-44,-109 A118,118 0 0 1 44,-109 Z" fill="#00e5ff" />
        <path d="M0,0 L109,-44 A118,118 0 0 1 109,44 Z" fill="#00e5ff" />
        <path d="M0,0 L44,109 A118,118 0 0 1 -44,109 Z" fill="#00e5ff" />
        <path d="M0,0 L-109,44 A118,118 0 0 1 -109,-44 Z" fill="#00e5ff" />
        <circle r="52" fill="#f4f7f9" />
        <circle r="26" fill="#00e5ff" />
        <circle cx="-18" cy="-72" r="15" fill="#00e5ff" />
      </g>
      {/* Точка на шестерне */}
      <circle cx="252" cy="148" r="14" fill="#00e5ff" />
    </svg>
  );
};
```

### src/components/ui/Select.tsx (90 lines, 3.5 KB)
```
import { useEffect, useRef, useState, ReactNode, Children, isValidElement } from "react";
import { ChevronDown, Check } from "lucide-react";

interface OptionData { value: string; label: ReactNode; }

interface Props {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  className?: string;
  wrapClass?: string;
  title?: string;
  disabled?: boolean;
  children: ReactNode;
}

// Кастомный select: кнопка + popover, полностью на CSS-переменных темы.
// API совместим с прежним: children = <option value="...">...</option>
export const Select: React.FC<Props> = ({ value, onChange, className = "", wrapClass = "w-full", title, disabled = false, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const options: OptionData[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === "option") {
      const p = child.props as { value?: string | number; children?: ReactNode };
      options.push({ value: String(p.value ?? ""), label: p.children });
    }
  });

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${wrapClass}`} title={title}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span className="truncate">{selected ? selected.label : "—"}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-50 mt-1.5 w-full min-w-[10rem] rounded-xl border overflow-hidden shadow-2xl animate-fade-in-up"
          style={{ backgroundColor: "var(--srf-1)", borderColor: "var(--line-2)", animationDuration: "0.15s" }}
        >
          <div className="max-h-64 overflow-y-auto py-1">
            {options.map((o) => {
              const isSel = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  onClick={() => { onChange({ target: { value: o.value } }); setOpen(false); }}
                  className={`tb-opt w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors ${isSel ? "tb-opt-sel" : ""}`}
                >
                  <span className="truncate">{o.label}</span>
                  {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
```

### src-tauri/src/lib.rs (406 lines, 14.8 KB)
```
use std::fs;
use std::path::PathBuf;
use std::process::Command;
use std::io::Write;
use tauri_plugin_dialog::{DialogExt, FilePath};
use base64::{Engine as _, engine::general_purpose::STANDARD as BASE64};

fn get_exe_dir() -> Result<PathBuf, String> {
    let exe_path = std::env::current_exe().map_err(|e| e.to_string())?;
    exe_path.parent().map(|p| p.to_path_buf())
        .ok_or_else(|| "Не удалось определить папку".to_string())
}

fn get_manifest_path() -> Result<PathBuf, String> {
    Ok(get_exe_dir()?.join("manifest.json"))
}

fn get_log_path() -> Result<PathBuf, String> {
    Ok(get_exe_dir()?.join("toolbox.log"))
}

fn append_log(message: &str) {
    if let Ok(log_path) = get_log_path() {
        let now = chrono_now();
        let line = format!("[{}] {}\n", now, message);
        if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(&log_path) {
            let _ = f.write_all(line.as_bytes());
        }
    }
}

fn chrono_now() -> String {
    use std::time::SystemTime;
    let now = SystemTime::now()
        .duration_since(SystemTime::UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let days = now / 86400;
    let time_of_day = now % 86400;
    let hours = time_of_day / 3600;
    let minutes = (time_of_day % 3600) / 60;
    let seconds = time_of_day % 60;
    let mut year = 1970i32;
    let mut remaining_days = days as i32;
    loop {
        let days_in_year = if is_leap_year(year) { 366 } else { 365 };
        if remaining_days < days_in_year { break; }
        remaining_days -= days_in_year;
        year += 1;
    }
    let mut month = 1i32;
    let days_in_months = [31, if is_leap_year(year) { 29 } else { 28 }, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for &dim in &days_in_months {
        if remaining_days < dim { break; }
        remaining_days -= dim;
        month += 1;
    }
    let day = remaining_days + 1;
    format!("{:04}-{:02}-{:02} {:02}:{:02}:{:02}", year, month, day, hours, minutes, seconds)
}

fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
}

#[tauri::command]
fn load_manifest() -> Result<String, String> {
    let path = get_manifest_path()?;
    if !path.exists() { return Ok(r#"{"apps":[],"categories":[]}"#.to_string()); }
    fs::read_to_string(path).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_manifest(data: String) -> Result<(), String> {
    let path = get_manifest_path()?;
    fs::write(path, data).map_err(|e| e.to_string())
}

#[tauri::command]
fn launch_executable(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("LAUNCH_FAIL: {} - файл не найден", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("LAUNCH: {}", clean));
    Command::new(&full).current_dir(full.parent().unwrap_or(&exe_dir))
        .spawn().map_err(|e| format!("Ошибка запуска: {}", e))?;
    Ok(())
}

#[tauri::command]
fn launch_executable_as_admin(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("LAUNCH_ADMIN_FAIL: {} - файл не найден", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("LAUNCH_ADMIN: {}", clean));
    let full_str = full.to_string_lossy().replace('\\', "/");
    let ps_cmd = format!("Start-Process -FilePath '{}' -Verb RunAs", full_str);
    Command::new("powershell").args(["-Command", &ps_cmd])
        .spawn().map_err(|e| format!("Ошибка запуска от админа: {}", e))?;
    Ok(())
}

#[tauri::command]
async fn pick_exe_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let file_path = app.dialog().file().set_directory(&exe_dir)
        .add_filter("Исполняемые файлы", &["exe", "bat", "cmd"])
        .blocking_pick_file();
    match file_path {
        Some(FilePath::Path(p)) => Ok(Some(p.to_string_lossy().to_string())),
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
async fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let folder_path = app.dialog().file()
        .set_directory(&exe_dir)
        .blocking_pick_folder();
    match folder_path {
        Some(FilePath::Path(p)) => Ok(Some(p.to_string_lossy().to_string())),
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
fn copy_exe_to_apps(source_path: String, app_id: String, app_name: String) -> Result<String, String> {
    let exe_dir = get_exe_dir()?;
    let app_dir = exe_dir.join("apps").join(&app_id);
    // При замене файла/папки: полностью очищаем старое содержимое
    if app_dir.exists() {
        fs::remove_dir_all(&app_dir).map_err(|e| format!("Ошибка очистки старой папки: {}", e))?;
        append_log(&format!("REPLACE: очищена apps/{}/", app_id));
    }
    fs::create_dir_all(&app_dir).map_err(|e| e.to_string())?;
    
    let source = PathBuf::from(&source_path);
    let is_folder = source.is_dir();
    
    if is_folder {
        // Копируем папку целиком
        copy_dir_recursive(&source, &app_dir).map_err(|e| format!("Ошибка копирования папки: {}", e))?;
        append_log(&format!("COPY_FOLDER: {} -> apps/{}/", app_name, app_id));
        // Возвращаем путь к папке (заканчивается на /)
        Ok(format!("./apps/{}/", app_id))
    } else {
        // Копируем только файл
        let file_name = source.file_name().map(|n| n.to_string_lossy().to_string())
            .unwrap_or_else(|| format!("{}.exe", app_id));
        let dest = app_dir.join(&file_name);
        fs::copy(&source, &dest).map_err(|e| format!("Ошибка копирования: {}", e))?;
        append_log(&format!("COPY_FILE: {} -> apps/{}/{}", app_name, app_id, file_name));
        Ok(format!("./apps/{}/{}", app_id, file_name))
    }
}

fn copy_dir_recursive(src: &PathBuf, dst: &PathBuf) -> std::io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let src_path = entry.path();
        let dst_path = dst.join(entry.file_name());
        if src_path.is_dir() {
            copy_dir_recursive(&src_path, &dst_path)?;
        } else {
            fs::copy(&src_path, &dst_path)?;
        }
    }
    Ok(())
}

#[tauri::command]
fn delete_app_directory(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path
        .trim_start_matches("./")
        .trim_start_matches(".\\")
        .trim_end_matches('/')
        .trim_end_matches('\\');

    // Разбираем путь: ожидаем формат "apps/<uuid>" или "apps/<uuid>/file.exe"
    let mut parts: Vec<&str> = clean.split('/').collect();
    if parts.len() < 2 || parts[0] != "apps" {
        // Пробуем с обратным слэшем (Windows)
        parts = clean.split('\\').collect();
    }
    if parts.len() < 2 || parts[0] != "apps" {
        let msg = format!("DELETE_FAIL: неверный путь '{}'", relative_path);
        append_log(&msg);
        return Err(msg);
    }

    let app_id = parts[1];
    // Защита: app_id должен быть валидным UUID-подобным идентификатором
    if app_id.is_empty() || app_id.contains("..") || app_id.contains('/') || app_id.contains('\\') {
        let msg = format!("DELETE_FAIL: опасный app_id '{}'", app_id);
        append_log(&msg);
        return Err(msg);
    }

    let app_dir = exe_dir.join("apps").join(app_id);
    let apps_prefix = exe_dir.join("apps");

    // Двойная проверка: папка должна быть ВНУТРИ apps/, не совпадать с ней
    if app_dir == apps_prefix {
        let msg = "DELETE_FAIL: попытка удалить саму папку apps/";
        append_log(msg);
        return Err(msg.to_string());
    }
    if !app_dir.starts_with(&apps_prefix) {
        let msg = format!("DELETE_FAIL: папка вне ./apps/: {}", app_dir.display());
        append_log(&msg);
        return Err(msg);
    }
    if !app_dir.exists() {
        append_log(&format!("DELETE_SKIP: {} не существует", app_id));
        return Ok(());
    }

    append_log(&format!("DELETE_FOLDER: apps/{}/", app_id));
    fs::remove_dir_all(&app_dir).map_err(|e| format!("Ошибка удаления: {}", e))?;
    Ok(())
}

#[tauri::command]
fn check_file_exists(relative_path: String) -> bool {
    let exe_dir = match get_exe_dir() {
        Ok(d) => d,
        Err(_) => return false,
    };
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    
    // Проверяем существование (работает и для файлов, и для папок)
    if !full.exists() {
        return false;
    }
    
    // Если это файл — проверяем, что он действительно файл
    if !relative_path.ends_with("/") && full.is_file() {
        return true;
    }
    
    // Если это папка — проверяем, что она действительно папка
    if relative_path.ends_with("/") && full.is_dir() {
        return true;
    }
    
    false
}

#[tauri::command]
fn get_file_size(relative_path: String) -> u64 {
    let exe_dir = match get_exe_dir() {
        Ok(d) => d,
        Err(_) => return 0,
    };
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    fs::metadata(exe_dir.join(clean)).map(|m| m.len()).unwrap_or(0)
}

#[tauri::command]
async fn pick_and_copy_icon(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let exe_dir = get_exe_dir()?;
    let icons_dir = exe_dir.join("assets").join("icons");
    fs::create_dir_all(&icons_dir).map_err(|e| e.to_string())?;
    let file_path = app.dialog().file()
        .add_filter("Изображения", &["png", "jpg", "jpeg", "webp", "ico", "svg", "gif"])
        .blocking_pick_file();
    match file_path {
        Some(FilePath::Path(p)) => {
            let ext = p.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_else(|| "png".to_string());
            let unique = format!("icon_{}.{}", uuid::Uuid::new_v4(), ext);
            let dest = icons_dir.join(&unique);
            fs::copy(&p, &dest).map_err(|e| e.to_string())?;
            let bytes = fs::read(&dest).map_err(|e| e.to_string())?;
            let mime = match ext.as_str() {
                "jpg" | "jpeg" => "image/jpeg", "png" => "image/png",
                "webp" => "image/webp", "ico" => "image/x-icon",
                "svg" => "image/svg+xml", "gif" => "image/gif",
                _ => "image/png",
            };
            Ok(Some(format!("data:{};base64,{}", mime, BASE64.encode(&bytes))))
        }
        Some(FilePath::Url(_)) => Err("URL не поддерживается".to_string()),
        None => Ok(None),
    }
}

#[tauri::command]
fn get_log() -> String {
    match get_log_path() {
        Ok(p) => {
            if !p.exists() { return String::new(); }
            fs::read_to_string(&p).unwrap_or_else(|_| String::new())
        }
        Err(_) => String::new(),
    }
}

#[tauri::command]
fn clear_log() -> Result<(), String> {
    match get_log_path() {
        Ok(p) => {
            fs::write(&p, "").map_err(|e| e.to_string())?;
            Ok(())
        }
        Err(e) => Err(e),
    }
}


#[tauri::command]
fn open_folder(relative_path: String) -> Result<(), String> {
    let exe_dir = get_exe_dir()?;
    let clean = relative_path.trim_start_matches("./").trim_start_matches(".\\");
    let full = exe_dir.join(clean);
    if !full.exists() {
        let msg = format!("OPEN_FOLDER_FAIL: {} - папка не найдена", clean);
        append_log(&msg);
        return Err(msg);
    }
    append_log(&format!("OPEN_FOLDER: {}", clean));
    
    // Используем cmd /c start для открытия папки
    let full_str = full.to_string_lossy().to_string();
    Command::new("cmd")
        .args(["/C", "start", "", &full_str])
        .spawn()
        .map_err(|e| format!("Ошибка открытия папки: {}", e))?;
    
    Ok(())
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !url.starts_with("http://") && !url.starts_with("https://") {
        return Err("Некорректный URL".to_string());
    }
    append_log(&format!("OPEN_URL: {}", url));
    let safe = url.replace('\'',  "''");
    Command::new("powershell").args(["-Command", &format!("Start-Process '{}'", safe)])
        .spawn().map_err(|e| format!("Ошибка открытия ссылки: {}", e))?;
    Ok(())
}

#[tauri::command]
fn save_text_file(app: tauri::AppHandle, default_name: String, content: String) -> Result<bool, String> {
    let fp = app.dialog().file()
        .set_file_name(&default_name)
        .add_filter("JSON", &["json"])
        .blocking_save_file();
    match fp {
        Some(FilePath::Path(p)) => {
            fs::write(&p, content).map_err(|e| e.to_string())?;
            append_log(&format!("EXPORT_STRUCTURE: {}", p.display()));
            Ok(true)
        }
        _ => Ok(false),
    }
}

#[tauri::command]
fn load_text_file(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let fp = app.dialog().file()
        .add_filter("JSON", &["json"])
        .blocking_pick_file();
    match fp {
        Some(FilePath::Path(p)) => {
            let s = fs::read_to_string(&p).map_err(|e| e.to_string())?;
            append_log(&format!("IMPORT_STRUCTURE: {}", p.display()));
            Ok(Some(s))
        }
        _ => Ok(None),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    append_log("=== ToolBox запущен ===");
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            load_manifest, save_manifest, launch_executable, launch_executable_as_admin,
            pick_exe_file, pick_folder, copy_exe_to_apps, delete_app_directory,
            check_file_exists, get_file_size, pick_and_copy_icon, open_folder,
            get_log, clear_log, open_url, save_text_file, load_text_file,
        ])
        .run(tauri::generate_context!())
        .expect("Ошибка запуска Tauri");
}

```

### src-tauri/Cargo.toml (27 lines, 0.6 KB)
```
[package]
name = "portable-launcher"
version = "1.0.0"
description = "Portable app launcher"
authors = ["you"]
edition = "2021"

[lib]
name = "portable_launcher_lib"
crate-type = ["staticlib", "cdylib", "rlib"]

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
tauri = { version = "2", features = [] }
tauri-plugin-shell = "2"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tauri-plugin-dialog = "2.8.4"
uuid = { version = "1.29.3", features = ["v4"] }
base64 = "0.23.1"

[features]
default = ["custom-protocol"]
custom-protocol = ["tauri/custom-protocol"]

```

### package.json (32 lines, 0.7 KB)
```
{
  "name": "portable-launcher",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "tauri": "tauri"
  },
  "dependencies": {
    "@tauri-apps/api": "^2.12.5",
    "@tauri-apps/plugin-opener": "^2",
    "lucide-react": "^1.82.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "zustand": "^5.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "@tauri-apps/cli": "^2.12.6",
    "@types/react": "^19.1.8",
    "@types/react-dom": "^19.1.6",
    "@vitejs/plugin-react": "^6.0.2",
    "esbuild": "^0.28.2",
    "tailwindcss": "^4.3.5",
    "typescript": "~6.0.3",
    "vite": "^8.0.16"
  }
}

```

### src-tauri/tauri.conf.json (40 lines, 0.8 KB)
```
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "ToolBox",
  "version": "2.3.0",
  "identifier": "com.toolbox.launcher",
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "ToolBox",
        "width": 1280,
        "height": 800,
        "minWidth": 900,
        "minHeight": 600,
        "center": true,
        "resizable": true,
        "fullscreen": false
      }
    ],
    "security": {
      "csp": null
    }
  },
  "bundle": {
    "active": true,
    "targets": ["nsis"],
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ]
  }
}
```