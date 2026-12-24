"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useCreateMaintenance } from "@/features/maintenances/viewmodel/useMaintenances";
import { MaintenanceForm } from "@/features/maintenances/view/MaintenanceForm";
import type { MaintenanceFormData } from "@/features/maintenances/model/schemas";

export default function NewMaintenancePage() {
  const router = useRouter();
  const { mutateAsync, isPending } = useCreateMaintenance();

  const handleSubmit = async (data: MaintenanceFormData) => {
    try {
      await mutateAsync(data);
      toast.success("Manutenção registrada!");
      router.push("/maintenances");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao registrar manutenção");
    }
  };

  return (
    <MaintenanceForm
      title="Nova manutenção"
      backHref="/maintenances"
      backLabel="Voltar para manutenções"
      cancelHref="/maintenances"
      subtitle="Registre um serviço realizado"
      onSubmit={handleSubmit}
      loading={isPending}
      submitLabel="Registrar manutenção"
    />
  );
}
