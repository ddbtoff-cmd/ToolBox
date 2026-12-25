import { useEffect, useRef, useState, ReactNode, Children, isValidElement } from "react";
import { ChevronDown, Check } from "lucide-react";

interface OptionData { value: string; label: ReactNode; }

interface Props {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  className?: string;
  wrapClass?: string;
  title?: string;
  disabled?: boolean;
  children: ReactNode;
}

// Кастомный select: кнопка + popover, полностью на CSS-переменных темы.
// API совместим с прежним: children = <option value="...">...</option>
export const Select: React.FC<Props> = ({ value, onChange, className = "", wrapClass = "w-full", title, disabled = false, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const options: OptionData[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === "option") {
      const p = child.props as { value?: string | number; children?: ReactNode };
      options.push({ value: String(p.value ?? ""), label: p.children });
    }
  });

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${wrapClass}`} title={title}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition-all ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span className="truncate">{selected ? selected.label : "—"}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-50 mt-1.5 w-full min-w-[10rem] rounded-xl border overflow-hidden shadow-2xl animate-fade-in-up"
          style={{ backgroundColor: "var(--srf-1)", borderColor: "var(--line-2)", animationDuration: "0.15s" }}
        >
          <div className="max-h-64 overflow-y-auto py-1">
            {options.map((o) => {
              const isSel = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  onClick={() => { onChange({ target: { value: o.value } }); setOpen(false); }}
                  className={`tb-opt w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left transition-colors ${isSel ? "tb-opt-sel" : ""}`}
                >
                  <span className="truncate">{o.label}</span>
                  {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};