import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

export type MetricTone = "blue" | "amber" | "red";

export interface MetricItem {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone: MetricTone;
}

const tones: Record<MetricTone, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300",
  red: "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-300",
};

export function MetricStrip({
  items,
  className,
  compact = false,
}: {
  items: MetricItem[];
  className?: string;
  compact?: boolean;
}) {
  return (
    <section aria-label="Resumo do veículo">
      <Card className={cn("grid grid-cols-3 overflow-hidden rounded-[18px] border-[#d4dfed] bg-white dark:border-slate-700 dark:bg-slate-900", className)}>
      {items.map((item, index) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className={cn(
              "flex min-w-0 flex-col items-start gap-1 px-2.5 py-3 sm:px-4 md:flex-row md:items-center md:gap-5 md:px-7 md:py-5",
              compact && "md:gap-3 md:px-4",
              index > 0 && "border-l border-[#d8e1ed] dark:border-slate-700",
            )}
          >
            <span className={cn("hidden h-12 w-12 shrink-0 items-center justify-center rounded-[14px] md:flex", tones[item.tone])}>
              <Icon className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
            </span>
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl md:hidden", tones[item.tone])}>
              <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-medium leading-tight text-slate-600 dark:text-slate-300 sm:text-sm md:text-base">
                {item.label}
              </span>
              <span className={cn("mt-1 block text-xl font-bold leading-none tabular-nums text-[#101d35] dark:text-white md:mt-2", compact ? "md:text-2xl" : "md:text-[2rem]")}>
                {item.value}
              </span>
            </span>
          </div>
        );
      })}
      </Card>
    </section>
  );
}
