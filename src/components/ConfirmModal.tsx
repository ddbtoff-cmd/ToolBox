import { AlertTriangle, X } from "lucide-react";
interface Props { title: string; message: string; onConfirm: () => void; onCancel: () => void; danger?: boolean; }
export const ConfirmModal: React.FC<Props> = ({ title, message, onConfirm, onCancel, danger = false }) => (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
    <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl">
      <div className="flex items-center justify-between p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? "bg-red-500/10" : "bg-yellow-500/10"}`}><AlertTriangle className={`w-5 h-5 ${danger ? "text-red-400" : "text-yellow-400"}`} /></div>
          <h2 className="text-lg font-semibold">{title}</h2>
        </div>
        <button onClick={onCancel} className="p-1.5 hover:bg-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-5"><p className="text-sm text-slate-300">{message}</p></div>
      <div className="flex gap-2 p-5 border-t border-slate-800">
        <button onClick={onCancel} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl">Отмена</button>
        <button onClick={onConfirm} className={`flex-1 px-4 py-2.5 rounded-xl shadow-lg ${danger ? "bg-red-600 hover:bg-red-500 shadow-red-600/20" : "bg-blue-600 hover:bg-blue-500 shadow-blue-600/20"}`}>{danger ? "Удалить" : "Подтвердить"}</button>
      </div>
    </div>
  </div>
);
