import { useEffect, useState } from "react";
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