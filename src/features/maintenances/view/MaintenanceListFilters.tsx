import { CarFront, ChevronDown } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/features/vehicles/model/types";
import type { MaintenanceStatus } from "../model/types";

const statusTabs: { value: MaintenanceStatus | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Pendentes" },
  { value: "scheduled", label: "Agendados" },
  { value: "completed", label: "Concluídos" },
];

export function MaintenanceStatusTabs({
  value,
  pendingCount,
  onChange,
  className,
}: {
  value: MaintenanceStatus | "all";
  pendingCount: number;
  onChange: (status: MaintenanceStatus | "all") => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Filtrar manutenções por status" className={cn("flex min-w-0 gap-1 overflow-x-auto", className)}>
      {statusTabs.map((tab) => {
        const selected = value === tab.value;

        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:px-4 md:text-base",
              selected
                ? "border-blue-600 font-bold text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white",
            )}
          >
            {tab.label}
            {tab.value === "pending" && pendingCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">
                {pendingCount > 99 ? "99+" : pendingCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function MaintenanceVehicleFilter({
  vehicles,
  value,
  onChange,
  className,
}: {
  vehicles: Vehicle[];
  value: string;
  onChange: (vehicleId: string) => void;
  className?: string;
}) {
  const selectId = useId();
  if (vehicles.length === 0) return null;

  return (
    <div className={cn("relative min-w-0", className)}>
      <CarFront className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600 dark:text-slate-300" aria-hidden="true" />
      <label htmlFor={selectId} className="sr-only">Filtrar por veículo</label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full appearance-none rounded-xl border border-[#c7d3e2] bg-white py-2 pl-10 pr-10 text-base text-[#14213a] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 md:text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-white"
      >
        <option value="">Todos os veículos</option>
        {vehicles.map((vehicle) => (
          <option key={vehicle.id} value={vehicle.id}>
            {vehicle.brand} {vehicle.model}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
    </div>
  );
}
