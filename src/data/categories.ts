import { CategoryItem } from "../types";

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: "browsers", title: "Веб-браузеры", icon: "Globe", color: "blue" },
  { id: "communication", title: "Связь", icon: "MessageSquare", color: "indigo" },
  { id: "media", title: "Медиаплееры", icon: "Play", color: "pink" },
  { id: "multimedia", title: "Медиа и Захват", icon: "Video", color: "purple" },
  { id: "gaming", title: "Игры и Отладка", icon: "Gamepad2", color: "red" },
  { id: "remote", title: "Удаленный доступ", icon: "Monitor", color: "cyan" },
  { id: "network", title: "Сеть (Инженер)", icon: "Network", color: "orange" },
  { id: "drivers", title: "Драйверы", icon: "Cpu", color: "green" },
  { id: "virtualization", title: "Виртуализация", icon: "Boxes", color: "teal" },
  { id: "utilities", title: "Системные утилиты", icon: "Wrench", color: "yellow" },
  { id: "bootables", title: "Загрузочные ISO", icon: "Disc", color: "slate" },
  { id: "hardware", title: "Мониторинг железа", icon: "Activity", color: "emerald" },
  { id: "stress", title: "Стресс-тесты", icon: "Flame", color: "rose" },
];

export const COLOR_OPTIONS = [
  { value: "blue", label: "Синий" }, { value: "indigo", label: "Индиго" },
  { value: "pink", label: "Розовый" }, { value: "purple", label: "Фиолетовый" },
  { value: "red", label: "Красный" }, { value: "cyan", label: "Голубой" },
  { value: "orange", label: "Оранжевый" }, { value: "green", label: "Зелёный" },
  { value: "teal", label: "Бирюзовый" }, { value: "yellow", label: "Жёлтый" },
  { value: "slate", label: "Серый" }, { value: "emerald", label: "Изумрудный" },
  { value: "rose", label: "Алый" },
  { value: "gradient-cyan", label: "🌊 Бирюза" }, { value: "gradient-purple", label: "🔮 Фиолет" },
  { value: "gradient-orange", label: "🔥 Огонь" }, { value: "gradient-green", label: "🌿 Лес" },
  { value: "gradient-blue", label: "💎 Океан" }, { value: "gradient-sunset", label: "🌅 Закат" },
  { value: "gradient-ocean", label: "🌊 Море" }, { value: "gradient-fire", label: "🔥 Пламя" },
  { value: "gradient-forest", label: "🌲 Лес" }, { value: "gradient-royal", label: "👑 Королевский" },
];

export const ICON_OPTIONS = [
  { value: "Globe", label: "Глобус" }, { value: "MessageSquare", label: "Сообщение" },
  { value: "Play", label: "Play" }, { value: "Video", label: "Видео" },
  { value: "Gamepad2", label: "Геймпад" }, { value: "Monitor", label: "Монитор" },
  { value: "Network", label: "Сеть" }, { value: "Cpu", label: "CPU" },
  { value: "Boxes", label: "Коробки" }, { value: "Wrench", label: "Ключ" },
  { value: "Disc", label: "Диск" }, { value: "Activity", label: "Активность" },
  { value: "Flame", label: "Пламя" }, { value: "Folder", label: "Папка" },
  { value: "Shield", label: "Щит" }, { value: "Database", label: "База данных" },
  { value: "Terminal", label: "Терминал" }, { value: "Code", label: "Код" },
  { value: "Zap", label: "Молния" }, { value: "Lock", label: "Замок" },
  { value: "Key", label: "Ключ" }, { value: "Cloud", label: "Облако" },
  { value: "Server", label: "Сервер" }, { value: "HardDrive", label: "Диск" },
  { value: "Usb", label: "USB" }, { value: "Wifi", label: "WiFi" },
  { value: "Bluetooth", label: "Bluetooth" }, { value: "Camera", label: "Камера" },
  { value: "Music", label: "Музыка" }, { value: "Image", label: "Изображение" },
  { value: "FileText", label: "Документ" }, { value: "Settings", label: "Настройки" },
  { value: "Tool", label: "Инструмент" }, { value: "Cog", label: "Шестерня" },
  { value: "Package", label: "Пакет" }, { value: "Download", label: "Загрузка" },
  { value: "Upload", label: "Выгрузка" }, { value: "Archive", label: "Архив" },
  { value: "GitBranch", label: "Git" }, { value: "Bug", label: "Баг" },
  { value: "TestTube", label: "Тест" }, { value: "Microscope", label: "Микроскоп" },
  { value: "Rocket", label: "Ракета" }, { value: "Star", label: "Звезда" },
  { value: "Heart", label: "Сердце" }, { value: "Eye", label: "Глаз" },
  { value: "Brain", label: "Мозг" }, { value: "MemoryStick", label: "RAM" },
  { value: "Battery", label: "Батарея" }, { value: "Power", label: "Питание" },
  { value: "Plug", label: "Розетка" }, { value: "Cable", label: "Кабель" },
  { value: "Ethernet", label: "Ethernet" }, { value: "Fingerprint", label: "Отпечаток" },
  { value: "Scan", label: "Скан" }, { value: "Barcode", label: "Штрих-код" },
  { value: "QrCode", label: "QR-код" }, { value: "Film", label: "Плёнка" },
  { value: "Radio", label: "Радио" }, { value: "Tv", label: "ТВ" },
  { value: "Smartphone", label: "Смартфон" }, { value: "Tablet", label: "Планшет" },
  { value: "Laptop", label: "Ноутбук" }, { value: "Printer", label: "Принтер" },
  { value: "Scanner", label: "Сканер" },
];

export const COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  pink: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  green: "bg-green-500/10 text-green-400 border-green-500/20",
  teal: "bg-teal-500/10 text-teal-400 border-teal-500/20",
  yellow: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  slate: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  "gradient-cyan": "bg-gradient-to-r from-cyan-500/20 to-teal-500/20 text-cyan-400 border-cyan-500/30",
  "gradient-purple": "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
  "gradient-orange": "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border-orange-500/30",
  "gradient-green": "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30",
  "gradient-blue": "bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30",
  "gradient-sunset": "bg-gradient-to-r from-orange-500/20 via-pink-500/20 to-purple-500/20 text-orange-400 border-orange-500/30",
  "gradient-ocean": "bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-teal-500/20 text-cyan-400 border-cyan-500/30",
  "gradient-fire": "bg-gradient-to-r from-red-500/20 via-orange-500/20 to-yellow-500/20 text-red-400 border-red-500/30",
  "gradient-forest": "bg-gradient-to-r from-green-500/20 via-teal-500/20 to-emerald-500/20 text-green-400 border-green-500/30",
  "gradient-royal": "bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
};

export const ICON_TEXT_COLOR: Record<string, string> = {
  blue: "text-blue-400", indigo: "text-indigo-400", pink: "text-pink-400",
  purple: "text-purple-400", red: "text-red-400", cyan: "text-cyan-400",
  orange: "text-orange-400", green: "text-green-400", teal: "text-teal-400",
  yellow: "text-yellow-400", slate: "text-slate-400", emerald: "text-emerald-400",
  rose: "text-rose-400", "gradient-cyan": "text-cyan-400",
  "gradient-purple": "text-purple-400", "gradient-orange": "text-orange-400",
  "gradient-green": "text-green-400", "gradient-blue": "text-blue-400",
  "gradient-sunset": "text-orange-400", "gradient-ocean": "text-cyan-400",
  "gradient-fire": "text-red-400", "gradient-forest": "text-green-400",
  "gradient-royal": "text-purple-400",
};

export const DOT_COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-500", indigo: "bg-indigo-500", pink: "bg-pink-500",
  purple: "bg-purple-500", red: "bg-red-500", cyan: "bg-cyan-500",
  orange: "bg-orange-500", green: "bg-green-500", teal: "bg-teal-500",
  yellow: "bg-yellow-500", slate: "bg-slate-500", emerald: "bg-emerald-500",
  rose: "bg-rose-500", "gradient-cyan": "bg-gradient-to-r from-cyan-500 to-teal-500",
  "gradient-purple": "bg-gradient-to-r from-purple-500 to-pink-500",
  "gradient-orange": "bg-gradient-to-r from-orange-500 to-red-500",
  "gradient-green": "bg-gradient-to-r from-green-500 to-emerald-500",
  "gradient-blue": "bg-gradient-to-r from-blue-500 to-indigo-500",
  "gradient-sunset": "bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500",
  "gradient-ocean": "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500",
  "gradient-fire": "bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500",
  "gradient-forest": "bg-gradient-to-r from-green-500 via-teal-500 to-emerald-500",
  "gradient-royal": "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500",
};

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}
