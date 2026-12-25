import { AppItem } from "../types";
import { AppCard } from "./AppCard";
import { Package } from "lucide-react";

interface Props { apps: AppItem[]; }

export const AppGrid: React.FC<Props> = ({ apps }) => {
  if (apps.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
        <Package className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium">Нет приложений</p>
        <p className="text-sm mt-1">Нажмите «Добавить», чтобы добавить первое</p>
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-y-auto pr-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {apps.map((app) => <AppCard key={app.id} app={app} />)}
      </div>
    </div>
  );
};