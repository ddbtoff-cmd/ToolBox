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
