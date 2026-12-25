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