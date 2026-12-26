"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { ArrowLeft, CarFront, FileText, ImagePlus, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormSection } from "@/components/forms/FormSection";
import { Input } from "@/components/ui/Input";
import { MobileFormSubmitBar } from "@/components/layout/MobileFormSubmitBar";
import { vehicleSchema } from "../model/schemas";
import type { VehicleFormData } from "../model/schemas";
import type { Vehicle } from "../model/types";
import { VehicleBlueprint } from "./VehicleBlueprint";
import { formatIntegerInput, parseIntegerInput } from "@/utils/form-number-format";

const fuelOptions = [
  { value: "", label: "Selecione" },
  { value: "Gasolina", label: "Gasolina" },
  { value: "Etanol", label: "Etanol" },
  { value: "Flex", label: "Flex" },
  { value: "Diesel", label: "Diesel" },
  { value: "GNV", label: "GNV" },
  { value: "Elétrico", label: "Elétrico" },
  { value: "Híbrido", label: "Híbrido" },
];

interface VehicleFormProps {
  title: string;
  backHref: string;
  backLabel: string;
  cancelHref: string;
  subtitle?: string;
  defaultValues?: Partial<Vehicle>;
  onSubmit: (data: VehicleFormData, photo: File | null, removePhoto: boolean) => Promise<void>;
  loading?: boolean;
  submitLabel: string;
}

const fuelValues = ["", "Gasolina", "Etanol", "Flex", "Diesel", "GNV", "Elétrico", "Híbrido"] as const;

function toFuelValue(value: string | null | undefined): typeof fuelValues[number] {
  if (value && fuelValues.includes(value as typeof fuelValues[number])) {
    return value as typeof fuelValues[number];
  }
  return "";
}

export function VehicleForm({
  title,
  backHref,
  backLabel,
  cancelHref,
  subtitle,
  defaultValues,
  onSubmit,
  loading = false,
  submitLabel,
}: VehicleFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(defaultValues?.photo_url ?? null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [characteristicsOpen, setCharacteristicsOpen] = useState(() => Boolean(
    defaultValues?.version || defaultValues?.plate || defaultValues?.color || defaultValues?.fuel || defaultValues?.average_consumption_km_l,
  ));
  const [documentationOpen, setDocumentationOpen] = useState(() => Boolean(
    defaultValues?.chassis || defaultValues?.renavam || defaultValues?.acquisition_date || defaultValues?.purchase_km != null || defaultValues?.notes,
  ));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(vehicleSchema) as any,
    defaultValues: defaultValues
      ? {
          brand: defaultValues.brand || "",
          model: defaultValues.model || "",
          year: defaultValues.year ?? undefined,
          version: defaultValues.version || "",
          plate: defaultValues.plate || "",
          color: defaultValues.color || "",
          fuel: toFuelValue(defaultValues.fuel),
          current_km: defaultValues.current_km ?? (undefined as unknown as number),
          purchase_km: defaultValues.purchase_km ?? undefined,
          average_consumption_km_l: defaultValues.average_consumption_km_l ?? undefined,
          chassis: defaultValues.chassis || "",
          renavam: defaultValues.renavam || "",
          acquisition_date: defaultValues.acquisition_date || "",
          notes: defaultValues.notes || "",
        }
      : {
          brand: "",
          model: "",
          year: undefined,
          version: "",
          plate: "",
          color: "",
          fuel: "" as const,
          current_km: undefined as unknown as number,
          purchase_km: undefined,
          average_consumption_km_l: undefined,
          chassis: "",
          renavam: "",
          acquisition_date: "",
          notes: "",
        },
  });

  const hasCharacteristicsErrors = Boolean(errors.version || errors.plate || errors.color || errors.fuel || errors.average_consumption_km_l);
  const hasDocumentationErrors = Boolean(errors.chassis || errors.renavam || errors.acquisition_date || errors.purchase_km || errors.notes);

  useEffect(() => {
    if (hasCharacteristicsErrors) setCharacteristicsOpen(true);
    if (hasDocumentationErrors) setDocumentationOpen(true);
  }, [hasCharacteristicsErrors, hasDocumentationErrors]);

  useEffect(() => {
    if (!photoFile) return;
    const objectUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photoFile]);

  const busy = loading || isSubmitting;
  const submitForm = handleSubmit(async (data) => {
    if (busy || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onSubmit(data, photoFile, removePhoto);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  });

  const toggleCharacteristics = () => {
    if (hasCharacteristicsErrors) {
      setCharacteristicsOpen(true);
      return;
    }
    setCharacteristicsOpen((open) => !open);
  };

  const toggleDocumentation = () => {
    if (hasDocumentationErrors) {
      setDocumentationOpen(true);
      return;
    }
    setDocumentationOpen((open) => !open);
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Escolha uma imagem JPG, PNG ou WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setPhotoError(null);
    setPhotoFile(file);
    setRemovePhoto(false);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setRemovePhoto(true);
    setPhotoError(null);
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
            <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] md:text-[2.4rem] dark:text-white">
              {title}
            </h1>
            {subtitle && <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400 md:text-base">{subtitle}</p>}
          </div>
        </div>
      </header>

      <form id="vehicle-form" onSubmit={submitForm} className="w-full">
        <Card className="overflow-hidden rounded-[20px] border-[#d5dfec] bg-white px-5 py-1 dark:border-slate-700 dark:bg-slate-900 md:rounded-[22px] md:px-8 md:py-2">
          <FormSection
            id="vehicle-essentials"
            title="Dados essenciais"
            description={title === "Editar veículo" ? "Atualize os dados essenciais do veículo." : "Preencha estes campos para cadastrar o veículo."}
            icon={CarFront}
            divided={false}
            headerAside={<VehicleBlueprint className="block h-auto w-[38%] min-w-[92px] max-w-[390px] shrink-0 object-contain" />}
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 md:gap-y-6">
              <Input
                label="Marca *"
                placeholder="Ex.: Toyota"
                className="min-h-12"
                error={errors.brand?.message}
                {...register("brand")}
              />
              <Input
                label="Modelo *"
                placeholder="Ex.: Corolla"
                className="min-h-12"
                error={errors.model?.message}
                {...register("model")}
              />
              <Input
                label="Ano *"
                type="number"
                inputMode="numeric"
                step="1"
                placeholder="Ex.: 2022"
                className="min-h-12"
                error={errors.year?.message}
                {...register("year")}
              />
              <div className="relative">
                <Controller
                  control={control}
                  name="current_km"
                  render={({ field }) => (
                    <Input
                      label="Quilometragem atual *"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex.: 50.000"
                      className="min-h-12 pr-14"
                      error={errors.current_km?.message}
                      value={formatIntegerInput(field.value)}
                      onChange={(event) => {
                        field.onChange(parseIntegerInput(event.target.value) as unknown as number);
                      }}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  )}
                />
                <span className="pointer-events-none absolute right-4 top-[42px] text-base font-semibold text-slate-500 dark:text-slate-400">
                  km
                </span>
              </div>
            </div>
            <div className="mt-5 border-t border-[#dbe3ed] pt-5 dark:border-slate-700">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Foto do veículo <span className="font-normal text-slate-500">(opcional)</span></p>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {photoPreview ? (
                  <div className="relative h-28 w-full overflow-hidden rounded-xl border border-[#d5dfec] bg-slate-50 sm:w-44 dark:border-slate-700 dark:bg-slate-800">
                    <Image src={photoPreview} alt="Prévia da foto do veículo" fill sizes="176px" unoptimized className="object-cover" />
                  </div>
                ) : (
                  <div className="flex h-28 w-full items-center justify-center rounded-xl border border-dashed border-[#c7d3e2] bg-slate-50 text-slate-400 sm:w-44 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-500">
                    <CarFront className="h-10 w-10" strokeWidth={1.4} aria-hidden="true" />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#c7d3e2] px-4 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {photoPreview ? "Trocar foto" : "Escolher foto"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" aria-label="Escolher foto do veículo" />
                  </label>
                  {photoPreview && (
                    <button type="button" onClick={handleRemovePhoto} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-slate-300 dark:hover:bg-red-950/30 dark:hover:text-red-400">
                      <X className="h-4 w-4" aria-hidden="true" /> Remover
                    </button>
                  )}
                  <p className="w-full text-xs text-slate-500 dark:text-slate-400">JPG, PNG ou WEBP · até 5 MB</p>
                </div>
              </div>
              {photoError && <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">{photoError}</p>}
            </div>
          </FormSection>

          <FormSection
            id="vehicle-characteristics"
            title="Características"
            icon={SlidersHorizontal}
            optional
            collapsible
            expanded={characteristicsOpen}
            onToggle={toggleCharacteristics}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Input
                label="Versão"
                placeholder="Ex.: XEI 2.0"
                className="min-h-12"
                error={errors.version?.message}
                {...register("version")}
              />
              <Input
                label="Placa"
                placeholder="Ex.: ABC1D23"
                className="min-h-12"
                error={errors.plate?.message}
                {...register("plate")}
              />
              <Input
                label="Cor"
                placeholder="Ex.: Prata"
                className="min-h-12"
                error={errors.color?.message}
                {...register("color")}
              />
              <div>
                <label htmlFor="vehicle-fuel" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Combustível
                </label>
                <select
                  id="vehicle-fuel"
                  aria-invalid={errors.fuel ? true : undefined}
                  aria-describedby={errors.fuel ? "vehicle-fuel-error" : undefined}
                className="min-h-12 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-blue-400 dark:focus:ring-blue-400"
                  {...register("fuel")}
                >
                  {fuelOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                {errors.fuel?.message && (
                  <p id="vehicle-fuel-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.fuel.message}
                  </p>
                )}
              </div>
              <Input
                label="Consumo médio (km/L)"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 12,5"
                className="min-h-12"
                error={errors.average_consumption_km_l?.message}
                {...register("average_consumption_km_l")}
              />
            </div>
          </FormSection>

          <FormSection
            id="vehicle-documentation"
            title="Documentação e histórico"
            icon={FileText}
            optional
            collapsible
            expanded={documentationOpen}
            onToggle={toggleDocumentation}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Input
                label="Chassi"
                placeholder="Ex.: 9BW..."
                className="min-h-12"
                error={errors.chassis?.message}
                {...register("chassis")}
              />
              <Input
                label="Renavam"
                placeholder="Ex.: 12345678901"
                className="min-h-12"
                error={errors.renavam?.message}
                {...register("renavam")}
              />
              <Input
                label="Data de aquisição"
                type="date"
                className="min-h-12"
                error={errors.acquisition_date?.message}
                {...register("acquisition_date")}
              />
              <div className="relative">
                <Controller
                  control={control}
                  name="purchase_km"
                  render={({ field }) => (
                    <Input
                      label="Hodômetro na compra"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ex.: 42.000"
                      className="min-h-12 pr-14"
                      error={errors.purchase_km?.message}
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
              <div className="xl:col-span-3">
                <label htmlFor="vehicle-notes" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Observações
                </label>
                <textarea
                  id="vehicle-notes"
                  rows={3}
                  maxLength={500}
                  aria-invalid={errors.notes ? true : undefined}
                  aria-describedby={errors.notes ? "vehicle-notes-error" : undefined}
                  placeholder="Anotações sobre o veículo..."
                  className="min-h-[112px] w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 md:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-400"
                  {...register("notes")}
                />
                {errors.notes?.message && (
                  <p id="vehicle-notes-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                    {errors.notes.message}
                  </p>
                )}
              </div>
            </div>
          </FormSection>

          <div className="hidden justify-end gap-3 border-t border-[#dbe3ed] py-5 dark:border-slate-700 md:flex">
            <Link
              href={cancelHref}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#c7d3e2] px-5 text-sm font-semibold text-[#14213a] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Cancelar
            </Link>
            <Button type="submit" loading={busy} className="min-h-[48px] min-w-[190px] rounded-xl px-6 text-sm font-semibold">
              {submitLabel}
            </Button>
          </div>
        </Card>

        <MobileFormSubmitBar label={submitLabel} loading={busy} />
      </form>
    </div>
  );
}
