"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  Droplet,
  FileText,
  Fuel,
  Gauge,
  MapPin,
  Pencil,
  Tag,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFuelLog, useDeleteFuelLog } from "@/features/fuel/viewmodel/useFuel";
import type { LucideIcon } from "lucide-react";

const fuelTypeLabels: Record<string, string> = {
  gasolina: "Gasolina",
  etanol: "Etanol",
  diesel: "Diesel",
  gnv: "GNV",
};

function formatCurrency(value: number | null | undefined) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  return Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDate(value: string | null | undefined) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
  return `${day}/${month}/${year}`;
}

function formatLitres(value: number) {
  if (!Number.isFinite(Number(value))) return "—";
  return `${Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 3 })} L`;
}

function FuelDetailSkeleton() {
  return (
    <div className="space-y-4 pb-[calc(5.5rem+var(--safe-area-bottom))] md:space-y-5 md:pb-6" aria-label="Carregando detalhes do abastecimento">
      <div className="h-9 w-44 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 md:hidden" />
      <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900">
        <CardBody className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-4 p-4 sm:grid-cols-[60px_minmax(0,1fr)_auto] sm:p-6"><Skeleton className="h-[52px] w-[52px] rounded-2xl" /><div className="space-y-2"><Skeleton className="h-6 w-28" /><Skeleton className="h-8 w-48" /></div><Skeleton className="col-start-2 h-12 w-36 border-t pt-3 sm:col-start-auto sm:border-l sm:border-t-0" /></CardBody>
      </Card>
      <Card className="rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900"><CardHeader><Skeleton className="h-7 w-64" /></CardHeader><CardBody className="space-y-3">{[0, 1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-12" />)}</CardBody></Card>
    </div>
  );
}

function FuelDetailSummary({ fuelLog }: { fuelLog: NonNullable<ReturnType<typeof useFuelLog>["data"]> }) {
  const fuelLabel = fuelTypeLabels[fuelLog.fuel_type] ?? fuelLog.fuel_type ?? "Combustível não informado";
  const vehicleName = [fuelLog.vehicles?.brand, fuelLog.vehicles?.model].filter(Boolean).join(" ") || "Veículo não informado";

  return (
    <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardBody className="grid grid-cols-1 items-center gap-4 p-4 sm:p-5 md:p-6 xl:grid-cols-[minmax(0,1fr)_minmax(150px,0.65fr)_auto] xl:gap-5">
        <div className="flex min-w-0 items-center gap-4 xl:border-r xl:border-[#dbe3ed] xl:pr-5 dark:xl:border-slate-700">
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300 sm:h-[60px] sm:w-[60px]">
            <Fuel className="h-8 w-8" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="inline-flex min-h-8 items-center rounded-lg bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">{fuelLabel}</span>
            <h2 className="mt-2 break-words text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white sm:text-[1.55rem] md:text-[1.75rem]">{vehicleName}</h2>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none hidden items-center justify-center xl:flex">
          <Image src="/images/pessoauto/abastecimento.png" alt="" width={1586} height={992} className="h-auto w-full max-w-[230px] object-contain opacity-60 dark:opacity-45" />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#dbe3ed] pt-3 xl:min-w-[190px] xl:flex-col xl:items-end xl:justify-center xl:border-l xl:border-t-0 xl:py-2 xl:pl-6 dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:font-medium">Valor total</p>
          <p className="whitespace-nowrap text-xl font-bold tabular-nums text-[#101d35] dark:text-white sm:text-2xl md:text-[1.75rem]">{formatCurrency(fuelLog.total_cost)}</p>
        </div>
      </CardBody>
    </Card>
  );
}

function FuelDetailRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[56px] grid-cols-[22px_minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-3 border-b border-[#dbe3ed] py-3 last:border-b-0 dark:border-slate-700 sm:grid-cols-[26px_minmax(0,1fr)_minmax(0,1.2fr)]">
      <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400 sm:h-6 sm:w-6" strokeWidth={1.9} aria-hidden="true" />
      <dt className="text-sm text-slate-600 dark:text-slate-300 sm:text-base">{label}</dt>
      <dd className="min-w-0 break-words text-right text-sm font-semibold text-[#101d35] dark:text-white sm:text-base">{children}</dd>
    </div>
  );
}

function FuelDetailData({ fuelLog }: { fuelLog: NonNullable<ReturnType<typeof useFuelLog>["data"]> }) {
  const date = formatDate(fuelLog.date);
  const pricePerLiter = fuelLog.price_per_liter ?? (fuelLog.liters > 0 ? fuelLog.total_cost / fuelLog.liters : null);

  return (
    <Card className="min-w-0 rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardHeader className="border-b-[#dbe3ed] px-4 py-4 dark:border-b-slate-700 sm:px-5"><h2 className="text-xl font-bold tracking-[-0.02em] text-[#101d35] dark:text-white sm:text-[1.4rem]">Dados do abastecimento</h2></CardHeader>
      <CardBody className="px-4 py-1 sm:px-5 md:px-6">
        <dl>
          <FuelDetailRow icon={CalendarDays} label="Data">{date || "—"}</FuelDetailRow>
          <FuelDetailRow icon={MapPin} label="Posto">{fuelLog.gas_station?.trim() || "Posto não informado"}</FuelDetailRow>
          <FuelDetailRow icon={Gauge} label="Hodômetro">{Number(fuelLog.odometer_km).toLocaleString("pt-BR")} km</FuelDetailRow>
          <FuelDetailRow icon={Droplet} label="Volume">{formatLitres(fuelLog.liters)}</FuelDetailRow>
          <FuelDetailRow icon={Tag} label="Preço por litro">{formatCurrency(pricePerLiter)}</FuelDetailRow>
          <FuelDetailRow icon={Fuel} label="Tanque cheio">
            <span className={`inline-flex min-h-7 items-center rounded-full px-2.5 py-1 text-xs font-semibold ${fuelLog.is_full_tank ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>{fuelLog.is_full_tank ? "Sim" : "Não"}</span>
          </FuelDetailRow>
        </dl>
        {fuelLog.notes?.trim() && (
          <section className="border-t border-[#dbe3ed] py-3.5 dark:border-slate-700">
            <h3 className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400"><FileText className="h-4 w-4" aria-hidden="true" />Observações</h3>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#101d35] dark:text-white sm:text-base">{fuelLog.notes}</p>
          </section>
        )}
      </CardBody>
    </Card>
  );
}

export default function FuelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: fuelLog, isLoading, error, refetch } = useFuelLog(id);
  const { mutateAsync: deleteFuelLog, isPending: deleting } = useDeleteFuelLog();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) return <FuelDetailSkeleton />;

  if (error) {
    return <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="flex flex-col items-start gap-3 p-5 md:p-7"><TriangleAlert className="h-8 w-8 text-amber-600 dark:text-amber-300" aria-hidden="true" /><h1 className="text-xl font-bold text-[#101d35] dark:text-white">Não foi possível carregar o abastecimento</h1><p className="text-sm text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p><Button onClick={() => void refetch()}>Tentar novamente</Button></CardBody></Card>;
  }

  if (!fuelLog) {
    return <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="p-5 md:p-7"><EmptyState title="Abastecimento não encontrado" description="O registro pode ter sido removido ou você não tem acesso a ele." icon={<Fuel className="h-11 w-11" aria-hidden="true" />} action={<Link href="/fuel" className="inline-flex min-h-11 items-center font-semibold text-blue-600 dark:text-blue-400">Voltar para abastecimentos</Link>} /></CardBody></Card>;
  }

  const handleDelete = async () => {
    if (deleting) return;
    try {
      await deleteFuelLog(fuelLog.id);
      toast.success("Abastecimento removido");
      router.push("/fuel");
    } catch {
      toast.error("Erro ao remover abastecimento");
    }
  };

  return (
    <div className="min-w-0 space-y-4 overflow-x-hidden pb-[calc(5.5rem+var(--safe-area-bottom))] md:space-y-5 md:overflow-visible md:pb-6">
      <header className="flex min-w-0 items-center justify-between gap-2 md:min-h-14">
        <Link href="/fuel" className="inline-flex min-h-11 min-w-0 items-center gap-2 text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden dark:text-blue-400"><ArrowLeft className="h-6 w-6 shrink-0" aria-hidden="true" /><h1 className="truncate text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white">Abastecimento</h1></Link>
        <h1 className="hidden text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white md:block">Detalhes do abastecimento</h1>
        <Link href={`/fuel/${fuelLog.id}/edit`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:bg-slate-800 md:gap-2 md:rounded-[13px] md:border md:border-[#c7d3e2] md:bg-white md:px-4 md:text-[#14213a] md:hover:bg-slate-50 md:dark:border-slate-600 md:dark:bg-slate-900 md:dark:text-white md:dark:hover:bg-slate-800"><Pencil className="h-4 w-4" aria-hidden="true" />Editar</Link>
      </header>

      <FuelDetailSummary fuelLog={fuelLog} />
      <FuelDetailData fuelLog={fuelLog} />

      <div className="border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
        {!confirmDelete ? (
          <Button variant="ghost" size="md" onClick={() => setConfirmDelete(true)} className="min-h-11 justify-start text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30"><Trash2 className="mr-2 h-5 w-5" aria-hidden="true" />Remover abastecimento</Button>
        ) : (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30 sm:flex-row sm:items-center">
            <p className="flex-1 text-sm font-semibold text-red-800 dark:text-red-300">Tem certeza? Esta ação não pode ser desfeita.</p>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><Button variant="outline" size="sm" disabled={deleting} onClick={() => setConfirmDelete(false)} className="min-h-11">Cancelar</Button><Button size="sm" loading={deleting} onClick={handleDelete} className="min-h-11 bg-red-600 text-white hover:bg-red-700"><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />Sim, remover</Button></div>
          </div>
        )}
      </div>
    </div>
  );
}
