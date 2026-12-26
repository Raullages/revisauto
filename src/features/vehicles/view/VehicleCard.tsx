import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CarFront, Fuel, Gauge, type LucideIcon } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { Vehicle } from "../model/types";

type VehicleCardLayout = "featured" | "vertical";

const fuelLabels: Record<string, string> = {
  Gasolina: "Gasolina",
  Etanol: "Etanol",
  Flex: "Flex",
  Diesel: "Diesel",
  GNV: "GNV",
  Elétrico: "Elétrico",
  Híbrido: "Híbrido",
};

const colorSwatches: Record<string, string> = {
  prata: "#b9c1ca",
  cinza: "#8d98a6",
  preto: "#202a38",
  branco: "#f5f7fa",
  vermelho: "#d94848",
  azul: "#3974cf",
  verde: "#4a8a5b",
  amarelo: "#e6b642",
};

export function getVehicleColorSwatch(color: string | null) {
  if (!color) return "#cbd5e1";
  if (/^(#|rgb\(|hsl\()/i.test(color)) return color;
  return colorSwatches[color.trim().toLowerCase()] ?? "#cbd5e1";
}

export function VehiclePhotoFallback({ vehicle, layout }: { vehicle: Vehicle; layout: VehicleCardLayout }) {
  if (vehicle.photo_url) {
    return (
      <div className={cn("relative w-full overflow-hidden bg-slate-100 dark:bg-slate-800", layout === "featured" ? "aspect-[1.85] lg:aspect-auto lg:min-h-[360px]" : "aspect-[1.9] sm:aspect-[1.75] lg:aspect-[1.45]")}>
        <Image src={vehicle.photo_url} alt={`Foto do ${vehicle.brand} ${vehicle.model}`} fill sizes={layout === "featured" ? "(max-width: 1024px) 100vw, 45vw" : "(max-width: 768px) 100vw, 33vw"} unoptimized className="object-cover" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Foto indisponível para ${vehicle.brand} ${vehicle.model}`}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden bg-[#dceafa] text-blue-600 dark:bg-[#203953] dark:text-blue-300",
        layout === "featured" ? "aspect-[1.85] lg:aspect-auto lg:min-h-[360px]" : "aspect-[1.9] sm:aspect-[1.75] lg:aspect-[1.45]",
      )}
    >
      <div className="flex flex-col items-center gap-2 text-blue-700/75 dark:text-blue-200/75">
        <CarFront className="h-20 w-20 md:h-24 md:w-24" strokeWidth={1.2} aria-hidden="true" />
        <span className="text-xs font-medium md:text-sm">Foto indisponível</span>
      </div>
    </div>
  );
}

function VehicleFact({
  label,
  value,
  icon: Icon,
  color,
  index,
  layout,
  fullWidth = false,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  color?: string | null;
  index: number;
  layout: VehicleCardLayout;
  fullWidth?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5 border-[#dbe3ed] py-3 dark:border-slate-700 md:gap-3.5 md:py-3.5",
        fullWidth ? "col-span-2 border-t" : index % 2 === 0 ? "border-r pr-2.5 md:pr-4" : "pl-2.5 md:pl-4",
        !fullWidth && index < 2 && "border-b",
      )}
    >
      {Icon ? (
        <Icon className={cn("shrink-0 text-blue-600 dark:text-blue-400", layout === "featured" ? "h-6 w-6 md:h-8 md:w-8" : "h-5 w-5 md:h-6 md:w-6")} strokeWidth={1.9} aria-hidden="true" />
      ) : (
        <span
          className={cn("shrink-0 rounded-[9px] border border-slate-200 dark:border-slate-600", layout === "featured" ? "h-7 w-7 md:h-9 md:w-9" : "h-5 w-5 md:h-7 md:w-7")}
          style={{ backgroundColor: getVehicleColorSwatch(color ?? null) }}
          aria-hidden="true"
        />
      )}
      <span className="min-w-0">
        <span className="block text-xs leading-tight text-slate-500 dark:text-slate-400 md:text-sm">{label}</span>
        <span className={cn("mt-0.5 block truncate font-bold text-[#101d35] dark:text-white", layout === "featured" ? "text-sm md:text-lg" : "text-sm md:text-base")} title={value}>
          {value}
        </span>
      </span>
    </div>
  );
}

function VehicleFacts({ vehicle, layout }: { vehicle: Vehicle; layout: VehicleCardLayout }) {
  const facts = [
    { label: "Placa", value: vehicle.plate?.toUpperCase() || "—", icon: CarFront },
    { label: "Quilometragem atual", value: `${vehicle.current_km.toLocaleString("pt-BR")} km`, icon: Gauge },
    { label: "Combustível", value: fuelLabels[vehicle.fuel ?? ""] || vehicle.fuel || "—", icon: Fuel },
    { label: "Cor", value: vehicle.color || "—", color: vehicle.color },
  ];

  if (vehicle.average_consumption_km_l != null) {
    facts.push({
      label: "Consumo médio",
      value: `${vehicle.average_consumption_km_l.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} km/L`,
      icon: Gauge,
    });
  }

  return (
    <dl className="mt-4 grid grid-cols-2 border-t border-[#dbe3ed] dark:border-slate-700 md:mt-5">
      {facts.map((fact, index) => (
        <VehicleFact key={fact.label} {...fact} index={index} layout={layout} fullWidth={index === facts.length - 1 && facts.length % 2 === 1} />
      ))}
    </dl>
  );
}

export function VehicleCard({ vehicle, layout }: { vehicle: Vehicle; layout: VehicleCardLayout }) {
  const name = `${vehicle.brand} ${vehicle.model}`;

  return (
    <Link
      href={`/vehicles/${vehicle.id}`}
      aria-label={`Ver detalhes de ${name}`}
      className="group block h-full rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1422]"
    >
      <Card className={cn(
        "h-full overflow-hidden rounded-[18px] border-[#d5dfec] bg-white transition-[box-shadow,border-color] duration-200 group-hover:border-blue-200 group-hover:shadow-[0_8px_24px_rgba(31,65,112,0.10)] dark:border-slate-700 dark:bg-slate-900 dark:group-hover:border-slate-600",
        layout === "featured" && "lg:grid lg:grid-cols-[0.92fr_1.08fr]",
      )}>
        <VehiclePhotoFallback vehicle={vehicle} layout={layout} />

        <CardBody className={cn("flex min-w-0 flex-col", layout === "featured" ? "px-5 pb-4 pt-4 md:px-8 md:pb-5 md:pt-6" : "px-4 pb-4 pt-4 md:px-5")}>
          <div className="min-w-0">
            <h2 className={cn("line-clamp-2 break-words font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white", layout === "featured" ? "text-[1.7rem] md:text-[2rem]" : "text-xl md:text-[1.4rem]")} title={name}>
              {name}
            </h2>
            <p className={cn("mt-1 font-medium text-slate-500 dark:text-slate-400", layout === "featured" ? "text-lg md:text-xl" : "text-base md:text-lg")}>
              {vehicle.year}
            </p>
          </div>

          <VehicleFacts vehicle={vehicle} layout={layout} />

          <span className="mt-auto inline-flex min-h-11 items-center gap-2 border-t border-[#dbe3ed] pt-2 text-base font-semibold text-blue-600 dark:border-slate-700 dark:text-blue-400 md:text-lg">
            Ver detalhes <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </CardBody>
      </Card>
    </Link>
  );
}

export function VehicleCardSkeleton({ layout = "featured" }: { layout?: VehicleCardLayout }) {
  return (
    <Card className={cn("overflow-hidden rounded-[18px] border-[#d5dfec] p-0 dark:border-slate-700 dark:bg-slate-900", layout === "featured" && "md:grid md:grid-cols-[0.92fr_1.08fr]")}>
      <Skeleton className={cn("rounded-none", layout === "featured" ? "aspect-[1.85] lg:aspect-auto lg:min-h-[360px]" : "aspect-[1.9] sm:aspect-[1.75] lg:aspect-[1.45]")} />
      <CardBody className="space-y-4 p-5 md:p-7">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-1/4" />
        <div className="grid grid-cols-2 gap-3 pt-3">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
        <Skeleton className="h-10 w-36" />
      </CardBody>
    </Card>
  );
}
