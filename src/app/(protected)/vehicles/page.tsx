"use client";

import { CarFront, Plus } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import { VehicleCard, VehicleCardSkeleton } from "@/features/vehicles/view/VehicleCard";

const newVehicleAction = [
  { href: "/vehicles/new", label: "Novo veículo", icon: Plus, variant: "primary" as const },
];

export default function VehiclesPage() {
  const { data: vehicles, isLoading } = useVehicles(true);
  const count = vehicles?.length ?? 0;

  return (
    <div className="min-h-full">
      <header className="md:hidden">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">
          Veículos
        </h1>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          {isLoading
            ? "Carregando veículos..."
            : `${count} veículo${count === 1 ? "" : "s"} cadastrado${count === 1 ? "" : "s"}`}
        </p>
      </header>

      {isLoading ? (
        <div className="mt-5 md:mt-6">
          <VehicleCardSkeleton layout="featured" />
        </div>
      ) : count === 0 ? (
        <div className="mt-5 rounded-[18px] border border-[#d5dfec] bg-white px-5 py-6 dark:border-slate-700 dark:bg-slate-900 md:mt-6 md:py-8">
          <EmptyState
            title="Nenhum veículo cadastrado"
            description="Cadastre seu primeiro veículo para começar"
            icon={<CarFront className="h-12 w-12" strokeWidth={1.4} aria-hidden="true" />}
            action={(
              <Link
                href="/vehicles/new"
                className="hidden min-h-12 items-center rounded-xl bg-blue-600 px-5 font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 md:inline-flex"
              >
                Cadastrar veículo
              </Link>
            )}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-5 md:mt-6 md:space-y-6">
          {count === 1 ? (
            <>
              <VehicleCard vehicle={vehicles![0]} layout="featured" />
              <Link
                href="/vehicles/new"
                className="hidden h-16 w-full items-center justify-center gap-3 rounded-[17px] border-2 border-dashed border-[#c7d6e9] text-lg font-semibold text-blue-600 transition-colors hover:border-blue-400 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-blue-400 dark:hover:border-slate-500 dark:hover:bg-slate-900 md:flex"
              >
                <Plus className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                Adicionar outro veículo
              </Link>
            </>
          ) : (
            <div className={`grid grid-cols-1 gap-5 ${count === 2 ? "lg:grid-cols-2" : "lg:grid-cols-2 xl:grid-cols-3"}`}>
              {vehicles?.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} layout="vertical" />
              ))}
            </div>
          )}
        </div>
      )}

      <MobileActionBar actions={newVehicleAction} framed={false} size="large" />
    </div>
  );
}
