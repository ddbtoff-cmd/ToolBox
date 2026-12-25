import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { X, Palette, ScrollText, Languages, Keyboard, Info, Check, Download, Upload } from "lucide-react";
import { THEMES } from "../data/themes";
import { comboOf } from "../data/hotkeys";
import { tr } from "../data/i18n";
import { invoke } from "@tauri-apps/api/core";

interface Props { onClose: () => void; onOpenLog: () => void; }

type Section = "themes" | "data" | "log" | "lang" | "keys" | "about";

export const SettingsModal: React.FC<Props> = ({ onClose, onOpenLog }) => {
  const { theme, setTheme, language, setLanguage, hotkeys, setHotkey, exportStructure, importStructure } = useAppStore();
  const [section, setSection] = useState<Section>("themes");
  const [binding, setBinding] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const flash = (m: string) => { setNotice(m); setTimeout(() => setNotice(null), 4000); };
  const handleExport = async () => {
    try {
      const json = exportStructure();
      const saved = await invoke<boolean>("save_text_file", { defaultName: "toolbox-structure.json", content: json });
      if (saved) flash(t("export_done"));
    } catch (e) { flash(t("import_fail") + ": " + e); }
  };
  const handleImport = async () => {
    try {
      const content = await invoke<string | null>("load_text_file");
      if (!content) return;
      const ok = await importStructure(content);
      flash(ok ? t("import_done") : t("import_fail"));
    } catch (e) { flash(t("import_fail") + ": " + e); }
  };
  const t = (k: string) => tr(language, k);

  // Захват комбинации клавиш для ребинда
  useEffect(() => {
    if (!binding) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const combo = comboOf(e);
      if (combo) {
        setHotkey(binding, combo);
        setBinding(null);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [binding, setHotkey]);

  const SECTIONS: { id: Section; icon: any; label: string }[] = [
    { id: "themes", icon: Palette, label: t("set_themes") },
    { id: "data", icon: Download, label: t("set_data") },
    { id: "log", icon: ScrollText, label: t("set_log") },
    { id: "lang", icon: Languages, label: t("set_lang") },
    { id: "keys", icon: Keyboard, label: t("set_keys") },
    { id: "about", icon: Info, label: t("set_about") },
  ];

  const KEY_ROWS: { action: string; desc: string }[] = [
    { action: "search", desc: t("key_search") },
    { action: "close", desc: t("key_close") },
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">{t("set_title")}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <nav className="w-52 shrink-0 border-r border-slate-800 p-2.5 space-y-1 overflow-y-auto">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setSection(s.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                    section === s.id
                      ? "bg-slate-800/80 text-white"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex-1 overflow-y-auto p-5">
            {section === "themes" && (
              <div className="space-y-6">
                {(["base", "style"] as const).map((g) => (
                  <div key={g}>
                    <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3">
                      {g === "base" ? t("group_base") : t("group_styles")}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {THEMES.filter((th) => th.group === g).map((th) => (
                        <button
                          key={th.id}
                          onClick={() => setTheme(th.id)}
                          className={`relative rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5 ${
                            theme === th.id
                              ? "border-cyan-500/60 bg-slate-800/60"
                              : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                          }`}
                        >
                          <div
                            className="h-12 rounded-lg mb-2"
                            style={{ background: `linear-gradient(135deg, ${th.preview[0]}, ${th.preview[1]})` }}
                          />
                          <p className="text-sm font-medium leading-tight">{language === "ru" ? th.ru : th.en}</p>
                          {theme === th.id && (
                            <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center">
                              <Check className="w-3 h-3 text-cyan-300" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === "data" && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400">{t("set_data_desc")}</p>
                <div className="flex gap-2">
                  <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium transition-all">
                    <Download className="w-4 h-4" /> {t("export_structure")}
                  </button>
                  <button onClick={handleImport} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium transition-all">
                    <Upload className="w-4 h-4" /> {t("import_structure")}
                  </button>
                </div>
                {notice && <p className="text-xs text-cyan-300 animate-fade-in-up">{notice}</p>}
              </div>
            )}
            {section === "log" && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400">{t("open_log_desc")}</p>
                <button
                  onClick={() => { onClose(); onOpenLog(); }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 rounded-xl text-sm font-medium shadow-lg shadow-cyan-600/20"
                >
                  <ScrollText className="w-4 h-4" /> {t("open_log")}
                </button>
              </div>
            )}

            {section === "lang" && (
              <div className="flex gap-3">
                {(["ru", "en"] as const).map((lng) => (
                  <button
                    key={lng}
                    onClick={() => setLanguage(lng)}
                    className={`flex-1 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                      language === lng
                        ? "border-cyan-500/60 bg-cyan-500/10 text-cyan-200"
                        : "border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    {lng === "ru" ? "🇷🇺 Русский" : "🇬🇧 English"}
                  </button>
                ))}
              </div>
            )}

            {section === "keys" && (
              <div className="space-y-2">
                {KEY_ROWS.map((row) => (
                  <div key={row.action} className="flex items-center justify-between p-3 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-sm text-slate-300">{row.desc}</span>
                    <div className="flex items-center gap-2">
                      <kbd className={`px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono ${binding === row.action ? "text-yellow-300 animate-pulse" : "text-cyan-300"}`}>
                        {binding === row.action ? t("binding") : hotkeys[row.action] || "—"}
                      </kbd>
                      <button
                        onClick={() => setBinding(binding === row.action ? null : row.action)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-colors"
                      >
                        {binding === row.action ? t("cancel") : t("rebind")}
                      </button>
                      <button
                        onClick={() => setHotkey(row.action, "")}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-red-500/20 border border-slate-700 rounded-lg text-xs text-slate-400 hover:text-red-300 transition-colors"
                        title={t("hotkey_off")}
                      >
                        {t("hotkey_off")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === "about" && (
              <div className="space-y-4 text-center py-6">
                <p className="text-3xl font-black bg-gradient-to-r from-cyan-300 via-teal-300 to-emerald-300 bg-clip-text text-transparent">ToolBox</p>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Portable Command Deck</p>
                <p className="text-sm text-slate-400 max-w-sm mx-auto">{t("about_desc")}</p>
                <p className="text-xs text-slate-500">{t("about_stack")}</p>
                <p className="text-xs text-slate-600">v2.11.1</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onClose} className="w-full px-4 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-medium">
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  );
};