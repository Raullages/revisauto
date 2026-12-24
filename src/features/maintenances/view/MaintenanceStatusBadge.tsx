import { CalendarDays, Check, CircleHelp, Clock3, Flag, TriangleAlert, type LucideIcon } from "lucide-react";
import type { MaintenancePriority, MaintenanceStatus } from "../model/types";
import { cn } from "@/lib/utils";

export type StatusPresentation = {
  label: string;
  icon: LucideIcon;
  className: string;
  indicatorClassName: string;
};

const statusPresentation: Record<MaintenanceStatus, StatusPresentation> = {
  completed: {
    label: "Concluído",
    icon: Check,
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    indicatorClassName: "bg-emerald-500",
  },
  pending: {
    label: "Pendente",
    icon: Clock3,
    className: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
    indicatorClassName: "bg-amber-500",
  },
  scheduled: {
    label: "Agendado",
    icon: CalendarDays,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
    indicatorClassName: "bg-blue-500",
  },
};

export function getMaintenanceStatusPresentation(status: MaintenanceStatus | string): StatusPresentation {
  return statusPresentation[status as MaintenanceStatus] ?? {
    label: status || "Status desconhecido",
    icon: CircleHelp,
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    indicatorClassName: "bg-slate-400",
  };
}

export function MaintenanceStatusBadge({ status }: { status: MaintenanceStatus | string }) {
  const presentation = getMaintenanceStatusPresentation(status);
  const Icon = presentation.icon;

  return (
    <span className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap md:text-sm", presentation.className)}>
      <Icon className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      {presentation.label}
    </span>
  );
}

export function MaintenancePriorityBadge({ priority }: { priority: MaintenancePriority | string }) {
  const labels: Record<string, string> = { high: "Alta prioridade", medium: "Média", low: "Baixa" };
  const tones: Record<string, string> = {
    high: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
    medium: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
    low: "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300",
  };
  const label = labels[priority] ?? priority;

  return (
    <span className={cn("inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", tones[priority] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300")}>
      {priority === "high" && <Flag className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />}
      {label}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
      <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
      Vencido
    </span>
  );
}
