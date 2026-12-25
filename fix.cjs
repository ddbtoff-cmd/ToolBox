const fs = require("fs");
const path = require("path");
const ROOT = __dirname;

// ============ 1. Select.tsx — поддержка disabled ============
const selPath = path.join(ROOT, "src/components/ui/Select.tsx");
let sel = fs.readFileSync(selPath, "utf8");
let selChanged = false;

if (!sel.includes("disabled?: boolean;")) {
  sel = sel.replace("  title?: string;", "  title?: string;\n  disabled?: boolean;");
  selChanged = true;
}
if (!sel.includes("disabled = false")) {
  sel = sel.replace(
    "({ value, onChange, className = \"\", wrapClass = \"w-full\", title, children })",
    "({ value, onChange, className = \"\", wrapClass = \"w-full\", title, disabled = false, children })"
  );
  selChanged = true;
}
if (!sel.includes("disabled={disabled}")) {
  sel = sel.replace(
    "onClick={() => setOpen((o) => !o)}",
    "onClick={() => setOpen((o) => !o)}\n        disabled={disabled}"
  );
  sel = sel.replace(
    "transition-all ${className}`}",
    "transition-all ${className} ${disabled ? \"opacity-50 cursor-not-allowed\" : \"\"}`}"
  );
  selChanged = true;
}
if (selChanged) { fs.writeFileSync(selPath, sel, "utf8"); console.log("✅ ui/Select.tsx — проп disabled добавлен"); }
else console.log("ℹ ui/Select.tsx — disabled уже есть");

// ============ 2. PackManager.tsx — убираем мёртвый код ============
const pmPath = path.join(ROOT, "src/components/PackManager.tsx");
let pm = fs.readFileSync(pmPath, "utf8");
let pmChanged = false;

// 2a. Блок notice/flash/handleExport/handleImport (до строки const t = ...)
const deadBlock = /  const \[notice, setNotice\] = useState<string \| null>\(null\);[\s\S]*?const t = \(k: string\) => tr\(language, k\);/;
if (deadBlock.test(pm)) {
  pm = pm.replace(deadBlock, "  const t = (k: string) => tr(language, k);");
  pmChanged = true;
  console.log("✅ PackManager — мёртвый блок notice/handleExport/handleImport удалён");
}

// 2b. Лишние поля из деструктуризации store
if (pm.includes("exportStructure, importStructure }")) {
  pm = pm.replace(", language, exportStructure, importStructure } = useAppStore();", ", language } = useAppStore();");
  pm = pm.replace(", exportStructure, importStructure } = useAppStore();", " } = useAppStore();");
  pmChanged = true;
  console.log("✅ PackManager — exportStructure/importStructure убраны из деструктуризации");
}

// 2c. Импорт invoke, если больше не используется
if (pm.includes('import { invoke } from "@tauri-apps/api/core";') && !(pm.match(/invoke\(/g) || []).length) {
  pm = pm.replace('import { invoke } from "@tauri-apps/api/core";\n', "");
  pmChanged = true;
  console.log("✅ PackManager — неиспользуемый импорт invoke удалён");
}

if (pmChanged) fs.writeFileSync(pmPath, pm, "utf8");

// ============ 3. Проверки ============
console.log("");
const sel2 = fs.readFileSync(selPath, "utf8");
const pm2 = fs.readFileSync(pmPath, "utf8");
const checks = [
  [sel2.includes("disabled?: boolean;"), "Select: проп disabled объявлен"],
  [sel2.includes("disabled={disabled}"), "Select: disabled применяется к кнопке"],
  [!pm2.includes("handleExport"), "PackManager: handleExport удалён"],
  [!pm2.includes("const [notice"), "PackManager: notice удалён"],
  [!pm2.includes("exportStructure"), "PackManager: exportStructure не деструктурируется"],
];
let ok = true;
for (const [good, label] of checks) { console.log((good ? "✅ " : "⚠ ") + label); if (!good) ok = false; }
console.log("");
console.log(ok ? "🎉 Все ошибки закрыты. Запустите: npm run tauri build" : "⚠ Пришлите вывод");