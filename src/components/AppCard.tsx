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