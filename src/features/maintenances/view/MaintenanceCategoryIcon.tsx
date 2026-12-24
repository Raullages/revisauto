import {
  Battery,
  CalendarCheck,
  Cog,
  Disc3,
  Droplets,
  Filter,
  MoveVertical,
  Paintbrush,
  Settings2,
  Wrench,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";

function normalizeCategory(category?: string | null) {
  return (category ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function getMaintenanceCategoryIcon(category?: string | null): LucideIcon {
  const name = normalizeCategory(category);

  if (/pneu|roda/.test(name)) return Disc3;
  if (/suspens|amortecedor/.test(name)) return MoveVertical;
  if (/oleo|lubrific/.test(name)) return Droplets;
  if (/eletric|alternador/.test(name)) return Zap;
  if (/freio|pastilha|disco/.test(name)) return Disc3;
  if (/motor/.test(name)) return Cog;
  if (/bateria/.test(name)) return Battery;
  if (/filtro/.test(name)) return Filter;
  if (/transmiss/.test(name)) return Settings2;
  if (/ar condicionado/.test(name)) return Wind;
  if (/funilaria|pintura/.test(name)) return Paintbrush;
  if (/revisao|inspecao|programada/.test(name)) return CalendarCheck;

  return Wrench;
}

export function MaintenanceCategoryIcon({
  category,
  className,
  strokeWidth = 1.9,
}: {
  category?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = getMaintenanceCategoryIcon(category);
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
