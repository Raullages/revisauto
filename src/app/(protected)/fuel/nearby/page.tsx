"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Fuel,
  MapPin,
  Navigation,
  TriangleAlert,
} from "lucide-react";
import { PremiumFeatureGate } from "@/components/billing/PremiumFeatureGate";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { FuelModuleTabs, FuelPremiumMenu } from "@/features/fuel/view/FuelModuleNavigation";
import { isPremiumTier } from "@/features/billing/model/plans";
import { useCurrentPlan } from "@/features/billing/viewmodel/useBilling";
import { requestCurrentPosition } from "@/lib/mobile/reminder";

type Station = {
  id: string;
  name: string;
  brand: string | null;
  address: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  products: unknown;
};

type NearbyResponse = {
  stations: Station[];
  count: number;
  radiusMeters: number;
};

type UserLocation = {
  latitude: number;
  longitude: number;
};

type ViewState =
  | { type: "loading" }
  | { type: "location-denied" }
  | { type: "error" }
  | { type: "empty"; count: number }
  | { type: "stations"; stations: Station[]; count: number };

function getMapsUrl(latitude: number, longitude: number, origin: UserLocation | null) {
  const destination = `${latitude},${longitude}`;
  if (!origin) return `https://www.google.com/maps/search/?api=1&query=${destination}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination}`;
}

function formatStationName(name: string) {
  const trimmed = (name ?? "").trim().replace(/\s+/g, " ");
  if (!trimmed) return "Posto sem nome";
  if (trimmed !== trimmed.toLocaleUpperCase("pt-BR")) return trimmed;
  return trimmed.replace(/[A-ZÀ-Þ][A-ZÀ-Þ0-9/.-]*/g, (word) => {
    const letters = word.match(/[A-ZÀ-Þ]/g) ?? [];
    if (letters.length <= 3) return word;
    return `${word.charAt(0)}${word.slice(1).toLocaleLowerCase("pt-BR")}`;
  });
}

function getStationAddress(station: Station) {
  return [station.address, station.neighborhood, station.city, station.state]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(", ");
}

function formatDistance(distanceMeters: number) {
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) return null;
  if (distanceMeters < 1000) return `${Math.round(distanceMeters).toLocaleString("pt-BR")} m`;
  return `${(distanceMeters / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
}

function getNearestStationId(stations: Station[]) {
  let nearest: Station | null = null;
  for (const station of stations) {
    if (!Number.isFinite(station.distanceMeters) || station.distanceMeters < 0) continue;
    if (!nearest || station.distanceMeters < nearest.distanceMeters) nearest = station;
  }
  return nearest?.id ?? null;
}

function DirectionsAction({ station, location, primary = false }: { station: Station; location: UserLocation | null; primary?: boolean }) {
  if (!Number.isFinite(station.latitude) || !Number.isFinite(station.longitude)) return null;
  return (
    <a
      href={getMapsUrl(station.latitude, station.longitude, location)}
      target="_blank"
      rel="noreferrer"
      aria-label={`Como chegar a ${formatStationName(station.name)}`}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:px-4 ${primary ? "text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-slate-800 xl:bg-blue-600 xl:text-white xl:hover:bg-blue-700 dark:xl:bg-blue-500 dark:xl:hover:bg-blue-600" : "text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-slate-800 xl:border xl:border-blue-600 xl:hover:bg-blue-50 dark:xl:border-blue-400 dark:xl:hover:bg-slate-800"}`}
    >
      <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Como chegar</span>
      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </a>
  );
}

function StationDistanceBadge({ distanceMeters }: { distanceMeters: number }) {
  const distance = formatDistance(distanceMeters);
  if (!distance) return null;
  return <span className="inline-flex min-h-8 shrink-0 items-center rounded-full bg-[#eaf2ff] px-3 text-sm font-bold tabular-nums text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">{distance}</span>;
}

function NearestBadge() {
  return <span className="inline-flex min-h-7 shrink-0 items-center rounded-full bg-blue-100 px-2.5 text-xs font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">Mais próximo</span>;
}

function StationIcon() {
  return <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eaf2ff] text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 sm:h-14 sm:w-14"><Fuel className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden="true" /></span>;
}

function NearbyStationRow({ station, location, nearest }: { station: Station; location: UserLocation | null; nearest: boolean }) {
  const name = formatStationName(station.name);
  const address = getStationAddress(station);
  return (
    <div className={`grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 px-4 py-4 ${nearest ? "rounded-[16px] border border-blue-200 dark:border-blue-900/70" : "border-b border-[#dbe3ed] last:border-b-0 dark:border-slate-700"}`}>
      <div className="flex min-w-0 items-center gap-3.5">
        <StationIcon />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-base font-bold leading-snug text-[#101d35] dark:text-white">{name}</h2>
          {station.brand?.trim() && <p className="mt-0.5 break-words text-sm font-medium text-blue-700 dark:text-blue-300">{station.brand.trim()}</p>}
          {address && <p className="mt-1 break-words text-sm leading-snug text-slate-600 dark:text-slate-300">{address}</p>}
          {nearest && <div className="mt-2"><NearestBadge /></div>}
        </div>
      </div>
      <StationDistanceBadge distanceMeters={station.distanceMeters} />
      <DirectionsAction station={station} location={location} primary={nearest} />
    </div>
  );
}

function NearbyStationCard({ station, location, nearest }: { station: Station; location: UserLocation | null; nearest: boolean }) {
  const address = getStationAddress(station);
  return (
    <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardBody className="p-4">
        <div className="flex min-w-0 items-center gap-3">
          <StationIcon />
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-base font-bold leading-snug text-[#101d35] dark:text-white">{formatStationName(station.name)}</h2>
            {station.brand?.trim() && <p className="mt-0.5 break-words text-sm font-medium text-blue-700 dark:text-blue-300">{station.brand.trim()}</p>}
          </div>
        </div>

        {address && (
          <div className="mt-3 flex min-w-0 items-start gap-2.5">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-600 dark:text-slate-400" aria-hidden="true" />
            <p className="min-w-0 break-words text-sm leading-snug text-slate-600 dark:text-slate-300">{address}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-[#dbe3ed] pt-3 dark:border-slate-700">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Navigation className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span className="text-sm font-bold tabular-nums text-blue-700 dark:text-blue-300">{formatDistance(station.distanceMeters) ?? "Distância indisponível"}</span>
            {nearest && <NearestBadge />}
          </div>
          <DirectionsAction station={station} location={location} />
        </div>
      </CardBody>
    </Card>
  );
}

function NearbyStationsSkeleton() {
  return (
    <div className="space-y-3" aria-label="Carregando postos próximos">
      <div className="flex items-center gap-3 px-1"><Skeleton className="h-4 w-48" /><Skeleton className="h-4 w-32" /></div>
      <div className="hidden space-y-2 xl:block">
        {[1, 2, 3].map((item) => <Skeleton key={item} className="h-[104px] rounded-[16px]" />)}
      </div>
      <div className="space-y-3 xl:hidden">
        {[1, 2, 3].map((item) => <Skeleton key={item} className="h-[190px] rounded-[18px]" />)}
      </div>
    </div>
  );
}

function NearbyStationsEmpty({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      icon={<Image src="/images/pessoauto/posto.png" alt="" width={1774} height={887} className="mx-auto h-auto w-full max-w-[470px] object-contain" />}
      title="Nenhum posto encontrado"
      description="Não encontramos postos próximos à sua localização."
      action={<Button onClick={onRetry} className="min-h-11">Tentar novamente</Button>}
      className="py-8 sm:py-10"
    />
  );
}

export default function NearbyFuelStationsPage() {
  const { data: plan, isLoading: loadingPlan } = useCurrentPlan();
  const [view, setView] = useState<ViewState>({ type: "loading" });
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const premium = isPremiumTier(plan?.subscription_tier);

  useEffect(() => {
    if (loadingPlan || !premium) return;
    let active = true;
    setView({ type: "loading" });

    void (async () => {
      let origin: UserLocation;
      try {
        const position = await requestCurrentPosition();
        if (!active) return;
        origin = { latitude: position.coords.latitude, longitude: position.coords.longitude };
        setUserLocation(origin);
      } catch {
        if (active) setView({ type: "location-denied" });
        return;
      }

      try {
        const query = new URLSearchParams({
          lat: String(origin.latitude),
          lng: String(origin.longitude),
          radiusMeters: "5000",
          limit: "10",
        });
        const response = await fetch(`/api/fuel-stations/nearby?${query.toString()}`);
        if (!active) return;
        if (!response.ok) {
          setView({ type: "error" });
          return;
        }

        const payload = (await response.json()) as NearbyResponse;
        if (!active) return;
        if (payload.stations.length === 0) {
          setView({ type: "empty", count: payload.count });
          return;
        }
        setView({ type: "stations", stations: payload.stations, count: payload.count });
      } catch {
        if (active) setView({ type: "error" });
      }
    })();

    return () => { active = false; };
  }, [loadingPlan, premium, retryKey]);

  const retry = () => {
    setView({ type: "loading" });
    setRetryKey((current) => current + 1);
  };

  const stations = view.type === "stations" ? view.stations : [];
  const nearestStationId = getNearestStationId(stations);
  const count = view.type === "stations" || view.type === "empty" ? view.count : 0;
  const countDescription = `${count} posto${count === 1 ? "" : "s"} próximo${count === 1 ? "" : "s"} à sua localização.`;

  return (
    <div className="space-y-4 pb-6 md:space-y-5 md:pb-0">
      <div className="flex items-center justify-between gap-3 xl:hidden">
        <h1 className="min-w-0 text-[1.8rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white md:hidden">Postos próximos</h1>
        <span className="hidden min-w-0 flex-1 md:block" />
        <FuelPremiumMenu activeHref="/fuel/nearby" />
      </div>

      <Card className="hidden overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900 xl:block">
        <div className="px-1 pt-1"><FuelModuleTabs activeHref="/fuel/nearby" /></div>
      </Card>

      {loadingPlan ? (
        <NearbyStationsSkeleton />
      ) : !premium ? (
        <PremiumFeatureGate
          title="Postos próximos fazem parte do Premium"
          description="Desbloqueie a busca por postos próximos para agilizar o registro dos seus abastecimentos."
        />
      ) : (
        <Card className="overflow-hidden rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
          <CardBody className="p-3 sm:p-4 xl:p-5">
            <p className="mb-3 px-1 text-sm text-slate-600 dark:text-slate-300 sm:text-base" aria-live="polite">
              {view.type === "loading" ? "Obtendo sua localização..." : countDescription}
            </p>

            {view.type === "loading" ? <NearbyStationsSkeleton /> : null}

            {view.type === "location-denied" && (
              <div className="rounded-[16px] border border-amber-200 bg-amber-50/70 px-4 py-6 dark:border-amber-900/50 dark:bg-amber-950/20">
                <EmptyState
                  icon={<MapPin className="h-10 w-10 text-amber-600 dark:text-amber-300" aria-hidden="true" />}
                  title="Localização indisponível"
                  description="Permita o acesso à localização para encontrar os postos mais próximos. Verifique também as permissões do navegador ou dispositivo."
                  action={<Button onClick={retry} className="min-h-11">Tentar novamente</Button>}
                  className="py-4"
                />
              </div>
            )}

            {view.type === "error" && (
              <div className="rounded-[16px] border border-[#dbe3ed] px-4 py-6 dark:border-slate-700">
                <EmptyState
                  icon={<TriangleAlert className="h-10 w-10 text-amber-600 dark:text-amber-300" aria-hidden="true" />}
                  title="Não foi possível carregar os postos"
                  description="Ocorreu um problema ao buscar os postos próximos. Tente novamente."
                  action={<Button onClick={retry} className="min-h-11">Tentar novamente</Button>}
                  className="py-4"
                />
              </div>
            )}

            {view.type === "empty" && <NearbyStationsEmpty onRetry={retry} />}

            {view.type === "stations" && (
              <>
                <div className="hidden xl:block">
                  {view.stations.map((station) => <NearbyStationRow key={station.id} station={station} location={userLocation} nearest={station.id === nearestStationId} />)}
                </div>
                <div className="space-y-3 xl:hidden">
                  {view.stations.map((station) => <NearbyStationCard key={station.id} station={station} location={userLocation} nearest={station.id === nearestStationId} />)}
                </div>
              </>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
