"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Calculator, Fuel, SlidersHorizontal, Zap } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormSection } from "@/components/forms/FormSection";
import { Input } from "@/components/ui/Input";
import { MobileFormSubmitBar } from "@/components/layout/MobileFormSubmitBar";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import { useNextOdometerSuggestion } from "../viewmodel/useFuel";
import { fuelSchema, type FuelFormData } from "../model/schemas";
import type { FuelLog } from "../model/types";
import {
  formatCurrencyInput,
  formatIntegerInput,
  parseCurrencyInput,
  parseIntegerInput,
} from "@/utils/form-number-format";

interface FuelFormProps {
  title: string;
  backHref: string;
  backLabel: string;
  cancelHref: string;
  subtitle?: string;
  defaultValues?: Partial<FuelLog>;
  onSubmit: (data: FuelFormData) => Promise<void>;
  loading?: boolean;
  submitLabel: string;
}

const fuelTypeLabels: Record<string, string> = {
  gasolina: "Gasolina",
  etanol: "Etanol",
  diesel: "Diesel",
  gnv: "GNV",
};

function localToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatLiters(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "";
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
}

function parseLiters(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const normalized = trimmed.includes(",")
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed;
  const numeric = Number(normalized.replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) ? numeric : undefined;
}

function sanitizeLitersDraft(value: string) {
  const cleaned = value.replace(/[^\d.,]/g, "");
  const decimalIndex = Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."));
  if (decimalIndex < 0) return cleaned;
  const whole = cleaned.slice(0, decimalIndex).replace(/[.,]/g, "");
  const fraction = cleaned.slice(decimalIndex + 1).replace(/[.,]/g, "").slice(0, 3);
  return `${whole}${cleaned[decimalIndex]}${fraction}`;
}

export function FuelForm({
  title,
  backHref,
  backLabel,
  cancelHref,
  subtitle,
  defaultValues,
  onSubmit,
  loading = false,
  submitLabel,
}: FuelFormProps) {
  const { data: vehicles } = useVehicles();
  const [optionalOpen, setOptionalOpen] = useState(() => Boolean(defaultValues?.gas_station || defaultValues?.notes));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [odometerWasEdited, setOdometerWasEdited] = useState(false);
  const [litersDraft, setLitersDraft] = useState(() => formatLiters(defaultValues?.liters));
  const isSubmittingRef = useRef(false);
  const lastPrefilledVehicleId = useRef<string | null>(null);
  const isEditing = Boolean(defaultValues?.id);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FuelFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(fuelSchema) as any,
    defaultValues: defaultValues
      ? {
          vehicle_id: defaultValues.vehicle_id || "",
          date: defaultValues.date || "",
          odometer_km: defaultValues.odometer_km ?? (undefined as unknown as number),
          liters: defaultValues.liters ?? (undefined as unknown as number),
          total_cost: defaultValues.total_cost ?? (undefined as unknown as number),
          fuel_type: defaultValues.fuel_type || "gasolina",
          is_full_tank: defaultValues.is_full_tank ?? true,
          gas_station: defaultValues.gas_station || "",
          notes: defaultValues.notes || "",
        }
      : {
          vehicle_id: "",
          date: "",
          odometer_km: undefined as unknown as number,
          liters: undefined as unknown as number,
          total_cost: undefined as unknown as number,
          fuel_type: "gasolina",
          is_full_tank: true,
          gas_station: "",
          notes: "",
        },
  });

  const watchedVehicleId = useWatch({ control, name: "vehicle_id" });
  const watchedOdometer = useWatch({ control, name: "odometer_km" });
  const watchedLiters = useWatch({ control, name: "liters" });
  const watchedTotalCost = useWatch({ control, name: "total_cost" });
  const selectedVehicle = vehicles?.find((vehicle) => vehicle.id === watchedVehicleId);
  const odometerSuggestionQuery = useNextOdometerSuggestion(watchedVehicleId ?? "", !isEditing);
  const suggestedOdometer = odometerSuggestionQuery.data ?? null;
  const litersRegistration = register("liters");
  const hasOptionalErrors = Boolean(errors.gas_station || errors.notes);
  const busy = loading || isSubmitting;
  const pricePerLiter = Number(watchedLiters) > 0 && Number(watchedTotalCost) > 0
    ? Number(watchedTotalCost) / Number(watchedLiters)
    : null;

  useEffect(() => {
    if (defaultValues?.date || getValues("date")) return;
    setValue("date", localToday(), { shouldDirty: false });
  }, [defaultValues?.date, getValues, setValue]);

  useEffect(() => {
    if (defaultValues?.vehicle_id || watchedVehicleId || vehicles?.length !== 1) return;
    setValue("vehicle_id", vehicles[0].id, { shouldDirty: false, shouldValidate: true });
  }, [defaultValues?.vehicle_id, setValue, vehicles, watchedVehicleId]);

  useEffect(() => {
    if (isEditing) return;
    if (!selectedVehicle) {
      lastPrefilledVehicleId.current = null;
      return;
    }
    if (lastPrefilledVehicleId.current === selectedVehicle.id) return;
    lastPrefilledVehicleId.current = selectedVehicle.id;
    setOdometerWasEdited(false);
    setValue("odometer_km", selectedVehicle.current_km, { shouldDirty: false, shouldValidate: true });
  }, [isEditing, selectedVehicle, setValue]);

  useEffect(() => {
    if (isEditing || !selectedVehicle || odometerWasEdited || !odometerSuggestionQuery.isFetched) return;
    setValue("odometer_km", suggestedOdometer ?? selectedVehicle.current_km, {
      shouldDirty: false,
      shouldValidate: true,
    });
  }, [isEditing, odometerWasEdited, odometerSuggestionQuery.isFetched, selectedVehicle, setValue, suggestedOdometer]);

  useEffect(() => {
    if (hasOptionalErrors) setOptionalOpen(true);
  }, [hasOptionalErrors]);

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

  const toggleOptional = () => {
    if (hasOptionalErrors) {
      setOptionalOpen(true);
      return;
    }
    setOptionalOpen((open) => !open);
  };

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
            <h1 className="text-[1.8rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] md:text-[2.4rem] dark:text-white">{title}</h1>
            {subtitle && <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400 md:text-base">{subtitle}</p>}
          </div>
        </div>
      </header>

      <form id="fuel-form" onSubmit={submitForm} className="w-full pb-24 md:pb-0">
        <Card className="overflow-hidden rounded-[20px] border-[#d5dfec] bg-white px-4 py-1 dark:border-slate-700 dark:bg-slate-900 sm:px-5 md:rounded-[22px] md:px-8 md:py-2">
          <FormSection
            id="fuel-details"
            title="Dados do abastecimento"
            icon={Fuel}
            divided={false}
            headerAside={(
              <Image
                src="/images/pessoauto/abastecimento.png"
                alt="Ilustração técnica de um bico de abastecimento e uma gota de combustível"
                width={1586}
                height={992}
                className="block h-auto w-[34%] min-w-[88px] max-w-[280px] shrink-0 object-contain"
              />
            )}
          >
            <div className="grid grid-cols-1 items-start gap-x-5 gap-y-5 sm:grid-cols-2 md:gap-x-6 md:gap-y-6 xl:grid-cols-3">
              <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                <label htmlFor="fuel-vehicle" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Veículo *</label>
                <select
                  id="fuel-vehicle"
                  aria-invalid={errors.vehicle_id ? true : undefined}
                  aria-describedby={errors.vehicle_id ? "fuel-vehicle-error" : undefined}
                  className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  {...register("vehicle_id")}
                >
                  <option value="">Selecione um veículo...</option>
                  {vehicles?.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.brand} {vehicle.model} ({vehicle.year})</option>)}
                </select>
                {errors.vehicle_id?.message && <p id="fuel-vehicle-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.vehicle_id.message}</p>}
              </div>

              <div className="min-w-0">
                <Input
                  label="Data *"
                  type="date"
                  className="min-h-12"
                  error={errors.date?.message}
                  {...register("date")}
                />
              </div>

              <div className="relative min-w-0">
                <Controller
                  control={control}
                  name="odometer_km"
                  render={({ field }) => <Input
                    label="Hodômetro *"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ex.: 50.000"
                    className="min-h-12 pr-14"
                    error={errors.odometer_km?.message}
                    value={formatIntegerInput(field.value)}
                    onChange={(event) => {
                      setOdometerWasEdited(true);
                      field.onChange(parseIntegerInput(event.target.value) as unknown as number);
                    }}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />}
                />
                <span className="pointer-events-none absolute right-4 top-[38px] text-base font-semibold text-slate-500 dark:text-slate-400">km</span>
                {selectedVehicle && !isEditing && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Última leitura real: {selectedVehicle.current_km.toLocaleString("pt-BR")} km
                  </p>
                )}
                {!isEditing && odometerSuggestionQuery.isFetching && selectedVehicle && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Calculando estimativa…</p>
                )}
                {!isEditing && suggestedOdometer != null && selectedVehicle && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-50/80 px-2.5 py-2 text-xs text-slate-700 dark:bg-blue-950/35 dark:text-slate-300">
                    <p className="flex min-w-0 items-start gap-1.5">
                      <Calculator className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <span>
                        Próxima sugestão: <strong className="tabular-nums">{suggestedOdometer.toLocaleString("pt-BR")} km</strong>. Confira no painel.
                      </span>
                    </p>
                    {odometerWasEdited && Number(watchedOdometer) !== suggestedOdometer && (
                      <button
                        type="button"
                        onClick={() => {
                          setValue("odometer_km", suggestedOdometer, { shouldDirty: true, shouldValidate: true });
                          setOdometerWasEdited(false);
                        }}
                        className="min-h-8 shrink-0 rounded-md px-2 font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-900/50"
                      >
                        Usar estimativa
                      </button>
                    )}
                  </div>
                )}
                {!isEditing && odometerSuggestionQuery.isError && selectedVehicle && (
                  <p role="status" className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Não foi possível calcular uma estimativa. Confira a leitura no painel do veículo.
                  </p>
                )}
              </div>

              <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                <label htmlFor="fuel-type" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Combustível *</label>
                <select
                  id="fuel-type"
                  aria-invalid={errors.fuel_type ? true : undefined}
                  aria-describedby={errors.fuel_type ? "fuel-type-error" : undefined}
                  className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                  {...register("fuel_type")}
                >
                  {Object.entries(fuelTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                {errors.fuel_type?.message && <p id="fuel-type-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.fuel_type.message}</p>}
              </div>

              <div className="relative min-w-0">
                <label htmlFor="fuel-liters" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Litros *</label>
                <input
                  id="fuel-liters"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  name={litersRegistration.name}
                  ref={litersRegistration.ref}
                  placeholder="0,000"
                  value={litersDraft}
                  aria-invalid={errors.liters ? true : undefined}
                  aria-describedby={errors.liters ? "fuel-liters-error" : undefined}
                  onChange={(event) => {
                    const next = sanitizeLitersDraft(event.target.value);
                    setLitersDraft(next);
                    setValue("liters", parseLiters(next) as unknown as number, { shouldDirty: true, shouldValidate: Boolean(errors.liters) });
                  }}
                  onBlur={(event) => {
                    void litersRegistration.onBlur(event);
                    const parsed = parseLiters(litersDraft);
                    setLitersDraft(formatLiters(parsed));
                    setValue("liters", parsed as unknown as number, { shouldTouch: true, shouldValidate: true });
                  }}
                  className={`min-h-12 w-full rounded-lg border bg-white px-3 py-2 pr-10 text-base text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 ${errors.liters ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"}`}
                />
                <span className="pointer-events-none absolute right-4 top-[38px] text-base font-semibold text-slate-500 dark:text-slate-400">L</span>
                {errors.liters?.message && <p id="fuel-liters-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.liters.message}</p>}
              </div>

              <Controller
                control={control}
                name="total_cost"
                render={({ field }) => <Input
                  label="Valor total *"
                  type="text"
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  className="min-h-12"
                  error={errors.total_cost?.message}
                  value={formatCurrencyInput(field.value)}
                  onChange={(event) => field.onChange(parseCurrencyInput(event.target.value) as unknown as number)}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                />}
              />

              {pricePerLiter != null && Number.isFinite(pricePerLiter) && (
                <div className="flex items-center gap-2.5 rounded-xl bg-blue-50/80 px-3 py-2.5 text-sm text-slate-700 dark:bg-blue-950/35 dark:text-slate-300 sm:col-span-2 xl:col-span-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 dark:bg-slate-900 dark:text-blue-400"><Zap className="h-4 w-4" aria-hidden="true" /></span>
                  <span>Preço por litro</span>
                  <strong className="ml-auto text-base font-bold tabular-nums text-blue-700 dark:text-blue-300">{pricePerLiter.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}/L</strong>
                </div>
              )}
            </div>

            <label htmlFor="fuel-full-tank" className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-lg pr-3 text-base font-medium text-slate-800 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 dark:text-slate-100">
              <input id="fuel-full-tank" type="checkbox" className="h-5 w-5 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500" {...register("is_full_tank")} />
              Tanque cheio
            </label>

            <FormSection
              id="fuel-optional"
              title="Posto e observações"
              icon={SlidersHorizontal}
              optional
              collapsible
              expanded={optionalOpen}
              onToggle={toggleOptional}
            >
              <div className="space-y-5">
                <Input
                  label="Posto"
                  placeholder="Ex.: Posto Ipiranga"
                  className="min-h-12"
                  error={errors.gas_station?.message}
                  {...register("gas_station")}
                />
                <div>
                  <label htmlFor="fuel-notes" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observações</label>
                  <textarea
                    id="fuel-notes"
                    rows={3}
                    maxLength={500}
                    aria-invalid={errors.notes ? true : undefined}
                    aria-describedby={errors.notes ? "fuel-notes-error" : undefined}
                    placeholder="Anotações adicionais..."
                    className={`min-h-[112px] w-full resize-y rounded-lg border bg-white px-3 py-2 text-base text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 ${errors.notes ? "border-red-500 dark:border-red-400" : "border-gray-300 dark:border-gray-600"}`}
                    {...register("notes")}
                  />
                  {errors.notes?.message && <p id="fuel-notes-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.notes.message}</p>}
                </div>
              </div>
            </FormSection>
          </FormSection>

          <div className="hidden justify-end gap-3 border-t border-[#dbe3ed] py-5 dark:border-slate-700 md:flex">
            <Link href={cancelHref} className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#c7d3e2] px-5 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800">Cancelar</Link>
            <Button type="submit" loading={busy} className="min-h-[48px] min-w-[210px] rounded-xl px-6 text-sm font-semibold">{submitLabel}</Button>
          </div>
        </Card>
        <MobileFormSubmitBar label={submitLabel} loading={busy} />
      </form>
    </div>
  );
}
