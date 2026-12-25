import { AppItem } from "../types";
import { useAppStore } from "../store/useAppStore";
import { Trash2, AlertTriangle } from "lucide-react";
import { CATEGORIES } from "../data/categories";

// Статический маппинг — Tailwind JIT видит эти строки целиком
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
      aria-label={`Запустить ${app.name}`}
      onKeyDown={(e) => e.key === "Enter" && launchApp(app.relativePath)}
    >
      <div className={`w-14 h-14 mb-3 flex items-center justify-center rounded-xl text-2xl font-bold shadow-lg border ${colorClass}`}>
        {app.name.charAt(0).toUpperCase()}
      </div>

      <h3 className="text-sm font-semibold text-center truncate w-full">{app.name}</h3>
      {app.subGroup && (
        <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">{app.subGroup}</span>
      )}

      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!app.isCritical ? (
          <button
            onClick={(e) => { e.stopPropagation(); if (confirm(`Удалить "${app.name}"?`)) removeApp(app.id); }}
            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
            aria-label={`Удалить ${app.name}`}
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