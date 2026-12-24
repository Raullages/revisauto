"use client";

import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useCreateFuelLog } from "@/features/fuel/viewmodel/useFuel";
import { FuelForm } from "@/features/fuel/view/FuelForm";
import type { FuelFormData } from "@/features/fuel/model/schemas";

export default function NewFuelPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutateAsync: createFuelLog, isPending } = useCreateFuelLog();
  const openedFromReminder = searchParams.get("source") === "location-reminder";
  const vehicleId = searchParams.get("vehicleId") || undefined;
  const returnHref = vehicleId ? `/vehicles/${encodeURIComponent(vehicleId)}` : "/fuel";

  const handleSubmit = async (data: FuelFormData) => {
    try {
      await createFuelLog(data);
      toast.success("Abastecimento registrado!");
      router.push(returnHref);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao registrar abastecimento");
    }
  };

  return (
    <div className="w-full">
      {openedFromReminder && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
          Você abriu esta tela a partir de um lembrete inteligente de abastecimento.
        </div>
      )}
      <FuelForm
        title="Novo abastecimento"
        backHref={returnHref}
        backLabel={vehicleId ? "Voltar para o veículo" : "Voltar para abastecimentos"}
        cancelHref={returnHref}
        defaultValues={vehicleId ? { vehicle_id: vehicleId } : undefined}
        onSubmit={handleSubmit}
        loading={isPending}
        submitLabel="Registrar abastecimento"
      />
    </div>
  );
}
