import { AppIcon } from "./AppIcon";

export const Logo = () => (
  <div className="flex items-center gap-3">
    <AppIcon className="w-10 h-10 shrink-0 drop-shadow-[0_0_10px_rgba(0,229,255,0.4)]" />
    <div className="min-w-0">
      <h1 className="text-xl font-black tracking-tight leading-none">
        <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</span>
      </h1>
      <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-0.5 truncate">Portable Command Deck</p>
    </div>
  </div>
);