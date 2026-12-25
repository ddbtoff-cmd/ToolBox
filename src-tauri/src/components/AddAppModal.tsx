import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { CATEGORIES } from "../data/categories";
import { X, FolderOpen } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { AppCategory } from "../types";

interface Props { onClose: () => void; }

export const AddAppModal: React.FC<Props> = ({ onClose }) => {
  const { addApp } = useAppStore();
  const [name, setName] = useState("");
  const [relativePath, setRelativePath] = useState("");
  const [category, setCategory] = useState<AppCategory>("utilities");
  const [subGroup, setSubGroup] = useState("");
  const [isCritical, setIsCritical] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  const handlePickFile = async () => {
    setIsPicking(true);
    try {
      const path = await invoke<string | null>("pick_exe_file");
      if (path) {
        setRelativePath(path);
        if (!name) setName(path.split("/").pop()?.replace(/\.(exe|bat|cmd)$/i, "") ?? "");
      }
    } catch (e) { console.error(e); }
    finally { setIsPicking(false); }
  };

  const handleSubmit = async () => {
    if (!name.trim() || !relativePath.trim()) { alert("Заполните имя и путь"); return; }
    await addApp({ name: name.trim(), relativePath: relativePath.trim(), category, subGroup: subGroup.trim() || undefined, isCritical });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">Добавить приложение</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg" aria-label="Закрыть"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Название</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например: Winbox"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Путь к EXE</label>
            <div className="flex gap-2">
              <input type="text" value={relativePath} onChange={(e) => setRelativePath(e.target.value)} placeholder="./Apps/Winbox/winbox.exe"
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm font-mono" />
              <button onClick={handlePickFile} disabled={isPicking} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-50" title="Выбрать файл">
                <FolderOpen className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">Путь относительно корня флешки</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Категория</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as AppCategory)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50">
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Подгруппа (опционально)</label>
            <input type="text" value={subGroup} onChange={(e) => setSubGroup(e.target.value)} placeholder="Например: MikroTik"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={isCritical} onChange={(e) => setIsCritical(e.target.checked)} className="w-4 h-4 rounded border-slate-700 bg-slate-950" />
            Защита от удаления
          </label>
        </div>

        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">Отмена</button>
          <button onClick={handleSubmit} className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium shadow-lg shadow-blue-600/20">Добавить</button>
        </div>
      </div>
    </div>
  );
};