import { Wrench } from "lucide-react";
import type { MaintenanceWithRelations } from "../model/types";
import { MaintenanceCategoryIcon } from "./MaintenanceCategoryIcon";

export function MaintenanceServiceSummary({
  maintenance,
  compact = false,
}: {
  maintenance: MaintenanceWithRelations;
  compact?: boolean;
}) {
  const vehicleName = [maintenance.vehicles?.brand, maintenance.vehicles?.model].filter(Boolean).join(" ") || "Veículo não informado";
  const category = maintenance.maintenance_categories?.name || "Outros";

  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className={`flex shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300 ${compact ? "h-11 w-11" : "h-12 w-12"}`}>
        {maintenance.maintenance_categories?.name ? (
          <MaintenanceCategoryIcon category={maintenance.maintenance_categories.name} className={compact ? "h-6 w-6" : "h-6 w-6"} strokeWidth={1.9} />
        ) : (
          <Wrench className="h-6 w-6" strokeWidth={1.9} aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block break-words font-bold leading-snug text-[#101d35] dark:text-white ${compact ? "text-[15px]" : "text-base"}`} title={maintenance.title}>
          {maintenance.title}
        </span>
        <span className="mt-0.5 block break-words text-sm text-slate-600 dark:text-slate-300" title={vehicleName}>
          {vehicleName}
        </span>
        <span className="mt-0.5 block break-words text-xs text-slate-500 dark:text-slate-400">
          {category}{maintenance.workshop ? ` · Oficina: ${maintenance.workshop}` : ""}
        </span>
      </span>
    </div>
  );
}
