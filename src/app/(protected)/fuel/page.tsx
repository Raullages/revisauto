"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  CarFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Gauge,
  Plus,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { useFuelLogs } from "@/features/fuel/viewmodel/useFuel";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { FuelModuleTabs, FuelPremiumMenu } from "@/features/fuel/view/FuelModuleNavigation";
import type { FuelLogWithVehicle } from "@/features/fuel/model/types";
import type { Vehicle } from "@/features/vehicles/model/types";

const fuelTypeLabels: Record<string, string> = {
  gasolina: "Gasolina",
  etanol: "Etanol",
  diesel: "Diesel",
  gnv: "GNV",
};

function formatCurrency(value: number) {
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatNumber(value: number, digits = 2) {
  return Number(value).toLocaleString("pt-BR", { maximumFractionDigits: digits });
}

function getPricePerLiter(totalCost: number, liters: number, pricePerLiter: number | null) {
  return pricePerLiter ?? (liters > 0 ? totalCost / liters : 0);
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonthYear(date: Date) {
  const month = date.toLocaleDateString("pt-BR", { month: "long" });
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} de ${date.getFullYear()}`;
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function getFuelStats(logs: FuelLogWithVehicle[]) {
  if (logs.length === 0) return { total_spent: 0, total_liters: 0, avg_km_per_liter: null as number | null, lastKmPerLiter: null as number | null };

  const total_spent = logs.reduce((sum, log) => sum + Number(log.total_cost), 0);
  const total_liters = logs.reduce((sum, log) => sum + Number(log.liters), 0);
  const fullTanksAsc = logs
    .filter((log) => log.is_full_tank)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let avg_km_per_liter: number | null = null;
  if (fullTanksAsc.length >= 2) {
    const totalKm = fullTanksAsc.slice(1).reduce((sum, log, index) => sum + (log.odometer_km - fullTanksAsc[index].odometer_km), 0);
    const totalLitersFromSecond = fullTanksAsc.slice(1).reduce((sum, log) => sum + Number(log.liters), 0);
    if (totalLitersFromSecond > 0) avg_km_per_liter = Math.round((totalKm / totalLitersFromSecond) * 100) / 100;
  }

  let lastKmPerLiter: number | null = null;
  const fullTanksDesc = [...fullTanksAsc].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  if (fullTanksDesc.length >= 2) {
    const diff = fullTanksDesc[0].odometer_km - fullTanksDesc[1].odometer_km;
    if (diff > 0 && Number(fullTanksDesc[0].liters) > 0) lastKmPerLiter = Math.round((diff / fullTanksDesc[0].liters) * 100) / 100;
  }

  return { total_spent: Math.round(total_spent * 100) / 100, total_liters: Math.round(total_liters * 100) / 100, avg_km_per_liter, lastKmPerLiter };
}

function VehicleFilter({ vehicles, value, onChange }: { vehicles: Vehicle[]; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="relative min-w-0 flex-1">
      <CarFront className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-700 dark:text-slate-300" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">Filtrar por veículo</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className="min-h-12 w-full appearance-none rounded-xl border border-[#c7d3e2] bg-white py-2 pl-11 pr-10 text-base text-[#14213a] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-slate-600 dark:bg-slate-900 dark:text-white">
        <option value="">Todos os veículos</option>
        {vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.brand} {vehicle.model}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
    </div>
  );
}

function PeriodControls({ period, month, onPeriod, onMonth }: { period: "all" | "month"; month: Date; onPeriod: (value: "all" | "month") => void; onMonth: (value: Date) => void }) {
  const currentMonth = getMonthKey(new Date());
  const disabled = period === "all";
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl border border-[#c7d3e2] bg-white p-1 dark:border-slate-600 dark:bg-slate-900 sm:flex-none">
        <button type="button" aria-label="Mês anterior" disabled={disabled} onClick={() => onMonth(addMonths(month, -1))} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[#14213a] hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-white dark:hover:bg-slate-800"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
        <button type="button" onClick={() => onPeriod("month")} className={`inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:min-w-[205px] sm:px-4 sm:text-base ${period === "month" ? "text-blue-700 dark:text-blue-300" : "text-slate-700 dark:text-slate-200"}`}>
          <CalendarDays className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" /><span className="truncate">{formatMonthYear(month)}</span>
        </button>
        <button type="button" aria-label="Próximo mês" disabled={disabled || getMonthKey(month) === currentMonth} onClick={() => onMonth(addMonths(month, 1))} className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[#14213a] hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-white dark:hover:bg-slate-800"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
      <button type="button" aria-pressed={period === "all"} onClick={() => onPeriod(period === "all" ? "month" : "all")} className={`min-h-12 shrink-0 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:px-5 sm:text-base ${period === "all" ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300" : "border-[#c7d3e2] bg-white text-[#14213a] hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"}`}>Todos os meses</button>
    </div>
  );
}

function FuelIndicators({ stats }: { stats: ReturnType<typeof getFuelStats> }) {
  const metrics = [
    { label: "Total gasto", value: formatCurrency(stats.total_spent), icon: Wallet },
    { label: "Total de litros", value: `${formatNumber(stats.total_liters)} L`, icon: Droplet },
    { label: "Média (km/L)", value: stats.avg_km_per_liter == null ? "—" : `${formatNumber(stats.avg_km_per_liter)} km/L`, icon: Gauge },
    { label: "Última média (km/L)", value: stats.lastKmPerLiter == null ? "—" : `${formatNumber(stats.lastKmPerLiter)} km/L`, icon: Gauge },
  ];
  return (
    <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="grid grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }, index) => (
          <div key={label} className={`flex min-w-0 items-center gap-3 p-4 sm:gap-4 sm:p-5 xl:px-6 xl:py-6 ${index % 2 === 1 ? "border-l border-[#dbe3ed] dark:border-slate-700" : ""} ${index >= 2 ? "border-t border-[#dbe3ed] dark:border-slate-700 xl:border-t-0" : ""} ${index === 2 ? "xl:border-l" : ""}`}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eaf2ff] text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 sm:h-14 sm:w-14"><Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.8} aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-xs leading-snug text-slate-600 dark:text-slate-300 sm:text-sm">{label}</p>
              <p className="mt-1 whitespace-nowrap text-lg font-bold leading-tight tracking-[-0.02em] text-[#101d35] tabular-nums dark:text-white sm:text-xl xl:text-[1.35rem]">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function FuelEmptyState({ description }: { description: string }) {
  return (
    <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardBody className="flex min-h-[380px] flex-col items-center justify-center px-5 py-8 text-center sm:min-h-[430px] sm:px-8">
        <Image
          src="/images/pessoauto/posto.png"
          alt="Ilustração de um carro ao lado de uma bomba de combustível"
          width={1774}
          height={887}
          className="h-auto w-full max-w-[590px] object-contain"
        />
        <h2 className="mt-5 text-2xl font-bold tracking-[-0.025em] text-[#101d35] dark:text-white sm:mt-6 sm:text-[2rem]">Nenhum abastecimento</h2>
        <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">{description}</p>
      </CardBody>
    </Card>
  );
}

function FuelMobileCard({ fuel }: { fuel: FuelLogWithVehicle }) {
  const vehicleName = fuel.vehicles ? `${fuel.vehicles.brand} ${fuel.vehicles.model}` : "Veículo não informado";
  return (
    <Link href={`/fuel/${fuel.id}`} aria-label={`Ver abastecimento de ${vehicleName}, ${new Date(`${fuel.date}T12:00:00`).toLocaleDateString("pt-BR")}`} className="group block rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1422]">
      <Card className="rounded-[18px] border-[#d5dfec] bg-white transition-colors group-hover:border-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:group-hover:border-slate-600">
        <CardBody className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">{fuelTypeLabels[fuel.fuel_type] ?? fuel.fuel_type}</span>
                {fuel.is_full_tank && <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Tanque cheio</span>}
              </div>
              <p className="mt-2 break-words font-semibold text-[#101d35] dark:text-white">{vehicleName}</p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{new Date(`${fuel.date}T12:00:00`).toLocaleDateString("pt-BR")}{fuel.gas_station ? ` · ${fuel.gas_station}` : ""}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="whitespace-nowrap text-base font-bold tabular-nums text-[#101d35] dark:text-white">{formatCurrency(fuel.total_cost)}</p>
              <p className="mt-0.5 text-xs tabular-nums text-slate-600 dark:text-slate-400">{formatCurrency(getPricePerLiter(fuel.total_cost, fuel.liters, fuel.price_per_liter))}/L</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#dbe3ed] pt-3 text-[13px] dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400">Quantidade</span><span className="text-right font-medium tabular-nums text-slate-800 dark:text-slate-200">{formatNumber(Number(fuel.liters))} L</span>
            <span className="text-slate-500 dark:text-slate-400">Quilometragem</span><span className="text-right font-medium tabular-nums text-slate-800 dark:text-slate-200">{Number(fuel.odometer_km).toLocaleString("pt-BR")} km</span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

function FuelTable({ items }: { items: FuelLogWithVehicle[] }) {
  return (
    <Card className="hidden overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900 xl:block">
      <div className="flex items-center justify-between border-b border-[#dbe3ed] px-5 py-3 dark:border-slate-700"><h2 className="font-semibold text-[#101d35] dark:text-white">Histórico de abastecimentos</h2><p className="text-sm text-slate-500 dark:text-slate-400">{items.length} registro{items.length === 1 ? "" : "s"} encontrado{items.length === 1 ? "" : "s"}</p></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] table-fixed border-collapse text-left">
          <colgroup><col style={{ width: "15%" }} /><col style={{ width: "21%" }} /><col style={{ width: "15%" }} /><col style={{ width: "13%" }} /><col style={{ width: "13%" }} /><col style={{ width: "18%" }} /><col style={{ width: "5%" }} /></colgroup>
          <thead className="bg-[#edf3fb] text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"><tr><th scope="col" className="px-4 py-3">Data</th><th scope="col" className="px-3 py-3">Veículo</th><th scope="col" className="px-3 py-3">Combustível / posto</th><th scope="col" className="px-3 py-3">Litros / km</th><th scope="col" className="px-3 py-3">Preço / consumo</th><th scope="col" className="px-3 py-3 text-right">Valor total</th><th scope="col"><span className="sr-only">Ação</span></th></tr></thead>
          <tbody>{items.map((fuel) => <tr key={fuel.id} className="border-b border-[#dbe3ed] transition-colors last:border-b-0 hover:bg-blue-50/60 dark:border-slate-700 dark:hover:bg-slate-800/60">
            <td className="px-4 py-3.5 text-sm tabular-nums text-slate-700 dark:text-slate-300"><Link href={`/fuel/${fuel.id}`} className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">{new Date(`${fuel.date}T12:00:00`).toLocaleDateString("pt-BR")}</Link></td>
            <td className="px-3 py-3.5 text-sm font-medium text-[#101d35] dark:text-white">{fuel.vehicles ? `${fuel.vehicles.brand} ${fuel.vehicles.model}` : "Veículo não informado"}{fuel.is_full_tank && <span className="ml-2 inline-flex rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">Tanque cheio</span>}</td>
            <td className="px-3 py-3.5 text-sm text-slate-700 dark:text-slate-300"><span className="font-medium">{fuelTypeLabels[fuel.fuel_type] ?? fuel.fuel_type}</span><span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{fuel.gas_station || "Posto não informado"}</span></td>
            <td className="px-3 py-3.5 text-sm tabular-nums text-slate-700 dark:text-slate-300">{formatNumber(Number(fuel.liters))} L<span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{Number(fuel.odometer_km).toLocaleString("pt-BR")} km</span></td>
            <td className="px-3 py-3.5 text-sm tabular-nums text-slate-700 dark:text-slate-300">{formatCurrency(getPricePerLiter(fuel.total_cost, fuel.liters, fuel.price_per_liter))}/L<span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{fuel.is_full_tank ? "Tanque cheio" : "Consumo —"}</span></td>
            <td className="px-3 py-3.5 text-right text-base font-bold tabular-nums text-[#101d35] dark:text-white">{formatCurrency(fuel.total_cost)}</td>
            <td className="px-2 py-3.5 text-center"><Link href={`/fuel/${fuel.id}`} aria-label={`Abrir abastecimento de ${fuel.vehicles?.brand ?? "veículo"} ${fuel.vehicles?.model ?? ""}`} className="inline-flex min-h-11 min-w-9 items-center justify-center rounded-lg text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:text-blue-300"><ChevronRight className="h-5 w-5" aria-hidden="true" /></Link></td>
          </tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}

function LoadingState() {
  return <div className="space-y-4" aria-label="Carregando abastecimentos"><Skeleton className="h-14 rounded-[18px]" /><Skeleton className="h-32 rounded-[18px]" /><div className="hidden space-y-2 xl:block"><Skeleton className="h-12" /><Skeleton className="h-20" /></div><div className="space-y-3 xl:hidden">{[1, 2].map((item) => <Skeleton key={item} className="h-36 rounded-[18px]" />)}</div></div>;
}

export default function FuelPage() {
  const { data: fuelLogs, isLoading, error: fuelError, isFetching, refetch } = useFuelLogs();
  const { data: vehicles, isLoading: vehiclesLoading, error: vehicleError, refetch: refetchVehicles } = useVehicles();
  const [vehicleFilter, setVehicleFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState<"all" | "month">("month");
  const [selectedMonth, setSelectedMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const vehicleList = vehicles ?? [];
  const records = fuelLogs ?? [];
  const selectedMonthKey = getMonthKey(selectedMonth);
  const filtered = records
    .filter((fuel) => !vehicleFilter || fuel.vehicle_id === vehicleFilter)
    .filter((fuel) => periodFilter === "all" || fuel.date.slice(0, 7) === selectedMonthKey);
  const stats = getFuelStats(filtered);
  const hasVehicles = vehicleList.length > 0;
  const error = fuelError || vehicleError;
  const retry = () => { void refetch(); void refetchVehicles(); };
  const noResultsDescription = records.length === 0
    ? periodFilter === "all" ? "Nenhum abastecimento registrado no histórico." : "Registre um abastecimento ou consulte outro mês."
    : vehicleFilter
      ? `Nenhum abastecimento para este veículo ${periodFilter === "all" ? "no histórico." : "neste mês."}`
      : periodFilter === "all" ? "Nenhum abastecimento registrado no histórico." : "Registre um abastecimento ou consulte outro mês.";

  if (isLoading || vehiclesLoading) return <div className="space-y-4"><div className="md:hidden"><h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Abastecimentos</h1><p className="mt-1 text-base text-slate-500 dark:text-slate-400">Carregando histórico...</p></div><LoadingState /></div>;

  if (error) return <div className="space-y-4"><div className="md:hidden"><h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Abastecimentos</h1></div><Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="flex flex-col items-start gap-3 p-5 md:p-7"><TriangleAlert className="h-8 w-8 text-amber-600 dark:text-amber-300" aria-hidden="true" /><div><h2 className="font-bold text-[#101d35] dark:text-white">Não foi possível carregar os abastecimentos</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p></div><Button onClick={retry} loading={isFetching}>Tentar novamente</Button></CardBody></Card></div>;

  if (!hasVehicles) return <div className="space-y-4"><div className="md:hidden"><h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Abastecimentos</h1></div><FuelEmptyState description="Cadastre um veículo para começar a registrar seus abastecimentos." /><MobileActionBar framed={false} size="large" actions={[{ href: "/vehicles/new", label: "Cadastrar veículo", icon: CarFront, variant: "primary" }]} /></div>;

  return (
    <div className="space-y-4 pb-24 md:space-y-5 md:pb-0">
      <div className="flex items-center justify-between gap-3 xl:hidden">
        <h1 className="min-w-0 text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white md:hidden">Abastecimentos</h1>
        <span className="hidden min-w-0 flex-1 md:block" />
        <FuelPremiumMenu activeHref="/fuel" />
      </div>

      <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="hidden px-1 pt-1 xl:block"><FuelModuleTabs activeHref="/fuel" /></div>
        <CardBody className="space-y-3 p-3 sm:p-4 xl:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <VehicleFilter vehicles={vehicleList} value={vehicleFilter} onChange={setVehicleFilter} />
            <PeriodControls period={periodFilter} month={selectedMonth} onPeriod={setPeriodFilter} onMonth={setSelectedMonth} />
          </div>
        </CardBody>
      </Card>

      <FuelIndicators stats={stats} />

      {filtered.length === 0 ? <FuelEmptyState description={noResultsDescription} /> : <>
        <FuelTable items={filtered} />
        <div className="space-y-3 xl:hidden" aria-label={`${filtered.length} abastecimentos encontrados`}>
          <p className="px-1 text-sm text-slate-500 dark:text-slate-400">{filtered.length} registro{filtered.length === 1 ? "" : "s"} encontrado{filtered.length === 1 ? "" : "s"}</p>
          {filtered.map((fuel) => <FuelMobileCard key={fuel.id} fuel={fuel} />)}
        </div>
      </>}
      <MobileActionBar framed={false} size="large" actions={[{ href: "/fuel/new", label: "Novo abastecimento", icon: Plus, variant: "primary" }]} />
    </div>
  );
}
