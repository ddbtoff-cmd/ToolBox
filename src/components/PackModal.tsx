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
