import { useEffect, useState } from "react";
import { AppIcon } from "./AppIcon";

interface Props { onDone: () => void; }

export const Splash: React.FC<Props> = ({ onDone }) => {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1900);
    const t2 = setTimeout(() => onDone(), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/60 transition-opacity duration-500 ${leaving ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
      <div className="relative">
        <div className="absolute -inset-8 rounded-full bg-cyan-500/20 blur-2xl animate-pulse-glow" />
        <AppIcon className="relative w-32 h-32 animate-splash-pop drop-shadow-[0_0_25px_rgba(0,229,255,0.35)]" />
      </div>
      <h1 className="mt-7 text-4xl font-black tracking-tight animate-fade-in-up">
        <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</span>
      </h1>
      <p className="mt-2 text-[11px] uppercase tracking-[0.35em] text-slate-500 animate-fade-in-up" style={{ animationDelay: "250ms" }}>
        Portable Command Deck
      </p>
      <div className="mt-9 w-60 h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-cyan-400 via-teal-400 to-cyan-400 rounded-full animate-splash-bar" />
      </div>
      <p className="mt-3 text-[10px] text-slate-600 animate-pulse">Загрузка модулей...</p>
    </div>
  );
};