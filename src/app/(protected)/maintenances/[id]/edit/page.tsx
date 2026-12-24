"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useMaintenance, useUpdateMaintenance } from "@/features/maintenances/viewmodel/useMaintenances";
import { MaintenanceForm } from "@/features/maintenances/view/MaintenanceForm";
import type { MaintenanceFormData } from "@/features/maintenances/model/schemas";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function EditMaintenancePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: maintenance, isLoading } = useMaintenance(id);
  const { mutateAsync, isPending } = useUpdateMaintenance();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!maintenance) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Manutenção não encontrada</p>
        <Link href="/maintenances" className="mt-2 inline-block text-blue-600 hover:text-blue-500 dark:text-blue-400 text-sm">
          Voltar para lista
        </Link>
      </div>
    );
  }

  const handleSubmit = async (data: MaintenanceFormData) => {
    try {
      await mutateAsync({ id: maintenance.id, data });
      toast.success("Manutenção atualizada!");
      router.push(`/maintenances/${maintenance.id}`);
    } catch {
      toast.error("Erro ao atualizar manutenção");
    }
  };

  return (
    <MaintenanceForm
      title="Editar manutenção"
      subtitle={maintenance.title}
      backHref={`/maintenances/${maintenance.id}`}
      backLabel="Voltar para a manutenção"
      cancelHref={`/maintenances/${maintenance.id}`}
      defaultValues={maintenance}
      onSubmit={handleSubmit}
      loading={isPending}
      submitLabel="Salvar alterações"
    />
  );
}
