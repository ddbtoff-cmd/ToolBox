export type AppCategory =
  | "browsers" | "communication" | "media" | "multimedia" | "gaming"
  | "remote" | "network" | "drivers" | "virtualization" | "utilities"
  | "bootables" | "hardware" | "stress";

export interface AppItem {
  id: string;
  name: string;
  relativePath: string;
  category: AppCategory;
  subGroup?: string;
  isCritical?: boolean;
}

export interface CategoryMeta {
  id: AppCategory;
  title: string;
  icon: string;
  color: string;
}