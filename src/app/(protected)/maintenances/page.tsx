"use client";

import { useState } from "react";
import { CalendarDays, CarFront, ChevronRight, CircleGauge, Plus, TriangleAlert, Wrench } from "lucide-react";
import Link from "next/link";
import { useMaintenances } from "@/features/maintenances/viewmodel/useMaintenances";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import type { MaintenanceStatus, MaintenanceWithRelations } from "@/features/maintenances/model/types";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { MaintenanceStatusTabs, MaintenanceVehicleFilter } from "@/features/maintenances/view/MaintenanceListFilters";
import { MaintenanceServiceSummary } from "@/features/maintenances/view/MaintenanceServiceSummary";
import { MaintenancePriorityBadge, MaintenanceStatusBadge, OverdueBadge } from "@/features/maintenances/view/MaintenanceStatusBadge";

function formatCurrency(value: number) {
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(date: string | null) {
  if (!date) return "—";
  const [year, month, day] = date.split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
}

function formatKilometres(value: number) {
  return `${Number(value).toLocaleString("pt-BR")} km`;
}

function isOverdue(maintenance: Pick<MaintenanceWithRelations, "next_change_km" | "next_change_date" | "vehicle_km">) {
  const today = new Date().toISOString().split("T")[0];
  const kmOverdue = maintenance.next_change_km != null && maintenance.next_change_km > 0 && maintenance.next_change_km <= maintenance.vehicle_km;
  const dateOverdue = maintenance.next_change_date != null && maintenance.next_change_date <= today;
  return kmOverdue || dateOverdue;
}

function StatusIndicators({ maintenance }: { maintenance: MaintenanceWithRelations }) {
  const overdue = maintenance.status !== "pending" && isOverdue(maintenance);

  return (
    <div className="flex flex-col items-start gap-1.5">
      <MaintenanceStatusBadge status={maintenance.status} />
      {maintenance.status === "pending" && <MaintenancePriorityBadge priority={maintenance.priority} />}
      {overdue && <OverdueBadge />}
    </div>
  );
}

function MaintenanceLoadingState() {
  return (
    <div aria-label="Carregando manutenções" className="space-y-4">
      <div className="hidden space-y-4 xl:block">
        <Skeleton className="h-6 w-56" />
        <div className="rounded-[18px] border border-[#d5dfec] bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between gap-5">
            <Skeleton className="h-12 w-[430px]" />
            <Skeleton className="h-12 w-[250px]" />
          </div>
          <Skeleton className="mb-3 h-11" />
          {[1, 2, 3].map((row) => <Skeleton key={row} className="mb-2 h-[82px] rounded-xl" />)}
        </div>
      </div>
      <div className="space-y-3 xl:hidden">
        {[1, 2, 3].map((row) => (
          <Card key={row} className="overflow-hidden rounded-[18px] border-[#d5dfec] p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex gap-3">
              <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-8 w-24 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-6 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}

function MaintenanceMobileCard({ maintenance }: { maintenance: MaintenanceWithRelations }) {
  const highPriority = maintenance.status === "pending" && maintenance.priority === "high";

  return (
    <Link
      href={`/maintenances/${maintenance.id}`}
      aria-label={`Ver detalhes: ${maintenance.title}`}
      className="group block rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1422]"
    >
      <Card className={`h-full overflow-hidden rounded-[18px] border-[#d5dfec] transition-colors group-hover:border-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:group-hover:border-slate-600 ${highPriority ? "bg-amber-50/70 dark:bg-amber-950/15" : "bg-white"}`}>
        <CardBody className="p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <MaintenanceServiceSummary maintenance={maintenance} compact />
            <StatusIndicators maintenance={maintenance} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] tabular-nums text-slate-700 dark:text-slate-300">
              <CalendarDays className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-400" aria-hidden="true" />
              {formatDate(maintenance.maintenance_date)}
            </span>
            <span className="h-5 w-px shrink-0 bg-[#d3deeb] dark:bg-slate-700" aria-hidden="true" />
            <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] tabular-nums text-slate-700 dark:text-slate-300">
              <CircleGauge className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-400" aria-hidden="true" />
              <span className="truncate">{formatKilometres(maintenance.vehicle_km)}</span>
            </span>
            <span className="ml-auto inline-flex items-center gap-1 whitespace-nowrap text-sm font-bold tabular-nums text-[#101d35] dark:text-white">
              {formatCurrency(maintenance.amount)}
              <ChevronRight className="h-5 w-5 text-slate-600 dark:text-slate-400" aria-hidden="true" />
            </span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

function MaintenanceTable({
  items,
  statusFilter,
  pendingCount,
  onStatusChange,
  vehicles,
  vehicleFilter,
  onVehicleChange,
}: {
  items: MaintenanceWithRelations[];
  statusFilter: MaintenanceStatus | "all";
  pendingCount: number;
  onStatusChange: (status: MaintenanceStatus | "all") => void;
  vehicles: NonNullable<ReturnType<typeof useVehicles>["data"]>;
  vehicleFilter: string;
  onVehicleChange: (vehicleId: string) => void;
}) {
  return (
    <Card className="hidden overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900 xl:block">
      <div className="flex items-center justify-between gap-5 border-b border-[#dbe3ed] px-5 py-2 dark:border-slate-700">
        <MaintenanceStatusTabs value={statusFilter} pendingCount={pendingCount} onChange={onStatusChange} />
        <MaintenanceVehicleFilter vehicles={vehicles} value={vehicleFilter} onChange={onVehicleChange} className="w-[270px] shrink-0" />
      </div>

      {items.length === 0 ? (
        <CardBody className="p-5 md:p-7">
          <EmptyState
            icon={<Wrench className="h-10 w-10 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
            title="Nenhuma manutenção encontrada"
            description={getEmptyDescription(statusFilter, vehicleFilter)}
            action={<Link href="/maintenances/new" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Nova manutenção</Link>}
          />
        </CardBody>
      ) : (
        <div className="overflow-hidden">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col style={{ width: "36%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "5%" }} />
            </colgroup>
            <thead className="bg-[#edf3fb] text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <tr>
                <th scope="col" className="px-4 py-3.5">Serviço</th>
                <th scope="col" className="px-3 py-3.5">Status</th>
                <th scope="col" className="px-3 py-3.5">Data</th>
                <th scope="col" className="px-3 py-3.5">Quilometragem</th>
                <th scope="col" className="px-3 py-3.5 text-right">Valor</th>
                <th scope="col" className="px-2 py-3.5"><span className="sr-only">Ação</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((maintenance) => {
                const highPriority = maintenance.status === "pending" && maintenance.priority === "high";

                return (
                  <tr
                    key={maintenance.id}
                    className={`border-b border-[#dbe3ed] transition-colors hover:bg-blue-50/60 last:border-b-0 dark:border-slate-700 dark:hover:bg-slate-800/60 ${highPriority ? "bg-amber-50/70 dark:bg-amber-950/15" : ""}`}
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <Link
                        href={`/maintenances/${maintenance.id}`}
                        aria-label={`Ver detalhes: ${maintenance.title}`}
                        className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <MaintenanceServiceSummary maintenance={maintenance} compact />
                      </Link>
                    </td>
                    <td className="px-3 py-3.5 align-middle"><StatusIndicators maintenance={maintenance} /></td>
                    <td className="px-3 py-3.5 align-middle text-sm tabular-nums text-slate-700 dark:text-slate-300">
                      {formatDate(maintenance.maintenance_date)}
                    </td>
                    <td className="px-3 py-3.5 align-middle text-sm tabular-nums text-slate-700 dark:text-slate-300">
                      {formatKilometres(maintenance.vehicle_km)}
                    </td>
                    <td className="px-3 py-3.5 text-right align-middle text-base font-bold tabular-nums text-[#101d35] dark:text-white">
                      {formatCurrency(maintenance.amount)}
                    </td>
                    <td className="px-2 py-3.5 text-center align-middle">
                      <Link
                        href={`/maintenances/${maintenance.id}`}
                        aria-label={`Abrir ${maintenance.title}`}
                        className="inline-flex min-h-11 min-w-9 items-center justify-center rounded-lg text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:text-blue-300"
                      >
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function getEmptyDescription(statusFilter: MaintenanceStatus | "all", vehicleFilter: string) {
  if (statusFilter !== "all") {
    const label = statusFilter === "pending" ? "pendente" : statusFilter === "scheduled" ? "agendada" : "concluída";
    return `Nenhum serviço com status ${label}${vehicleFilter ? " para este veículo" : ""}.`;
  }
  if (vehicleFilter) return "Nenhuma manutenção registrada para este veículo.";
  return "Registre sua primeira manutenção.";
}

export default function MaintenancesPage() {
  const { data: maintenances, isLoading, error: maintenanceError, isFetching, refetch: refetchMaintenances } = useMaintenances();
  const { data: vehicles, isLoading: vehiclesLoading, error: vehiclesError, refetch: refetchVehicles } = useVehicles();
  const [vehicleFilter, setVehicleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<MaintenanceStatus | "all">("all");

  const vehicleList = vehicles ?? [];
  const records = maintenances ?? [];
  const filtered = records
    .filter((maintenance) => !vehicleFilter || maintenance.vehicle_id === vehicleFilter)
    .filter((maintenance) => statusFilter === "all" || maintenance.status === statusFilter);
  const pendingCount = records.filter((maintenance) => maintenance.status === "pending").length;
  const hasVehicles = vehicleList.length > 0;
  const loading = isLoading || vehiclesLoading;
  const error = maintenanceError || vehiclesError;
  const mobileAction = hasVehicles
    ? [{ href: "/maintenances/new", label: "Nova manutenção", icon: Plus, variant: "primary" as const }]
    : [{ href: "/vehicles/new", label: "Cadastrar veículo", icon: CarFront, variant: "primary" as const }];
  const countLabel = `${filtered.length} serviço${filtered.length === 1 ? "" : "s"} encontrado${filtered.length === 1 ? "" : "s"}`;

  const retry = () => {
    void refetchMaintenances();
    void refetchVehicles();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="space-y-2 xl:hidden">
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Manutenções</h1>
          <p className="text-base text-slate-500 dark:text-slate-400">Carregando serviços...</p>
        </div>
        <MaintenanceLoadingState />
        <MobileActionBar actions={mobileAction} framed={false} size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-5">
        <div className="xl:hidden">
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Manutenções</h1>
        </div>
        <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
          <CardBody className="flex flex-col items-start gap-3 p-5 md:p-7">
            <TriangleAlert className="h-8 w-8 text-amber-600 dark:text-amber-300" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-[#101d35] dark:text-white">Não foi possível carregar as manutenções</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p>
            </div>
            <Button onClick={retry} loading={isFetching}>Tentar novamente</Button>
          </CardBody>
        </Card>
        <MobileActionBar actions={mobileAction} framed={false} size="large" />
      </div>
    );
  }

  if (!hasVehicles) {
    return (
      <div className="space-y-5">
        <div className="xl:hidden">
          <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Manutenções</h1>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">0 serviços encontrados</p>
        </div>
        <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
          <CardBody className="p-5 md:p-7">
            <EmptyState
              icon={<CarFront className="h-12 w-12 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
              title="Cadastre um veículo primeiro"
              description="Você precisa ter pelo menos um veículo para registrar manutenções."
              action={(
                <Link href="/vehicles/new" className="hidden min-h-12 items-center rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:inline-flex">
                  Cadastrar veículo
                </Link>
              )}
            />
          </CardBody>
        </Card>
        <MobileActionBar actions={mobileAction} framed={false} size="large" />
      </div>
    );
  }

  const noResultsDescription = getEmptyDescription(statusFilter, vehicleFilter);

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="xl:hidden">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Manutenções</h1>
      </div>
      <p className="text-base text-slate-500 dark:text-slate-400">{countLabel}</p>

      <div className="space-y-3 xl:hidden">
        <MaintenanceVehicleFilter vehicles={vehicleList} value={vehicleFilter} onChange={setVehicleFilter} />
        <div className="-mx-4 border-b border-[#ccd8e8] px-4 dark:border-slate-700">
          <MaintenanceStatusTabs
            value={statusFilter}
            pendingCount={pendingCount}
            onChange={setStatusFilter}
            className="-mb-px"
          />
        </div>
      </div>

      <MaintenanceTable
        items={filtered}
        statusFilter={statusFilter}
        pendingCount={pendingCount}
        onStatusChange={setStatusFilter}
        vehicles={vehicleList}
        vehicleFilter={vehicleFilter}
        onVehicleChange={setVehicleFilter}
      />

      <div className="space-y-3 xl:hidden" id="maintenance-results">
        {filtered.length === 0 ? (
          <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
            <CardBody className="p-5">
              <EmptyState
                icon={<Wrench className="h-10 w-10 text-blue-600 dark:text-blue-400" aria-hidden="true" />}
                title="Nenhuma manutenção encontrada"
                description={noResultsDescription}
                action={<Link href="/maintenances/new" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Nova manutenção</Link>}
              />
            </CardBody>
          </Card>
        ) : (
          filtered.map((maintenance) => <MaintenanceMobileCard key={maintenance.id} maintenance={maintenance} />)
        )}
      </div>

      <MobileActionBar
        actions={mobileAction}
        framed={false}
        size="large"
      />
    </div>
  );
}
