import { useEffect, useState } from "react";
import { X, Trash2, RefreshCw, FileText } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";

interface Props { onClose: () => void; }

export const LogModal: React.FC<Props> = ({ onClose }) => {
  const [log, setLog] = useState("");
  const [loading, setLoading] = useState(true);

  const loadLog = async () => {
    setLoading(true);
    try {
      const content = await invoke<string>("get_log");
      setLog(content);
    } catch (e) {
      setLog("Ошибка чтения лога: " + e);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!confirm("Очистить весь лог?")) return;
    try {
      await invoke("clear_log");
      setLog("");
    } catch (e) {
      alert("Ошибка очистки: " + e);
    }
  };

  useEffect(() => { loadLog(); }, []);

  const lines = log.split("\n").filter((l) => l.trim());

  const getLineClass = (line: string) => {
    if (line.includes("FAIL") || line.includes("Ошибка")) return "bg-red-500/10 text-red-300";
    if (line.includes("DELETE")) return "bg-orange-500/10 text-orange-300";
    if (line.includes("COPY")) return "bg-cyan-500/10 text-cyan-300";
    if (line.includes("LAUNCH")) return "bg-green-500/10 text-green-300";
    if (line.includes("OPEN_FOLDER")) return "bg-purple-500/10 text-purple-300";
    if (line.includes("запущен")) return "bg-blue-500/10 text-blue-300";
    return "text-slate-400";
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Журнал событий</h2>
              <p className="text-xs text-slate-500">toolbox.log — рядом с ToolBox.exe</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadLog} className="p-2 hover:bg-slate-800 rounded-lg" title="Обновить">
              <RefreshCw className={"w-4 h-4 " + (loading ? "animate-spin" : "")} />
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-slate-950/60 font-mono text-xs">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
            </div>
          ) : lines.length === 0 ? (
            <p className="text-center text-slate-500 py-12">Лог пуст</p>
          ) : (
            <div className="space-y-1">
              {lines.map((line, idx) => (
                <div key={idx} className={"px-3 py-1.5 rounded " + getLineClass(line)}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 p-5 border-t border-slate-800">
          <button onClick={handleClear} className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-xl font-medium">
            <Trash2 className="w-4 h-4" /> Очистить
          </button>
          <button onClick={onClose} className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">Закрыть</button>
        </div>
      </div>
    </div>
  );
};