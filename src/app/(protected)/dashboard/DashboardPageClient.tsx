"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CarFront,
  ChartNoAxesColumnIncreasing,
  Clock3,
  CircleGauge,
  Crown,
  Fuel,
  Grid2X2,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MetricStrip, type MetricItem } from "@/components/ui/MetricStrip";
import { SectionPanel } from "@/components/ui/SectionPanel";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { isPremiumTier } from "@/features/billing/model/plans";
import { useCurrentPlan } from "@/features/billing/viewmodel/useBilling";
import { useDashboard } from "@/features/dashboard/viewmodel/useDashboard";
import { useFuelStats } from "@/features/fuel/viewmodel/useFuel";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import type { Vehicle } from "@/features/vehicles/model/types";
import type { DashboardData } from "@/features/dashboard/services/dashboard.service";
import { MaintenanceCategoryIcon } from "@/features/maintenances/view/MaintenanceCategoryIcon";

type AttentionItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category?: string | null;
  kind: "urgent" | "upcoming" | "pending";
  badge: string;
};

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatMaintenanceMeta(date?: string | null, km?: number | null) {
  const parts: string[] = [];

  if (date) parts.push(new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR"));
  if (km && km > 0) parts.push(`${km.toLocaleString("pt-BR")} km`);

  return parts.join(" · ");
}

function VehiclePicker({
  vehicles,
  selectedVehicleId,
  totalPending,
  totalAlerts,
  onSelect,
}: {
  vehicles: Vehicle[];
  selectedVehicleId: string | null;
  totalPending: number;
  totalAlerts: number;
  onSelect: (id: string | null) => void;
}) {
  const allSelected = selectedVehicleId === null;

  return (
    <section aria-label="Selecionar veículo" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#101d35] dark:text-white md:text-lg">Veículos</h2>
        <Link href="/vehicles/new" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400">
          + Adicionar
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <button
          type="button"
          aria-pressed={allSelected}
          onClick={() => onSelect(null)}
          className={cn(
            "flex min-h-[104px] min-w-0 flex-col items-start rounded-[16px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1422] sm:p-4",
            allSelected ? "border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/40" : "border-[#d5dfec] bg-white hover:border-blue-200 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800",
          )}
        >
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", allSelected ? "bg-blue-600 text-white dark:bg-blue-500" : "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300")}><Grid2X2 className="h-5 w-5" aria-hidden="true" /></span>
          <span className="mt-2 block truncate text-sm font-bold text-[#101d35] dark:text-white">Visão geral</span>
          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">{vehicles.length} veículo{vehicles.length === 1 ? "" : "s"} · {totalPending} pendente{totalPending === 1 ? "" : "s"} · {totalAlerts} alerta{totalAlerts === 1 ? "" : "s"}</span>
        </button>

        {vehicles.map((vehicle) => {
          const selected = selectedVehicleId === vehicle.id;
          return (
            <button
              key={vehicle.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(vehicle.id)}
              className={cn(
                "flex min-h-[104px] min-w-0 flex-col items-start rounded-[16px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1422] sm:p-4",
                selected ? "border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/40" : "border-[#d5dfec] bg-white hover:border-blue-200 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800",
              )}
            >
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", selected ? "bg-blue-600 text-white dark:bg-blue-500" : "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300")}><CarFront className="h-5 w-5" aria-hidden="true" /></span>
              <span className="mt-2 block w-full truncate text-sm font-bold text-[#101d35] dark:text-white">{vehicle.brand} {vehicle.model}</span>
              <span className="mt-0.5 block w-full truncate text-xs text-slate-500 dark:text-slate-400">{vehicle.year}{vehicle.plate ? ` · ${vehicle.plate.toUpperCase()}` : ""}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function VehiclePickerSkeleton() {
  return <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-label="Carregando veículos">{[0, 1, 2, 3].map((item) => <div key={item} className="h-[104px] animate-pulse rounded-[16px] border border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900" />)}</div>;
}

function MaintenanceAttention({ item }: { item: AttentionItem }) {
  const tone = item.kind === "urgent" ? "red" : item.kind === "upcoming" ? "amber" : "blue";

  return (
    <Link
      href={item.href}
      className="grid grid-cols-[42px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-b border-[#dbe3ed] py-3.5 last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 md:grid-cols-[48px_minmax(0,1fr)_auto] md:gap-x-4 md:py-4"
    >
      <span className={cn("row-span-2 flex h-[42px] w-[42px] items-center justify-center rounded-xl md:h-12 md:w-12", tone === "red" ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300" : tone === "amber" ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300" : "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300")}>
        <MaintenanceCategoryIcon category={item.category} className="h-6 w-6" strokeWidth={2} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-bold text-[#101d35] dark:text-white md:text-base">{item.title}</span>
        <span className="mt-0.5 block truncate text-sm text-slate-600 dark:text-slate-300">{item.subtitle}</span>
      </span>
      <span className={cn("col-start-2 w-fit rounded-full px-3 py-1 text-xs font-bold md:col-start-auto md:row-span-2 md:self-center md:text-sm", tone === "red" ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300" : tone === "amber" ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" : "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300")}>
        {item.badge}
      </span>
    </Link>
  );
}

function RecentMaintenanceRow({ item }: { item: DashboardData["recentMaintenances"][number] }) {
  return (
    <Link
      href={`/maintenances/${item.id}`}
      className="grid min-h-[62px] grid-cols-[minmax(0,1fr)_auto_18px] items-center gap-2 border-b border-[#dbe3ed] py-2.5 last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 md:gap-4"
    >
      <span className="min-w-0">
        <span className="block line-clamp-1 text-[15px] font-bold text-[#101d35] dark:text-white md:text-base">{item.title}</span>
        <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-300">
          {item.maintenance_date ? new Date(`${item.maintenance_date}T12:00:00`).toLocaleDateString("pt-BR") : "Data não informada"}
        </span>
      </span>
      <span className="whitespace-nowrap text-sm font-bold text-[#101d35] dark:text-white md:text-base">{formatCurrency(item.amount)}</span>
      <ArrowRight className="h-5 w-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
    </Link>
  );
}

function PremiumBanner() {
  return (
    <section className="flex min-h-[96px] items-center gap-4 rounded-[18px] bg-[#112c50] px-5 py-4 text-white md:px-7">
      <Crown className="h-10 w-10 shrink-0 text-amber-400 md:h-11 md:w-11" strokeWidth={2.5} aria-hidden="true" />
      <span className="hidden h-[52px] w-px shrink-0 bg-white/70 md:block" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold leading-tight md:text-[1.45rem]">PessoAuto Premium</h2>
        <p className="mt-1 text-sm leading-snug text-blue-50 md:text-base">Acompanhe gastos, consumo e próximas trocas.</p>
      </div>
      <Link
        href="/premium"
        className="hidden min-h-[48px] shrink-0 items-center gap-3 rounded-xl border border-white/80 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:inline-flex md:text-base"
      >
        Ver plano Premium <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </Link>
      <Link
        href="/premium"
        aria-label="Ver plano Premium"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/70 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
      >
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </Link>
    </section>
  );
}

const attentionItemsFrom = (data: DashboardData): AttentionItem[] => [
  ...data.pendingHighPriority.slice(0, 1).map((item) => ({
    id: `high-${item.id}`,
    title: item.title,
    subtitle: `${item.vehicles?.brand} ${item.vehicles?.model} · Alta prioridade`,
    href: `/maintenances/${item.id}`,
    category: item.maintenance_categories?.name,
    kind: "pending" as const,
    badge: "Alta prioridade",
  })),
  ...data.overdueAlerts.slice(0, 2).map((item) => ({
    id: `overdue-${item.id}`,
    title: item.title,
    subtitle: `${item.vehicles?.brand} ${item.vehicles?.model} · ${formatMaintenanceMeta(item.next_change_date, item.next_change_km)}`,
    href: `/maintenances/${item.id}`,
    category: item.maintenance_categories?.name,
    kind: "urgent" as const,
    badge: "Vencido",
  })),
  ...data.upcomingAlerts.slice(0, 2).map((item) => ({
    id: `upcoming-${item.id}`,
    title: item.title,
    subtitle: `${item.vehicles?.brand} ${item.vehicles?.model} · ${formatMaintenanceMeta(item.next_change_date, item.next_change_km)}`,
    href: `/maintenances/${item.id}`,
    category: item.maintenance_categories?.name,
    kind: "upcoming" as const,
    badge: "Em breve",
  })),
  ...data.pendingRepairs.filter((item) => item.priority !== "high").slice(0, 1).map((item) => ({
    id: `pending-${item.id}`,
    title: item.title,
    subtitle: `${item.vehicles?.brand} ${item.vehicles?.model}`,
    href: `/maintenances/${item.id}`,
    category: item.maintenance_categories?.name,
    kind: "urgent" as const,
    badge: "Pendente",
  })),
].slice(0, 3);

const recentItemsFrom = (data: DashboardData) =>
  data.recentMaintenances.slice(0, 3);

export default function DashboardPageClient() {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const { data: plan, isLoading: loadingPlan } = useCurrentPlan();
  const { data: overviewData, isLoading: overviewLoading } = useDashboard();
  const { data: vehicles, isLoading: loadingVehicles } = useVehicles();
  const vehicleList = vehicles ?? [];
  const selectedVehicle = vehicleList.find((item) => item.id === selectedVehicleId);
  const selectedId = selectedVehicle?.id;
  const { data: selectedData, isLoading: selectedLoading } = useDashboard(selectedId);
  const { data: fuelStats } = useFuelStats(selectedId);
  const data = selectedVehicle ? selectedData : overviewData;
  const isPremium = isPremiumTier(plan?.subscription_tier);
  const isLoadingDashboard = overviewLoading || loadingPlan || loadingVehicles || Boolean(selectedVehicle && selectedLoading);
  const attentionItems = data ? attentionItemsFrom(data) : [];
  const recentItems = data ? recentItemsFrom(data) : [];

  const scopedMetrics: MetricItem[] = selectedVehicle && data ? [
    { label: "Manutenções", value: data.totalMaintenances, icon: Wrench, tone: "blue" },
    { label: "Pendentes", value: data.pendingCount, icon: Clock3, tone: "amber" },
    { label: "Alertas ativos", value: data.alertCount, icon: AlertTriangle, tone: "red" },
  ] : [];

  const premiumMetrics: MetricItem[] = [
    { label: "Gastos do mês", value: formatCurrency(data?.monthlySpending ?? 0), icon: CircleGauge, tone: "blue" },
    { label: "Gastos do ano", value: formatCurrency(data?.yearlySpending ?? 0), icon: ChartNoAxesColumnIncreasing, tone: "amber" },
    { label: "Combustível", value: fuelStats ? formatCurrency(fuelStats.total_spent) : "—", icon: Fuel, tone: "blue" },
    { label: "Média km/l", value: fuelStats?.avg_km_per_liter != null ? fuelStats.avg_km_per_liter.toFixed(1) : "—", icon: CircleGauge, tone: "red" },
    { label: "Abastecimentos", value: fuelStats?.log_count ?? 0, icon: Clock3, tone: "blue" },
    { label: "Próximas trocas", value: data?.upcomingChanges.length ?? 0, icon: CalendarClock, tone: "amber" },
  ];

  const mobileActions = [
    ...(vehicleList.length === 0
      ? [{ href: "/vehicles/new", label: "Cadastrar veículo", icon: CarFront, variant: "primary" as const }]
      : [
          { href: selectedVehicle ? `/fuel/new?vehicleId=${encodeURIComponent(selectedVehicle.id)}` : "/fuel/new", label: "Abastecimento", icon: Fuel, variant: "primary" as const },
          { href: "/maintenances/new", label: "Manutenção", icon: Wrench, variant: "secondary" as const },
        ]),
  ];

  if (isLoadingDashboard) {
    return (
      <div className="space-y-5 pb-[5.25rem] md:space-y-[22px] md:pb-0">
        <h1 className="text-3xl font-bold tracking-tight text-[#101d35] dark:text-white md:hidden">Dashboard</h1>
        <VehiclePickerSkeleton />
        <div className="h-28 animate-pulse rounded-[18px] border border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-[18px] border border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900" />
          <div className="h-64 animate-pulse rounded-[18px] border border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900" />
        </div>
        <MobileActionBar actions={mobileActions} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-5 pb-[5.25rem] md:space-y-[22px] md:pb-0">
      <div className="md:hidden">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Dashboard</h1>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          {selectedVehicle ? `${selectedVehicle.brand} ${selectedVehicle.model}` : `${vehicleList.length} veículo${vehicleList.length === 1 ? "" : "s"} na visão geral`}
        </p>
      </div>

      <VehiclePicker
        vehicles={vehicleList}
        selectedVehicleId={selectedVehicle?.id ?? null}
        totalPending={overviewData?.pendingCount ?? 0}
        totalAlerts={overviewData?.alertCount ?? 0}
        onSelect={setSelectedVehicleId}
      />

      {vehicleList.length > 0 && <div className="hidden justify-end gap-3 md:flex">
        <Link
          href={selectedVehicle ? `/fuel/new?vehicleId=${encodeURIComponent(selectedVehicle.id)}` : "/fuel/new"}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
        ><Fuel className="h-4 w-4" aria-hidden="true" /> Registrar abastecimento</Link>
        <Link href="/maintenances/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#c7d3e2] bg-white px-4 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"><Wrench className="h-4 w-4" aria-hidden="true" /> Registrar manutenção</Link>
      </div>}

      {selectedVehicle && <MetricStrip items={scopedMetrics} />}

      {isPremium && <MetricStrip items={premiumMetrics} compact className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" />}

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionPanel title="Atenção agora" href="/maintenances">
          {attentionItems.length > 0 ? (
            <div>
              {attentionItems.map((item) => <MaintenanceAttention key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="flex min-h-[112px] items-center gap-3 py-4 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </span>
              Nenhum alerta no momento.
            </div>
          )}
        </SectionPanel>

        <SectionPanel title="Últimas manutenções" href="/maintenances">
          {recentItems.length > 0 ? (
            <div>
              {recentItems.map((item) => <RecentMaintenanceRow key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="flex min-h-[112px] items-center justify-between gap-3 py-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">Nenhuma manutenção registrada.</p>
              <Link href="/maintenances/new" className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                Registrar
              </Link>
            </div>
          )}
        </SectionPanel>
      </div>

      {!isPremium && <PremiumBanner />}
      <MobileActionBar actions={mobileActions} />
    </div>
  );
}
