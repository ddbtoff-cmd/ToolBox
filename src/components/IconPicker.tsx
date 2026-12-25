import { ICON_OPTIONS } from "../data/categories";
import * as LucideIcons from "lucide-react";

interface Props { value: string; onChange: (v: string) => void; }

// Выбор иконки в виде сетки самих иконок
export const IconPicker: React.FC<Props> = ({ value, onChange }) => (
  <div className="grid grid-cols-8 gap-1.5 max-h-44 overflow-y-auto p-2 bg-slate-950 border border-slate-800 rounded-lg">
    {ICON_OPTIONS.map((o) => {
      const Icon = (LucideIcons as any)[o.value] || (LucideIcons as any).Folder;
      const sel = o.value === value;
      return (
        <button
          key={o.value}
          type="button"
          title={o.label}
          onClick={() => onChange(o.value)}
          className={`p-1.5 rounded-md flex items-center justify-center transition-colors ${
            sel
              ? "bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50"
              : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          }`}
        >
          <Icon className="w-4 h-4" />
        </button>
      );
    })}
  </div>
);
