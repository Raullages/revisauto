"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, SlidersHorizontal, Wrench } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormSection } from "@/components/forms/FormSection";
import { Input } from "@/components/ui/Input";
import { MobileFormSubmitBar } from "@/components/layout/MobileFormSubmitBar";
import { getMaintenanceStatusPresentation } from "@/features/maintenances/view/MaintenanceStatusBadge";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import { createClient } from "@/lib/supabase/client";
import { maintenanceFormSchema, type MaintenanceFormData } from "../model/schemas";
import type { Maintenance } from "../model/types";
import {
  formatCurrencyInput,
  formatIntegerInput,
  parseCurrencyInput,
  parseIntegerInput,
} from "@/utils/form-number-format";
import { MaintenanceBlueprint } from "./MaintenanceBlueprint";

interface MaintenanceFormProps {
  title: string;
  backHref: string;
  backLabel: string;
  cancelHref: string;
  subtitle?: string;
  defaultValues?: Partial<Maintenance>;
  onSubmit: (data: MaintenanceFormData) => Promise<void>;
  loading?: boolean;
  submitLabel: string;
}

interface Category {
  id: string;
  name: string;
}

export function MaintenanceForm({
  title,
  backHref,
  backLabel,
  cancelHref,
  subtitle,
  defaultValues,
  onSubmit,
  loading = false,
  submitLabel,
}: MaintenanceFormProps) {
  const { data: vehicles } = useVehicles();
  const [categories, setCategories] = useState<Category[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(() => Boolean(
    defaultValues?.status === "pending" ||
    defaultValues?.description ||
    defaultValues?.workshop ||
    defaultValues?.notes ||
    defaultValues?.next_change_km != null ||
    defaultValues?.next_change_date,
  ));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("maintenance_categories")
      .select("id, name")
      .order("name")
      .then(({ data }) => {
        if (data) setCategories(data);
      });
  }, []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<MaintenanceFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(maintenanceFormSchema) as any,
    defaultValues: defaultValues
      ? {
          vehicle_id: defaultValues.vehicle_id || "",
          category_id: defaultValues.category_id || "",
          title: defaultValues.title || "",
          status: defaultValues.status || "completed",
          priority: defaultValues.priority || "medium",
          description: defaultValues.description || "",
          maintenance_date: defaultValues.maintenance_date || "",
          vehicle_km: defaultValues.vehicle_km ?? (undefined as unknown as number),
          amount: defaultValues.amount ?? (undefined as unknown as number),
          workshop: defaultValues.workshop || "",
          notes: defaultValues.notes || "",
          next_change_km: defaultValues.next_change_km ?? ("" as unknown as number),
          next_change_date: defaultValues.next_change_date || "",
        }
      : {
          vehicle_id: "",
          category_id: "",
          title: "",
          status: "completed",
          priority: "medium",
          description: "",
          maintenance_date: "",
          vehicle_km: undefined as unknown as number,
          amount: undefined as unknown as number,
          workshop: "",
          notes: "",
          next_change_km: "" as unknown as number,
          next_change_date: "",
        },
  });

  const watchedStatus = useWatch({ control, name: "status" });
  const errorsInDetails = Boolean(
    errors.priority ||
    errors.description ||
    errors.workshop ||
    errors.next_change_km ||
    errors.next_change_date ||
    errors.notes,
  );

  useEffect(() => {
    if (errorsInDetails || watchedStatus === "pending") setDetailsOpen(true);
  }, [errorsInDetails, watchedStatus]);

  const busy = loading || isSubmitting;
  const submitForm = handleSubmit(async (data) => {
    if (busy || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  });

  const hasMaintenanceDate = watchedStatus === "completed" || watchedStatus === "scheduled";
  const statusPresentation = getMaintenanceStatusPresentation(watchedStatus);

  return (
    <div className="w-full">
      <header className="mb-3 md:mb-5">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href={backHref}
            aria-label={backLabel}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-start text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden dark:text-blue-400"
          >
            <ArrowLeft className="h-7 w-7" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-[1.8rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] md:text-[2.4rem] dark:text-white">
              {title}
            </h1>
            {subtitle && <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400 md:text-base">{subtitle}</p>}
          </div>
        </div>
      </header>

      <form id="maintenance-form" onSubmit={submitForm} className="w-full">
        <Card className="overflow-hidden rounded-[20px] border-[#d5dfec] bg-white px-5 py-1 dark:border-slate-700 dark:bg-slate-900 md:rounded-[22px] md:px-8 md:py-2">
          <FormSection
            id="maintenance-service"
            title="Dados do serviço"
            description={title === "Editar manutenção" ? "Atualize os dados do serviço de manutenção." : "Registre um serviço de manutenção realizado no veículo."}
            icon={Wrench}
            divided={false}
            headerAside={<MaintenanceBlueprint className="block h-auto w-[38%] min-w-[92px] max-w-[390px] shrink-0 text-blue-600/85 dark:text-blue-400/90" />}
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2 md:gap-y-5">
              <div>
                <label htmlFor="maintenance-vehicle" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Veículo *
                </label>
                <select
                  id="maintenance-vehicle"
                  aria-invalid={errors.vehicle_id ? true : undefined}
                  aria-describedby={errors.vehicle_id ? "maintenance-vehicle-error" : undefined}
                  className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-blue-400"
                  {...register("vehicle_id")}
                >
                  <option value="">Selecione um veículo...</option>
                  {vehicles?.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.brand} {vehicle.model} ({vehicle.year})
                    </option>
                  ))}
                </select>
                {errors.vehicle_id?.message && <p id="maintenance-vehicle-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.vehicle_id.message}</p>}
              </div>

              <div>
                <label htmlFor="maintenance-category" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Categoria *
                </label>
                <select
                  id="maintenance-category"
                  aria-invalid={errors.category_id ? true : undefined}
                  aria-describedby={errors.category_id ? "maintenance-category-error" : undefined}
                  className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-blue-400"
                  {...register("category_id")}
                >
                  <option value="">Selecione uma categoria...</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                {errors.category_id?.message && <p id="maintenance-category-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.category_id.message}</p>}
              </div>

              <Input
                label="Título *"
                placeholder="Ex.: Troca de óleo"
                className="min-h-12"
                error={errors.title?.message}
                {...register("title")}
              />

              <div>
                <label htmlFor="maintenance-status" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status *
                </label>
                <div className="relative">
                  <span className={`absolute left-4 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full ${statusPresentation.indicatorClassName}`} aria-hidden="true" />
                  <select
                    id="maintenance-status"
                    aria-invalid={errors.status ? true : undefined}
                    aria-describedby={errors.status ? "maintenance-status-error" : undefined}
                    className="min-h-12 w-full rounded-lg border border-gray-300 bg-white py-2 pl-11 pr-3 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-blue-400"
                    {...register("status")}
                  >
                    <option value="completed">Concluída</option>
                    <option value="scheduled">Agendada</option>
                    <option value="pending">Pendente</option>
                  </select>
                </div>
                {errors.status?.message && <p id="maintenance-status-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.status.message}</p>}
              </div>
            </div>

            <div className="my-5 border-t border-[#dbe3ed] dark:border-slate-700 md:my-6" />

            <div className={`grid grid-cols-1 gap-4 min-[380px]:grid-cols-2 ${hasMaintenanceDate ? "lg:grid-cols-3" : "lg:grid-cols-2"} lg:gap-5`}>
              {hasMaintenanceDate && (
                <Input
                  label={watchedStatus === "scheduled" ? "Data agendada *" : "Data *"}
                  type="date"
                  className="min-h-12"
                  error={errors.maintenance_date?.message}
                  {...register("maintenance_date")}
                />
              )}

              <div className="relative">
                <Controller
                  control={control}
                  name="vehicle_km"
                  render={({ field }) => (
                    <Input
                      label="Quilometragem *"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex.: 50.000"
                      className="min-h-12 pr-14"
                      error={errors.vehicle_km?.message}
                      value={formatIntegerInput(field.value)}
                      onChange={(event) => field.onChange(parseIntegerInput(event.target.value) as unknown as number)}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  )}
                />
                <span className="pointer-events-none absolute right-4 top-[42px] text-base font-semibold text-slate-500 dark:text-slate-400">km</span>
              </div>

              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <Input
                    label="Valor *"
                    type="text"
                    inputMode="decimal"
                    placeholder="R$ 0,00"
                    className={`min-h-12 ${hasMaintenanceDate ? "col-span-full lg:col-span-1" : "min-[380px]:col-span-1"}`}
                    error={errors.amount?.message}
                    value={formatCurrencyInput(field.value)}
                    onChange={(event) => field.onChange(parseCurrencyInput(event.target.value) as unknown as number)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                )}
              />
            </div>
          </FormSection>

          <FormSection
            id="maintenance-details"
            title="Mais detalhes"
            icon={SlidersHorizontal}
            optional
            collapsible
            expanded={detailsOpen}
            onToggle={() => {
              if (errorsInDetails || watchedStatus === "pending") {
                setDetailsOpen(true);
                return;
              }
              setDetailsOpen((open) => !open);
            }}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {watchedStatus === "pending" && (
                <div>
                  <label htmlFor="maintenance-priority" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Prioridade
                  </label>
                  <select
                    id="maintenance-priority"
                    aria-invalid={errors.priority ? true : undefined}
                    aria-describedby={errors.priority ? "maintenance-priority-error" : undefined}
                    className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-blue-400"
                    {...register("priority")}
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                  </select>
                  {errors.priority?.message && <p id="maintenance-priority-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.priority.message}</p>}
                </div>
              )}

              <Input
                label="Oficina"
                placeholder="Ex.: Oficina Central"
                className="min-h-12"
                error={errors.workshop?.message}
                {...register("workshop")}
              />

              <div className="md:col-span-2">
                <label htmlFor="maintenance-description" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Descrição
                </label>
                <textarea
                  id="maintenance-description"
                  rows={3}
                  maxLength={1000}
                  aria-invalid={errors.description ? true : undefined}
                  aria-describedby={errors.description ? "maintenance-description-error" : undefined}
                  placeholder="Detalhes do serviço realizado..."
                  className="min-h-[112px] w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-400"
                  {...register("description")}
                />
                {errors.description?.message && <p id="maintenance-description-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.description.message}</p>}
              </div>

              <fieldset className="rounded-xl border border-[#dbe3ed] p-4 dark:border-slate-700 md:col-span-2">
                <legend className="px-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Controle da próxima troca</legend>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Controller
                    control={control}
                    name="next_change_km"
                    render={({ field }) => (
                      <Input
                        label="Quilometragem da próxima troca"
                        type="text"
                        inputMode="numeric"
                        placeholder="Ex.: 60.000"
                        className="min-h-12"
                        error={errors.next_change_km?.message}
                        value={formatIntegerInput(field.value)}
                        onChange={(event) => field.onChange(parseIntegerInput(event.target.value) as unknown as number)}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    )}
                  />
                  <Input
                    label="Data da próxima troca"
                    type="date"
                    className="min-h-12"
                    error={errors.next_change_date?.message}
                    {...register("next_change_date")}
                  />
                </div>
              </fieldset>

              <div className="md:col-span-2">
                <label htmlFor="maintenance-notes" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Observações
                </label>
                <textarea
                  id="maintenance-notes"
                  rows={3}
                  maxLength={500}
                  aria-invalid={errors.notes ? true : undefined}
                  aria-describedby={errors.notes ? "maintenance-notes-error" : undefined}
                  placeholder="Anotações adicionais..."
                  className="min-h-[112px] w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-400"
                  {...register("notes")}
                />
                {errors.notes?.message && <p id="maintenance-notes-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.notes.message}</p>}
              </div>
            </div>
          </FormSection>

          <div className="hidden justify-end gap-3 border-t border-[#dbe3ed] py-5 dark:border-slate-700 md:flex">
            <Link
              href={cancelHref}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#c7d3e2] px-5 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </Link>
            <Button type="submit" loading={busy} className="min-h-[48px] min-w-[220px] rounded-xl px-6 text-sm font-semibold">
              {submitLabel}
            </Button>
          </div>
        </Card>

        <MobileFormSubmitBar label={submitLabel} loading={busy} />
      </form>
    </div>
  );
}
