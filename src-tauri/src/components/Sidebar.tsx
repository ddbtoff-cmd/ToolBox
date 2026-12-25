import { useAppStore } from "../store/useAppStore";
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
        <p className="text-xs text-slate-500 mt-1">v1.0.0 · USB Edition</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <button
          onClick={() => setActiveCategory("all")}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeCategory === "all"
              ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
              : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
          }`}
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
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-slate-800/80 text-white border border-slate-700"
                  : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="truncate">{cat.title}</span>
              {n > 0 && <span className="ml-auto text-xs text-slate-500">{n}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-600">© 2026 · Portable Edition</div>
    </aside>
  );
};