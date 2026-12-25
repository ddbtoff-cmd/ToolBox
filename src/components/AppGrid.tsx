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