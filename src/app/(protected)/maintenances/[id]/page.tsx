"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarClock,
  CircleHelp,
  FileText,
  Gauge,
  Image as ImageIcon,
  Paperclip,
  Pencil,
  RotateCcw,
  RotateCw,
  Store,
  Trash2,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMaintenance, useDeleteMaintenance, useUpdateMaintenance } from "@/features/maintenances/viewmodel/useMaintenances";
import type { MaintenanceStatus, MaintenanceWithRelations } from "@/features/maintenances/model/types";
import type { MaintenanceFormData } from "@/features/maintenances/model/schemas";
import { attachmentService } from "@/features/maintenances/services/attachment.service";
import { MaintenanceCategoryIcon } from "@/features/maintenances/view/MaintenanceCategoryIcon";
import { MaintenancePriorityBadge, MaintenanceStatusBadge } from "@/features/maintenances/view/MaintenanceStatusBadge";
import type { LucideIcon } from "lucide-react";

interface Attachment {
  id: string;
  maintenance_id: string;
  file_url: string;
  file_name: string;
  created_at: string;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024;

function formatCurrency(value: number) {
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

function formatKilometres(value: number) {
  return `${Number(value).toLocaleString("pt-BR")} km`;
}

function formatTimestampDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data não informada" : date.toLocaleDateString("pt-BR");
}

function AttachmentIcon({ fileName }: { fileName: string }) {
  const extension = fileName.split(".").pop()?.toLowerCase();
  const Icon = ["jpg", "jpeg", "png", "webp"].includes(extension ?? "")
    ? ImageIcon
    : extension === "pdf"
      ? FileText
      : Paperclip;
  return <Icon className="h-5 w-5" aria-hidden="true" />;
}

function MaintenanceDetailsSkeleton() {
  return (
    <div className="space-y-4 pb-[calc(5.5rem+var(--safe-area-bottom))] md:space-y-5 md:pb-6" aria-label="Carregando detalhes da manutenção">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 md:hidden" />
      <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
        <CardBody className="flex items-center gap-4 p-5 md:p-7"><Skeleton className="h-14 w-14 shrink-0 rounded-2xl" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-28" /><Skeleton className="h-7 w-2/3" /><Skeleton className="h-4 w-1/2" /></div><Skeleton className="hidden h-9 w-32 sm:block" /></CardBody>
      </Card>
      <div className="grid gap-4 lg:grid-cols-[1.16fr_0.84fr]">
        <Card className="rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900"><CardHeader><Skeleton className="h-7 w-48" /></CardHeader><CardBody className="space-y-3">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-12" />)}</CardBody></Card>
        <div className="space-y-4"><Card className="rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900"><CardHeader><Skeleton className="h-7 w-40" /></CardHeader><CardBody><Skeleton className="h-16" /></CardBody></Card><Card className="rounded-[18px] border-[#d5dfec] dark:border-slate-700 dark:bg-slate-900"><CardBody className="space-y-3"><Skeleton className="h-11" /><Skeleton className="h-11" /></CardBody></Card></div>
      </div>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[#dbe3ed] py-3.5 last:border-b-0 dark:border-slate-700 sm:grid-cols-[26px_minmax(0,1fr)_minmax(0,1.1fr)]">
      <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400 sm:h-6 sm:w-6" strokeWidth={1.9} aria-hidden="true" />
      <dt className="text-sm text-slate-600 dark:text-slate-300 sm:text-base">{label}</dt>
      <dd className="max-w-[52vw] break-words text-right text-sm font-semibold text-[#101d35] dark:text-white sm:max-w-none sm:text-base">{children}</dd>
    </div>
  );
}

function MaintenanceSummaryCard({ maintenance }: { maintenance: MaintenanceWithRelations }) {
  const vehicleName = [maintenance.vehicles?.brand, maintenance.vehicles?.model].filter(Boolean).join(" ") || "Veículo não informado";
  const category = maintenance.maintenance_categories?.name || "Outros";
  const hasPriority = maintenance.status === "pending";

  return (
    <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardBody className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-x-4 gap-y-4 p-4 sm:grid-cols-[60px_minmax(0,1fr)_auto] sm:p-5 md:gap-x-5 md:p-6">
        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300 sm:h-[60px] sm:w-[60px]">
          <MaintenanceCategoryIcon category={maintenance.maintenance_categories?.name} className="h-8 w-8" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <MaintenanceStatusBadge status={maintenance.status} />
            {hasPriority && <MaintenancePriorityBadge priority={maintenance.priority} />}
          </div>
          <h2 className="break-words text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white sm:text-[1.55rem] md:text-[1.75rem]">{maintenance.title}</h2>
          <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-300 sm:text-base">{vehicleName} · {category}</p>
        </div>
        <div className="col-start-2 border-t border-[#dbe3ed] pt-3 text-left sm:col-start-auto sm:border-l sm:border-t-0 sm:py-1 sm:pl-5 sm:text-right md:pl-7 dark:border-slate-700">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">Valor total</p>
          <p className="mt-0.5 whitespace-nowrap text-xl font-bold tabular-nums text-[#101d35] dark:text-white sm:text-2xl md:text-[1.75rem]">{formatCurrency(maintenance.amount)}</p>
        </div>
      </CardBody>
    </Card>
  );
}

function MaintenanceServiceDetails({ maintenance }: { maintenance: MaintenanceWithRelations }) {
  const nextDate = formatDate(maintenance.next_change_date);
  const nextKm = maintenance.next_change_km;
  const today = new Date().toISOString().slice(0, 10);
  const kmOverdue = nextKm != null && nextKm > 0 && nextKm <= maintenance.vehicle_km;
  const dateOverdue = Boolean(maintenance.next_change_date && maintenance.next_change_date <= today && nextDate);

  return (
    <Card className="min-w-0 rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardHeader className="border-b-[#dbe3ed] px-4 py-4 dark:border-b-slate-700 sm:px-5">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-[#101d35] dark:text-white sm:text-[1.4rem]">Detalhes do serviço</h2>
      </CardHeader>
      <CardBody className="px-4 py-1 sm:px-5 md:px-6">
        <dl>
          {maintenance.maintenance_date && formatDate(maintenance.maintenance_date) && <DetailRow icon={CalendarDays} label="Data">{formatDate(maintenance.maintenance_date)}</DetailRow>}
          <DetailRow icon={Gauge} label="Quilometragem">{formatKilometres(maintenance.vehicle_km)}</DetailRow>
          {maintenance.workshop?.trim() && <DetailRow icon={Store} label="Oficina">{maintenance.workshop}</DetailRow>}
        </dl>

        {(nextDate || nextKm != null) && (
          <div className="border-t border-[#dbe3ed] py-3 dark:border-slate-700">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300"><CalendarClock className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" /> Próxima troca</h3>
            <dl className="space-y-2">
              {nextKm != null && <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><dt className="text-slate-500 dark:text-slate-400">Quilometragem</dt><dd className={`font-semibold tabular-nums ${kmOverdue ? "text-red-600 dark:text-red-400" : "text-[#101d35] dark:text-white"}`}>{formatKilometres(nextKm)}{kmOverdue && <span className="ml-2 text-xs font-bold">Vencido</span>}</dd></div>}
              {nextDate && <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><dt className="text-slate-500 dark:text-slate-400">Data</dt><dd className={`font-semibold ${dateOverdue ? "text-red-600 dark:text-red-400" : "text-[#101d35] dark:text-white"}`}>{nextDate}{dateOverdue && <span className="ml-2 text-xs font-bold">Vencido</span>}</dd></div>}
            </dl>
          </div>
        )}

        {(maintenance.description?.trim() || maintenance.notes?.trim()) && (
          <div className="space-y-0 border-t border-[#dbe3ed] dark:border-slate-700">
            {maintenance.description?.trim() && <div className="py-3.5"><h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Descrição</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#101d35] dark:text-white sm:text-base">{maintenance.description}</p></div>}
            {maintenance.notes?.trim() && <div className="border-t border-[#dbe3ed] py-3.5 dark:border-slate-700"><h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">Observações</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#101d35] dark:text-white sm:text-base">{maintenance.notes}</p></div>}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function MaintenanceAttachments({
  attachments,
  loading,
  error,
  uploading,
  removingId,
  onUpload,
  onRemove,
  onRetry,
}: {
  attachments: Attachment[];
  loading: boolean;
  error: boolean;
  uploading: boolean;
  removingId: string | null;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  onRetry: () => void;
}) {
  return (
    <Card className="min-w-0 rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardHeader className="flex items-center justify-between gap-3 border-b-[#dbe3ed] px-4 py-3.5 dark:border-b-slate-700 sm:px-5">
        <div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><Paperclip className="h-5 w-5" aria-hidden="true" /></span><h2 className="text-lg font-bold text-[#101d35] dark:text-white sm:text-xl">Comprovantes</h2></div>
        <label className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-[#c7d3e2] bg-white px-3 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800 ${uploading || removingId ? "pointer-events-none opacity-60" : ""}`}>
          <Paperclip className="h-4 w-4" aria-hidden="true" />{uploading ? "Enviando..." : "Anexar"}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" multiple onChange={onUpload} className="sr-only" disabled={uploading || Boolean(removingId)} aria-label="Anexar comprovantes" />
        </label>
      </CardHeader>
      <CardBody className="space-y-2.5 p-4 sm:p-5">
        {loading ? (
          <div aria-label="Carregando comprovantes" className="space-y-2.5">{[0, 1].map((item) => <Skeleton key={item} className="h-[70px]" />)}</div>
        ) : error ? (
          <div className="flex flex-col items-start gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70 sm:flex-row sm:items-center"><p className="flex-1 text-sm text-slate-600 dark:text-slate-300">Não foi possível carregar os comprovantes.</p><Button variant="outline" size="sm" onClick={onRetry}><RotateCw className="mr-2 h-4 w-4" aria-hidden="true" /> Tentar novamente</Button></div>
        ) : attachments.length === 0 ? (
          <EmptyState title="Nenhum comprovante anexado" description="Adicione notas fiscais, recibos ou outros comprovantes desta manutenção." icon={<FileText className="h-9 w-9" strokeWidth={1.6} aria-hidden="true" />} className="py-5" />
        ) : attachments.map((attachment) => (
          <div key={attachment.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#d5dfec] p-3 dark:border-slate-700">
            <a href={attachment.file_url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir comprovante ${attachment.file_name}`} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"><AttachmentIcon fileName={attachment.file_name} /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#101d35] dark:text-white">{attachment.file_name}</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{formatTimestampDate(attachment.created_at)}</span></span>
              <ArrowRight className="mr-1 hidden h-4 w-4 shrink-0 text-slate-400 sm:block" aria-hidden="true" />
            </a>
            <button type="button" onClick={() => onRemove(attachment.id)} disabled={uploading || Boolean(removingId)} aria-label={`Remover comprovante ${attachment.file_name}`} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400">
              {removingId === attachment.id ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-label="Removendo" /> : <Trash2 className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

function MaintenanceActions({
  maintenance,
  transitioning,
  deleting,
  confirmingDelete,
  onTransition,
  onRequestDelete,
  onCancelDelete,
  onDelete,
}: {
  maintenance: MaintenanceWithRelations;
  transitioning: boolean;
  deleting: boolean;
  confirmingDelete: boolean;
  onTransition: (status: MaintenanceStatus) => void;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="min-w-0 rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardHeader className="border-b-[#dbe3ed] px-4 py-3.5 dark:border-b-slate-700 sm:px-5"><h2 className="text-lg font-bold text-[#101d35] dark:text-white">Ações da manutenção</h2></CardHeader>
      <CardBody className="space-y-3 p-4 sm:p-5">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {maintenance.status === "pending" && <>
            <Button variant="primary" size="md" loading={transitioning} onClick={() => onTransition("scheduled")} className="min-h-11 w-full"><CalendarDays className="mr-2 h-5 w-5" aria-hidden="true" />Agendar manutenção</Button>
            <Button variant="outline" size="md" loading={transitioning} onClick={() => onTransition("completed")} className="min-h-11 w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"><Wrench className="mr-2 h-5 w-5" aria-hidden="true" />Marcar como concluída</Button>
          </>}
          {maintenance.status === "scheduled" && <>
            <Button variant="primary" size="md" loading={transitioning} onClick={() => onTransition("completed")} className="min-h-11 w-full"><Wrench className="mr-2 h-5 w-5" aria-hidden="true" />Finalizar manutenção</Button>
            <Button variant="outline" size="md" loading={transitioning} onClick={() => onTransition("pending")} className="min-h-11 w-full"><RotateCcw className="mr-2 h-5 w-5" aria-hidden="true" />Voltar para pendente</Button>
          </>}
          {maintenance.status === "completed" && <Button variant="outline" size="md" loading={transitioning} onClick={() => onTransition("pending")} className="min-h-11 w-full"><RotateCcw className="mr-2 h-5 w-5" aria-hidden="true" />Reabrir manutenção</Button>}
        </div>

        <div className="border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
          {!confirmingDelete ? (
            <Button variant="ghost" size="md" onClick={onRequestDelete} className="min-h-11 w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30"><Trash2 className="mr-2 h-5 w-5" aria-hidden="true" />Remover manutenção</Button>
          ) : (
            <div role="alert" className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
              <p className="text-sm font-semibold text-red-800 dark:text-red-300">Tem certeza? Esta ação não pode ser desfeita.</p>
              <div className="flex flex-col gap-2 sm:flex-row"><Button variant="outline" size="sm" disabled={deleting} onClick={onCancelDelete} className="min-h-11 sm:flex-1">Cancelar</Button><Button size="sm" loading={deleting} onClick={onDelete} className="min-h-11 bg-red-600 text-white hover:bg-red-700 sm:flex-1"><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />Sim, remover</Button></div>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

export default function MaintenanceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: maintenance, isLoading, error, refetch } = useMaintenance(id);
  const { mutateAsync: deleteMaintenance, isPending: deleting } = useDeleteMaintenance();
  const { mutateAsync: updateMaintenance, isPending: transitioning } = useUpdateMaintenance();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [removingAttachmentId, setRemovingAttachmentId] = useState<string | null>(null);
  const [attachmentsLoading, setAttachmentsLoading] = useState(true);
  const [attachmentsError, setAttachmentsError] = useState(false);

  const loadAttachments = useCallback(async () => {
    setAttachmentsLoading(true);
    setAttachmentsError(false);
    try {
      const data = await attachmentService.list(id);
      setAttachments(data);
    } catch {
      setAttachmentsError(true);
    } finally {
      setAttachmentsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadAttachments();
  }, [loadAttachments]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0 || uploading || removingAttachmentId) return;

    const validFiles: File[] = [];
    let invalidFormatCount = 0;
    let oversizedCount = 0;

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        invalidFormatCount += 1;
      } else if (file.size > MAX_SIZE) {
        oversizedCount += 1;
      } else {
        validFiles.push(file);
      }
    }

    if (invalidFormatCount > 0) {
      toast.error(`${invalidFormatCount} arquivo(s) ignorado(s): use PDF, JPG, PNG ou WEBP.`);
    }
    if (oversizedCount > 0) {
      toast.error(`${oversizedCount} arquivo(s) ignorado(s): o limite é 5MB por arquivo.`);
    }
    if (validFiles.length === 0) {
      event.target.value = "";
      return;
    }

    setUploading(true);
    let uploadedCount = 0;
    const failedFiles: string[] = [];
    try {
      for (const file of validFiles) {
        try {
          await attachmentService.upload(id, file);
          uploadedCount += 1;
        } catch {
          failedFiles.push(file.name);
        }
      }

      if (uploadedCount > 0) {
        toast.success(`${uploadedCount} comprovante(s) enviado(s).`);
        await loadAttachments();
      }
      if (failedFiles.length > 0) {
        toast.error(`Não foi possível enviar: ${failedFiles.join(", ")}`);
      }
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleRemoveAttachment = async (attachmentId: string) => {
    if (uploading || removingAttachmentId) return;
    setRemovingAttachmentId(attachmentId);
    try {
      await attachmentService.remove(attachmentId);
      toast.success("Arquivo removido");
      await loadAttachments();
    } catch {
      toast.error("Erro ao remover arquivo");
    } finally {
      setRemovingAttachmentId(null);
    }
  };

  if (isLoading) return <MaintenanceDetailsSkeleton />;

  if (error) {
    return <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="flex flex-col items-start gap-3 p-5 md:p-7"><h1 className="text-xl font-bold text-[#101d35] dark:text-white">Não foi possível carregar a manutenção</h1><p className="text-sm text-slate-600 dark:text-slate-300">Verifique sua conexão e tente novamente.</p><Button onClick={() => void refetch()}><RotateCw className="mr-2 h-4 w-4" aria-hidden="true" />Tentar novamente</Button></CardBody></Card>;
  }

  if (!maintenance) {
    return <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="p-5 md:p-7"><EmptyState icon={<CircleHelp className="h-11 w-11" aria-hidden="true" />} title="Manutenção não encontrada" description="A manutenção pode ter sido removida ou você não tem acesso a ela." action={<Link href="/maintenances" className="inline-flex min-h-11 items-center font-semibold text-blue-600 dark:text-blue-400">Voltar para manutenções</Link>} /></CardBody></Card>;
  }

  const statusLabel: Record<MaintenanceStatus, string> = { pending: "Pendente", scheduled: "Agendado", completed: "Concluído" };

  const handleDelete = async () => {
    if (deleting) return;
    try {
      await deleteMaintenance(maintenance.id);
      toast.success("Manutenção removida");
      router.push("/maintenances");
    } catch {
      toast.error("Erro ao remover manutenção");
    }
  };

  const handleTransition = async (newStatus: MaintenanceStatus) => {
    if (transitioning) return;
    try {
      const data: Partial<MaintenanceFormData> = { status: newStatus };
      if ((newStatus === "scheduled" || newStatus === "completed") && !maintenance.maintenance_date) {
        data.maintenance_date = new Date().toISOString().split("T")[0];
      }
      await updateMaintenance({ id: maintenance.id, data });
      toast.success(`Status alterado para ${statusLabel[newStatus]}`);
    } catch {
      toast.error("Erro ao alterar status");
    }
  };

  return (
    <div className="min-w-0 space-y-4 overflow-x-hidden pb-[calc(5.5rem+var(--safe-area-bottom))] md:space-y-5 md:overflow-visible md:pb-6">
      <header className="flex min-w-0 items-center justify-between gap-2 md:min-h-14">
        <Link href="/maintenances" className="inline-flex min-h-11 min-w-0 items-center gap-2 text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden dark:text-blue-400"><ArrowLeft className="h-6 w-6 shrink-0" aria-hidden="true" /><h1 className="truncate text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white">Manutenção</h1></Link>
        <h1 className="hidden text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white md:block">Detalhes da manutenção</h1>
        <Link href={`/maintenances/${maintenance.id}/edit`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:bg-slate-800 md:gap-2 md:rounded-[13px] md:border md:border-[#c7d3e2] md:bg-white md:px-4 md:text-[#14213a] md:hover:bg-slate-50 md:dark:border-slate-600 md:dark:bg-slate-900 md:dark:text-white md:dark:hover:bg-slate-800"><Pencil className="h-4 w-4" aria-hidden="true" />Editar</Link>
      </header>

      <MaintenanceSummaryCard maintenance={maintenance} />

      <div className="grid items-start gap-4 lg:grid-cols-[1.16fr_0.84fr] lg:gap-5">
        <MaintenanceServiceDetails maintenance={maintenance} />
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <MaintenanceAttachments attachments={attachments} loading={attachmentsLoading} error={attachmentsError} uploading={uploading} removingId={removingAttachmentId} onUpload={(event) => void handleUpload(event)} onRemove={(attachmentId) => void handleRemoveAttachment(attachmentId)} onRetry={() => void loadAttachments()} />
          <MaintenanceActions maintenance={maintenance} transitioning={transitioning} deleting={deleting} confirmingDelete={confirmDelete} onTransition={(newStatus) => void handleTransition(newStatus)} onRequestDelete={() => setConfirmDelete(true)} onCancelDelete={() => setConfirmDelete(false)} onDelete={() => void handleDelete()} />
        </div>
      </div>
    </div>
  );
}
