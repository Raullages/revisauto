"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useFuelLog, useUpdateFuelLog } from "@/features/fuel/viewmodel/useFuel";
import { FuelForm } from "@/features/fuel/view/FuelForm";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import type { FuelFormData } from "@/features/fuel/model/schemas";

export default function EditFuelPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: fuelLog, isLoading } = useFuelLog(id);
  const { mutateAsync: updateFuelLog, isPending } = useUpdateFuelLog();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!fuelLog) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Abastecimento não encontrado</p>
        <Link href="/fuel" className="mt-2 inline-block text-blue-600 hover:text-blue-500 dark:text-blue-400 text-sm">
          Voltar para lista
        </Link>
      </div>
    );
  }

  const handleSubmit = async (data: FuelFormData) => {
    try {
      await updateFuelLog({ id, data });
      toast.success("Abastecimento atualizado!");
      router.push(`/fuel/${id}`);
    } catch {
      toast.error("Erro ao atualizar abastecimento");
    }
  };

  return (
    <div className="w-full">
      <FuelForm
        title="Editar abastecimento"
        backHref="/fuel"
        backLabel="Voltar para abastecimentos"
        cancelHref={`/fuel/${id}`}
        subtitle={`${fuelLog.vehicles?.brand ?? ""} ${fuelLog.vehicles?.model ?? ""}`.trim() || undefined}
        defaultValues={fuelLog}
        onSubmit={handleSubmit}
        loading={isPending}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}
