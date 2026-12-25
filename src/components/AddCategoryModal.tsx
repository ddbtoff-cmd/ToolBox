import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { X } from "lucide-react";
import { IconPicker } from "./IconPicker";
import { ColorPicker } from "./ColorPicker";

interface Props { onClose: () => void; }

export const AddCategoryModal: React.FC<Props> = ({ onClose }) => {
  const { addCategory } = useAppStore();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("Folder");
  const [color, setColor] = useState("blue");

  const handleSubmit = async () => {
    if (!title.trim()) { alert("Введите название"); return; }
    await addCategory({ title: title.trim(), icon, color });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">Новая категория</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Название</label>
            <input type="text" value={title} maxLength={24} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Безопасность"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50" />
            <p className="text-[10px] text-slate-500 mt-1 text-right">{title.length}/24</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Иконка</label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Цвет</label>
            <ColorPicker value={color} onChange={setColor} />
          </div>
        </div>
        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl">Отмена</button>
          <button onClick={handleSubmit} className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 rounded-xl shadow-lg shadow-cyan-600/20">Создать</button>
        </div>
      </div>
    </div>
  );
};