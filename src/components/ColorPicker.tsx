import { COLOR_OPTIONS, DOT_COLOR_MAP } from "../data/categories";

interface Props { value: string; onChange: (v: string) => void; }

// Выбор цвета в виде живых образцов (градиенты показываются градиентом)
export const ColorPicker: React.FC<Props> = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2 p-2 bg-slate-950 border border-slate-800 rounded-lg">
    {COLOR_OPTIONS.map((o) => {
      const sel = o.value === value;
      return (
        <button
          key={o.value}
          type="button"
          title={o.label}
          onClick={() => onChange(o.value)}
          className={`w-7 h-7 rounded-lg border-2 transition-transform ${DOT_COLOR_MAP[o.value] ?? "bg-slate-500"} ${
            sel ? "border-cyan-300 scale-110 shadow-lg" : "border-transparent hover:scale-110"
          }`}
        />
      );
    })}
  </div>
);
