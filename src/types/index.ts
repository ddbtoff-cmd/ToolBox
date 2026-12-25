export type AppCategory =
  | "browsers" | "communication" | "media" | "multimedia" | "gaming"
  | "remote" | "network" | "drivers" | "virtualization" | "utilities"
  | "bootables" | "hardware" | "stress";

export type TileSize = "md" | "lg" | "xl";
export type FilterBy = "all" | "favorites" | "withDescription";

export const ALL_PACK_ID = "__all__";

export interface CategoryItem {
  id: AppCategory | string;
  title: string;
  icon: string;
  color: string;
  imagePath?: string;
}

export interface CategoryPack {
  id: string;
  title: string;
  parentId?: string | null;
  imagePath?: string;
  categoryIds: string[];
  isSystem?: boolean;
  createdAt?: number;
}

export interface AppItem {
  id: string;
  name: string;
  relativePath: string;
  category: AppCategory | string;
  description?: string;
  iconPath?: string;
  isCritical?: boolean;
  isFavorite?: boolean;
  runAsAdmin?: boolean;
  fileSize?: number;
  addedAt?: number;
  isBroken?: boolean;
}

export interface ManifestData {
  apps: AppItem[];
  categories: CategoryItem[];
  packs: CategoryPack[];
  activePackId: string;
  tileSize?: TileSize;
  filterBy?: FilterBy;
  theme?: string;
  language?: "ru" | "en";
  hotkeys?: Record<string, string>;
}
