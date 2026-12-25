const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const KEY_FILES = [
  "src/App.tsx", "src/index.css", "src/types/index.ts", "src/store/useAppStore.ts",
  "src/data/i18n.ts", "src/data/themes.ts", "src/data/categories.ts", "src/data/hotkeys.ts",
  "src/components/Sidebar.tsx", "src/components/AppCard.tsx", "src/components/AppGrid.tsx",
  "src/components/AppInfoModal.tsx", "src/components/AddAppModal.tsx", "src/components/EditAppModal.tsx",
  "src/components/AddCategoryModal.tsx", "src/components/SettingsModal.tsx", "src/components/PackManager.tsx",
  "src/components/PackModal.tsx", "src/components/LogModal.tsx", "src/components/Splash.tsx",
  "src/components/Logo.tsx", "src/components/AppIcon.tsx", "src/components/ui/Select.tsx",
  "src-tauri/src/lib.rs", "src-tauri/Cargo.toml", "package.json", "src-tauri/tauri.conf.json",
];

const out = [];
out.push("=".repeat(80));
out.push(`TOOLBOX SNAPSHOT · ${new Date().toISOString()}`);
out.push("=".repeat(80));

let missing = 0;
for (const rel of KEY_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) { out.push(`\n### [MISSING] ${rel}\n`); missing++; continue; }
  const content = fs.readFileSync(full, "utf8");
  const lines = content.split("\n").length;
  const kb = (Buffer.byteLength(content) / 1024).toFixed(1);
  out.push(`\n### ${rel} (${lines} lines, ${kb} KB)`);
  out.push("```");
  out.push(content);
  out.push("```");
}

const text = out.join("\n");
// Пишем САМИ в UTF-8 — без PowerShell-редиректа
fs.writeFileSync(path.join(ROOT, "snap.md"), text, "utf8");
console.log(`✅ snap.md создан (${(text.length / 1024).toFixed(1)} KB, UTF-8). Файлов: ${KEY_FILES.length - missing}, пропущено: ${missing}`);
console.log("Пришлите snap.md мне следующим сообщением.");