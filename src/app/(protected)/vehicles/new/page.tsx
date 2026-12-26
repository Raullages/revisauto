"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useCreateVehicle } from "@/features/vehicles/viewmodel/useVehicles";
import { VehicleForm } from "@/features/vehicles/view/VehicleForm";
import type { VehicleFormData } from "@/features/vehicles/model/schemas";

export default function NewVehiclePage() {
  const router = useRouter();
  const { mutateAsync, isPending } = useCreateVehicle();

  const handleSubmit = async (data: VehicleFormData, photo: File | null) => {
    try {
      await mutateAsync({ data, photo });
      toast.success("Veículo cadastrado!");
      router.push("/vehicles");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao cadastrar veículo");
    }
  };

  return (
    <VehicleForm
      title="Novo veículo"
      backHref="/vehicles"
      backLabel="Voltar para veículos"
      cancelHref="/vehicles"
      onSubmit={handleSubmit}
      loading={isPending}
      submitLabel="Cadastrar veículo"
    />
  );
}
