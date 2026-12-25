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
