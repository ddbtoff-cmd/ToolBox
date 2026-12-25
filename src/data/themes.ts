export interface ThemeMeta {
  id: string;
  ru: string;
  en: string;
  preview: [string, string];
  group: "base" | "style";
}

export const THEMES: ThemeMeta[] = [
  // — Стандартные —
  { id: "light", ru: "Светлая", en: "Light", preview: ["#f8fafc", "#cbd5e1"], group: "base" },
  { id: "dark", ru: "Тёмная", en: "Dark", preview: ["#475569", "#0f172a"], group: "base" },
  { id: "violet", ru: "Фиолет", en: "Violet", preview: ["#7c3aed", "#c026d3"], group: "base" },
  { id: "matrix", ru: "Матрица", en: "Matrix", preview: ["#16a34a", "#65a30d"], group: "base" },
  { id: "sunset", ru: "Закат", en: "Sunset", preview: ["#ea580c", "#db2777"], group: "base" },
  { id: "ocean", ru: "Океан", en: "Ocean", preview: ["#2563eb", "#4f46e5"], group: "base" },
  // — Стили —
  { id: "float", ru: "Плавающая", en: "Floating", preview: ["#a855f7", "#22d3ee"], group: "style" },
  { id: "space", ru: "Космическая тишина", en: "Space Silence", preview: ["#0f111a", "#6c5ce7"], group: "style" },
  { id: "coffee", ru: "Утренний кофе", en: "Morning Coffee", preview: ["#fff8e1", "#a67b5b"], group: "style" },
  { id: "glass", ru: "Техно-стекло", en: "Tech Glass", preview: ["#ffffff", "#2563eb"], group: "style" },
  { id: "nature", ru: "Природные слои", en: "Nature Layers", preview: ["#e0f7fa", "#4caf50"], group: "style" },
  { id: "graphite", ru: "Графитовый блокнот", en: "Graphite Notebook", preview: ["#1e1e1e", "#ffd700"], group: "style" },
  { id: "retro", ru: "Ретро-волны", en: "Retro Waves", preview: ["#ffe5b4", "#9d4ed8"], group: "style" },
  { id: "mosaic", ru: "Геометрическая мозаика", en: "Geo Mosaic", preview: ["#f6f4fb", "#e11d48"], group: "style" },
  { id: "paper", ru: "Бумажные карточки", en: "Paper Cards", preview: ["#ffffff", "#ef6c00"], group: "style" },
];