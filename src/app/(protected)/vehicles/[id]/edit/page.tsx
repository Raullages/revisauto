"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useVehicle, useUpdateVehicle } from "@/features/vehicles/viewmodel/useVehicles";
import { VehicleForm } from "@/features/vehicles/view/VehicleForm";
import type { VehicleFormData } from "@/features/vehicles/model/schemas";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function EditVehiclePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: vehicle, isLoading } = useVehicle(id);
  const { mutateAsync, isPending } = useUpdateVehicle();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Veículo não encontrado</p>
        <Link href="/vehicles" className="mt-2 inline-block text-blue-600 hover:text-blue-500 dark:text-blue-400 text-sm">
          Voltar para lista
        </Link>
      </div>
    );
  }

  const handleSubmit = async (data: VehicleFormData, photo: File | null, removePhoto: boolean) => {
    try {
      await mutateAsync({ id: vehicle.id, data, photo, removePhoto });
      toast.success("Veículo atualizado!");
      router.push(`/vehicles/${vehicle.id}`);
    } catch {
      toast.error("Erro ao atualizar veículo");
    }
  };

  return (
    <VehicleForm
      title="Editar veículo"
      subtitle={`${vehicle.brand} ${vehicle.model} (${vehicle.year})`}
      backHref={`/vehicles/${vehicle.id}`}
      backLabel="Voltar para o veículo"
      cancelHref={`/vehicles/${vehicle.id}`}
      defaultValues={vehicle}
      onSubmit={handleSubmit}
      loading={isPending}
      submitLabel="Salvar alterações"
    />
  );
}
