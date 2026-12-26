"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  ChevronDown,
  ClipboardList,
  Fuel,
  Gauge,
  Pencil,
  Palette,
  Plus,
  RotateCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useVehicle, useDeleteVehicle } from "@/features/vehicles/viewmodel/useVehicles";
import { useFuelLogsByVehicle } from "@/features/fuel/viewmodel/useFuel";
import { VehiclePhotoFallback, getVehicleColorSwatch } from "@/features/vehicles/view/VehicleCard";
import type { Vehicle } from "@/features/vehicles/model/types";
import type { FuelLogWithVehicle } from "@/features/fuel/model/types";
import type { LucideIcon } from "lucide-react";

const fuelLabels: Record<string, string> = {
  Gasolina: "Gasolina",
  Etanol: "Etanol",
  Flex: "Flex",
  Diesel: "Diesel",
  GNV: "GNV",
  Elétrico: "Elétrico",
  Híbrido: "Híbrido",
};

const fuelTypeLabels: Record<string, string> = {
  gasolina: "Gasolina",
  etanol: "Etanol",
  diesel: "Diesel",
  gnv: "GNV",
};

function formatCurrency(value: number) {
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatNumber(value: number, maximumFractionDigits = 3) {
  return Number(value).toLocaleString("pt-BR", { maximumFractionDigits });
}

function formatDate(value: string | null | undefined) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  if (parsed.getFullYear() !== Number(year) || parsed.getMonth() !== Number(month) - 1 || parsed.getDate() !== Number(day)) return null;
  return `${day}/${month}/${year}`;
}

function VehicleDetailSkeleton() {
  return (
    <div className="space-y-5 pb-24 md:space-y-6 md:pb-6" aria-label="Carregando detalhes do veículo">
      <div className="h-9 w-52 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 md:hidden" />
      <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900 lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <Skeleton className="aspect-[1.85] rounded-none lg:aspect-auto lg:min-h-[360px]" />
        <CardBody className="space-y-4 p-5 md:p-7">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <div className="space-y-3 pt-3">{[0, 1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-12" />)}</div>
        </CardBody>
      </Card>
      <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900">
        <CardHeader className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-xl" /><Skeleton className="h-6 w-40" /></CardHeader>
        <CardBody className="space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-14" />)}</CardBody>
      </Card>
    </div>
  );
}

function Specification({
  icon: Icon,
  label,
  children,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex min-w-0 items-center gap-3 border-b border-[#dbe3ed] py-3 dark:border-slate-700 ${className}`}>
      <Icon className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400 md:h-6 md:w-6" strokeWidth={1.9} aria-hidden="true" />
      <dt className="min-w-0 flex-1 text-sm text-slate-600 dark:text-slate-300 md:text-base">{label}</dt>
      <dd className="min-w-0 max-w-[52%] break-words text-right text-sm font-bold text-[#101d35] dark:text-white md:text-base">{children}</dd>
    </div>
  );
}

function VehicleAdditionalInfo({ vehicle }: { vehicle: Vehicle }) {
  const extras = [
    { label: "Chassi", value: vehicle.chassis },
    { label: "Renavam", value: vehicle.renavam },
    { label: "Hodômetro na compra", value: vehicle.purchase_km == null ? null : `${Number(vehicle.purchase_km).toLocaleString("pt-BR")} km` },
    { label: "Observações", value: vehicle.notes },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value?.trim()));

  if (extras.length === 0) return null;

  return (
    <details className="group mt-4 border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg text-sm font-semibold text-blue-700 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 [&::-webkit-details-marker]:hidden">
        <ClipboardList className="h-5 w-5" aria-hidden="true" />
        Mais informações
        <ChevronDown className="ml-auto h-5 w-5 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <dl className="mt-2 grid gap-3 border-t border-[#e4eaf2] pt-3 dark:border-slate-700 sm:grid-cols-2">
        {extras.map(({ label, value }) => (
          <div key={label} className={`min-w-0 ${label === "Observações" ? "sm:col-span-2" : ""}`}>
            <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
            <dd className="mt-1 break-words text-sm font-semibold leading-relaxed text-[#101d35] dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function VehicleDetailsCard({ vehicle }: { vehicle: Vehicle }) {
  const acquisitionDate = formatDate(vehicle.acquisition_date);
  const yearVersion = [vehicle.year, vehicle.version?.trim()].filter(Boolean).join(" · ");
  const colorStyle = getVehicleColorSwatch(vehicle.color);

  return (
    <Card className="min-w-0 overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900 lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <VehiclePhotoFallback vehicle={vehicle} layout="featured" />
      <CardBody className="min-w-0 px-4 pb-5 pt-4 sm:px-5 md:px-7 md:pb-6 md:pt-6">
        <h2 className="break-words text-[1.65rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white sm:text-[1.85rem] md:text-[2rem]">
          {vehicle.brand} {vehicle.model}
        </h2>
        <p className="mt-1 text-base font-medium text-slate-500 dark:text-slate-400 md:text-lg">{yearVersion}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-0 border-t border-[#dbe3ed] dark:border-slate-700 lg:mt-5 lg:grid-cols-1">
          <Specification icon={CarFront} label="Placa" className="border-r pr-3 lg:border-r-0 lg:pr-0">
            {vehicle.plate?.toUpperCase() || "—"}
          </Specification>
          <Specification icon={Gauge} label="Quilometragem" className="pl-3 lg:pl-0">
            {Number(vehicle.current_km).toLocaleString("pt-BR")} km
          </Specification>
          <Specification icon={Fuel} label="Combustível" className="border-r pr-3 lg:border-r-0 lg:pr-0">
            {vehicle.fuel ? fuelLabels[vehicle.fuel] || vehicle.fuel : "—"}
          </Specification>
          <Specification icon={Palette} label="Cor" className="pl-3 lg:pl-0">
            <span className="inline-flex items-center justify-end gap-2">
              <span className="h-5 w-5 shrink-0 rounded-full border border-slate-300 dark:border-slate-500" style={{ backgroundColor: colorStyle }} aria-hidden="true" />
              <span>{vehicle.color || "—"}</span>
            </span>
          </Specification>
          <Specification icon={CalendarDays} label="Data de aquisição" className="col-span-2 lg:col-span-1">
            {acquisitionDate || "—"}
          </Specification>
          <Specification icon={Gauge} label="Consumo médio" className="col-span-2 lg:col-span-1">
            {vehicle.average_consumption_km_l == null
              ? "—"
              : `${formatNumber(vehicle.average_consumption_km_l, 2)} km/L`}
          </Specification>
        </dl>
        <VehicleAdditionalInfo vehicle={vehicle} />
      </CardBody>
    </Card>
  );
}

function FuelHistoryItem({ fuel }: { fuel: FuelLogWithVehicle }) {
  const date = formatDate(fuel.date) || "Data não informada";
  const type = fuelTypeLabels[fuel.fuel_type] || fuel.fuel_type;
  const details = [
    Number.isFinite(Number(fuel.liters)) ? `${formatNumber(Number(fuel.liters))} L` : null,
    Number.isFinite(Number(fuel.odometer_km)) ? `${Number(fuel.odometer_km).toLocaleString("pt-BR")} km` : null,
    fuel.gas_station?.trim() || null,
  ].filter(Boolean);

  return (
    <Link href={`/fuel/${fuel.id}`} className="grid min-h-[76px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-[#dbe3ed] py-3.5 last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-base font-bold tabular-nums text-[#101d35] dark:text-white">{date}</span>
        <span className="text-sm text-slate-600 dark:text-slate-300">{type}</span>
      </div>
      <span className="row-span-2 whitespace-nowrap text-right text-base font-bold tabular-nums text-[#101d35] dark:text-white">{formatCurrency(Number(fuel.total_cost))}</span>
      <span className="min-w-0 break-words text-sm text-slate-500 dark:text-slate-400">{details.join(" · ") || "Detalhes não informados"}</span>
    </Link>
  );
}

function FuelHistory({
  vehicleId,
  logs,
  isLoading,
  error,
  onRetry,
  isFetching,
}: {
  vehicleId: string;
  logs?: FuelLogWithVehicle[];
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  isFetching: boolean;
}) {
  return (
    <Card className="min-w-0 overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardHeader className="flex items-center justify-between gap-3 border-b-[#dbe3ed] px-4 py-3.5 dark:border-b-slate-700 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><Fuel className="h-5 w-5" aria-hidden="true" /></span>
          <h2 className="text-lg font-bold text-[#101d35] dark:text-white sm:text-xl">Abastecimentos</h2>
        </div>
        <Link href={`/fuel/new?vehicleId=${encodeURIComponent(vehicleId)}`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600 sm:px-4">
          <Plus className="h-4 w-4" aria-hidden="true" /> Novo
        </Link>
      </CardHeader>

      {isLoading ? (
        <CardBody className="space-y-3 p-4 sm:p-5" aria-label="Carregando histórico de abastecimentos">
          {[0, 1, 2].map((item) => <Skeleton key={item} className="h-[70px]" />)}
        </CardBody>
      ) : error ? (
        <CardBody className="flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-slate-600 dark:text-slate-300">Não foi possível carregar os abastecimentos. Verifique sua conexão e tente novamente.</p>
          <Button variant="outline" size="sm" loading={isFetching} onClick={onRetry}><RotateCw className="mr-2 h-4 w-4" aria-hidden="true" /> Tentar novamente</Button>
        </CardBody>
      ) : logs?.length ? (
        <>
          <div className="hidden overflow-x-auto px-4 lg:block lg:px-5">
            <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
              <colgroup><col className="w-[15%]" /><col className="w-[16%]" /><col className="w-[12%]" /><col className="w-[17%]" /><col className="w-[22%]" /><col className="w-[18%]" /></colgroup>
              <thead><tr className="border-b border-[#dbe3ed] bg-[#f3f7fc] text-sm font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"><th scope="col" className="px-3 py-3">Data</th><th scope="col" className="px-3 py-3">Combustível</th><th scope="col" className="px-3 py-3">Litros</th><th scope="col" className="px-3 py-3">Hodômetro</th><th scope="col" className="px-3 py-3">Posto</th><th scope="col" className="px-3 py-3 text-right">Valor</th></tr></thead>
              <tbody>{logs.slice(0, 5).map((fuel) => <tr key={fuel.id} className="border-b border-[#dbe3ed] text-sm text-slate-700 last:border-0 dark:border-slate-700 dark:text-slate-200">
                <td className="px-3 py-3.5 tabular-nums"><Link href={`/fuel/${fuel.id}`} className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">{formatDate(fuel.date) || "—"}</Link></td>
                <td className="px-3 py-3.5">{fuelTypeLabels[fuel.fuel_type] || fuel.fuel_type}</td>
                <td className="px-3 py-3.5 tabular-nums">{formatNumber(Number(fuel.liters))} L</td>
                <td className="px-3 py-3.5 tabular-nums">{Number(fuel.odometer_km).toLocaleString("pt-BR")} km</td>
                <td className="px-3 py-3.5"><span className="block break-words">{fuel.gas_station?.trim() || "—"}</span></td>
                <td className="px-3 py-3.5 text-right font-bold tabular-nums text-[#101d35] dark:text-white">{formatCurrency(Number(fuel.total_cost))}</td>
              </tr>)}</tbody>
            </table>
          </div>
          <div className="px-4 lg:hidden">
            {logs.slice(0, 5).map((fuel) => <FuelHistoryItem key={fuel.id} fuel={fuel} />)}
          </div>
          {logs.length > 5 && <div className="border-t border-[#dbe3ed] px-4 py-2 text-center dark:border-slate-700 sm:px-5"><Link href="/fuel" className="inline-flex min-h-10 items-center text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">Ver todos os {logs.length} abastecimentos</Link></div>}
        </>
      ) : (
        <CardBody className="px-4 py-5 sm:px-6">
          <EmptyState
            title="Nenhum abastecimento registrado"
            description="Registre o primeiro abastecimento deste veículo."
            icon={<Image src="/images/pessoauto/posto.png" alt="" width={1774} height={887} className="mx-auto h-auto w-40 object-contain" />}
            className="py-4"
          />
        </CardBody>
      )}
    </Card>
  );
}

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: vehicle, isLoading, error, refetch } = useVehicle(id);
  const { mutateAsync: deleteVehicle, isPending: deleting } = useDeleteVehicle();
  const {
    data: fuelLogs,
    isLoading: fuelLoading,
    isFetching: fuelFetching,
    error: fuelError,
    refetch: refetchFuel,
  } = useFuelLogsByVehicle(id);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) return <VehicleDetailSkeleton />;

  if (error) {
    return (
      <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
        <CardBody className="flex flex-col items-start gap-3 p-5 md:p-7">
          <h1 className="text-xl font-bold text-[#101d35] dark:text-white">Não foi possível carregar o veículo</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p>
          <Button onClick={() => void refetch()}><RotateCw className="mr-2 h-4 w-4" aria-hidden="true" /> Tentar novamente</Button>
        </CardBody>
      </Card>
    );
  }

  if (!vehicle) {
    return (
      <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
        <CardBody className="p-5 md:p-7">
          <EmptyState title="Veículo não encontrado" description="O veículo pode ter sido removido ou você não tem acesso a ele." icon={<CarFront className="h-12 w-12" aria-hidden="true" />} action={<Link href="/vehicles" className="inline-flex min-h-11 items-center font-semibold text-blue-600 dark:text-blue-400">Voltar para veículos</Link>} />
        </CardBody>
      </Card>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteVehicle(vehicle.id);
      toast.success("Veículo removido");
      router.push("/vehicles");
    } catch {
      toast.error("Erro ao remover veículo");
    }
  };

  return (
    <div className="min-w-0 space-y-4 overflow-x-hidden pb-[calc(5.5rem+var(--safe-area-bottom))] md:space-y-5 md:overflow-visible md:pb-6">
      <header className="flex min-w-0 items-center justify-between gap-2 md:min-h-14">
        <Link href="/vehicles" className="inline-flex min-h-11 min-w-0 items-center gap-2 text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden dark:text-blue-400">
          <ArrowLeft className="h-6 w-6 shrink-0" aria-hidden="true" />
          <h1 className="truncate text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white">Detalhes do veículo</h1>
        </Link>
        <h1 className="hidden text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white md:block">Detalhes do veículo</h1>
        <Link href={`/vehicles/${vehicle.id}/edit`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:bg-slate-800 md:gap-2 md:rounded-[13px] md:border md:border-[#c7d3e2] md:bg-white md:px-4 md:text-[#14213a] md:hover:bg-slate-50 md:dark:border-slate-600 md:dark:bg-slate-900 md:dark:text-white md:dark:hover:bg-slate-800">
          <Pencil className="h-4 w-4" aria-hidden="true" /> Editar
        </Link>
      </header>

      <VehicleDetailsCard vehicle={vehicle} />
      <FuelHistory vehicleId={vehicle.id} logs={fuelLogs} isLoading={fuelLoading} error={fuelError} onRetry={() => void refetchFuel()} isFetching={fuelFetching} />

      <div className="border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
        {!confirmDelete ? (
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} className="text-red-600 hover:text-red-700 dark:text-red-400"><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />Remover veículo</Button>
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/30 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm font-medium text-red-800 dark:text-red-300">Tem certeza? As manutenções vinculadas serão removidas.</p>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>Cancelar</Button><Button size="sm" loading={deleting} onClick={handleDelete} className="bg-red-600 text-white hover:bg-red-700">Sim, remover</Button></div>
          </div>
        )}
      </div>
    </div>
  );
}
