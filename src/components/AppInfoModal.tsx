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