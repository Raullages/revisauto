"use client";

import { ArrowLeft, Bell, Check, Moon, Plus, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/hooks/useTheme";
import { useNotifications } from "@/features/notifications/viewmodel/useNotifications";
import { useVehicles } from "@/features/vehicles/viewmodel/useVehicles";
import { AndroidInstallButton } from "@/components/layout/AndroidInstallButton";

function VehiclePageHeading() {
  const { data: vehicles, isLoading } = useVehicles(true);
  const count = vehicles?.length ?? 0;

  return (
    <div className="hidden md:block">
      <h1 className="text-[2.35rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white">Veículos</h1>
      <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
        {isLoading ? "Carregando veículos..." : `${count} veículo${count === 1 ? "" : "s"} cadastrado${count === 1 ? "" : "s"}`}
      </p>
    </div>
  );
}

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const isDashboard = pathname === "/dashboard";
  const isVehicles = pathname === "/vehicles";
  const isMaintenances = pathname === "/maintenances";
  const isFuel = pathname === "/fuel";
  const isFuelDetail = /^\/fuel\/[^/]+$/.test(pathname) && !["/fuel/new", "/fuel/nearby", "/fuel/calculator", "/fuel/reports"].includes(pathname);
  const vehicleDetailMatch = pathname !== "/vehicles/new" ? pathname.match(/^\/vehicles\/([^/]+)$/) : null;
  const isVehicleDetail = Boolean(vehicleDetailMatch);
  const isMaintenanceDetail = pathname !== "/maintenances/new" && /^\/maintenances\/[^/]+$/.test(pathname);
  const isNearbyFuelStations = pathname === "/fuel/nearby";
  const isProfile = pathname === "/profile";
  const isFuelForm = pathname === "/fuel/new" || /^\/fuel\/[^/]+\/edit$/.test(pathname);
  const editVehicleMatch = pathname.match(/^\/vehicles\/([^/]+)\/edit$/);
  const editMaintenanceMatch = pathname.match(/^\/maintenances\/([^/]+)\/edit$/);
  const isVehicleForm = pathname === "/vehicles/new" || Boolean(editVehicleMatch);
  const isMaintenanceForm = pathname === "/maintenances/new" || Boolean(editMaintenanceMatch);
  const isFormPage = isVehicleForm || isMaintenanceForm || isFuelForm || isVehicleDetail || isMaintenanceDetail || isFuelDetail;
  const formBackHref = isFuelDetail
    ? "/fuel"
    : isMaintenanceDetail
    ? "/maintenances"
    : isVehicleDetail
    ? "/vehicles"
    : isFuelForm
    ? "/fuel"
    : editVehicleMatch
    ? `/vehicles/${editVehicleMatch[1]}`
    : editMaintenanceMatch
      ? `/maintenances/${editMaintenanceMatch[1]}`
      : isMaintenanceForm
        ? "/maintenances"
        : "/vehicles";
  const formBackLabel = isFuelDetail
    ? "Voltar para abastecimentos"
    : isMaintenanceDetail
    ? "Voltar para manutenções"
    : isVehicleDetail
    ? "Voltar para veículos"
    : isFuelForm
    ? "Voltar para abastecimentos"
    : editVehicleMatch
    ? "Voltar para o veículo"
    : editMaintenanceMatch
      ? "Voltar para a manutenção"
      : isMaintenanceForm
        ? "Voltar para manutenções"
        : "Voltar para veículos";

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleNotificationClick = async (notificationId: string, href: string) => {
    await markAsRead(notificationId);
    setIsOpen(false);
    router.push(href);
  };

  return (
    <header className="z-30 flex h-20 shrink-0 items-center bg-white px-4 dark:bg-slate-950 md:h-[84px] md:bg-transparent md:px-7 dark:md:bg-transparent">
      <div className="flex w-full items-center justify-between gap-4">
        <Link href="/dashboard" className="md:hidden" aria-label="PessoAuto — início">
          <Image src="/logo-light-navbar.png" alt="PessoAuto" width={400} height={100} className="h-auto w-[172px] object-contain dark:hidden" />
          <Image src="/logo-dark-navbar.png" alt="PessoAuto" width={400} height={100} className="hidden h-auto w-[172px] object-contain dark:block" />
        </Link>

        {isDashboard && (
          <h1 className="hidden text-[2.45rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white md:block">
            Dashboard
          </h1>
        )}
        {isVehicles && <VehiclePageHeading />}
        {isMaintenances && (
          <h1 className="hidden text-[2.35rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white md:block">
            Manutenções
          </h1>
        )}
        {isFuel && (
          <h1 className="hidden text-[2.35rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white md:block">
            Abastecimentos
          </h1>
        )}
        {isNearbyFuelStations && (
          <h1 className="hidden text-[2.35rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white md:block">
            Postos próximos
          </h1>
        )}
        {isProfile && (
          <h1 className="hidden text-[2.35rem] font-bold leading-none tracking-[-0.025em] text-[#101d35] dark:text-white md:block">
            Perfil
          </h1>
        )}
        {isFormPage && (
          <Link
            href={formBackHref}
            className="hidden min-h-10 items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:inline-flex dark:text-blue-400 dark:hover:text-blue-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {formBackLabel}
          </Link>
        )}

        <div className="ml-auto flex items-center gap-2.5 md:gap-4">
          <AndroidInstallButton />
          {isVehicles && (
            <Link
              href="/vehicles/new"
              className="hidden min-h-[50px] items-center gap-2 rounded-[13px] bg-blue-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600 md:inline-flex"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Novo veículo
            </Link>
          )}
          {isMaintenances && (
            <Link
              href="/maintenances/new"
              className="hidden min-h-[50px] items-center gap-2 rounded-[13px] bg-blue-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600 md:inline-flex"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Nova manutenção
            </Link>
          )}
          {isFuel && (
            <Link
              href="/fuel/new"
              className="hidden min-h-[50px] items-center gap-2 rounded-[13px] bg-blue-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600 md:inline-flex"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Novo abastecimento
            </Link>
          )}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-label={`Notificações${unreadCount > 0 ? `, ${unreadCount} não lidas` : ""}`}
              aria-expanded={isOpen}
              className="relative rounded-xl p-2 text-[#15233b] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Bell className="h-7 w-7 md:h-6 md:w-6" strokeWidth={2} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-950">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {isOpen && (
              <div className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[20rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#d7e1ef] bg-white shadow-[0_12px_32px_rgba(16,39,73,0.18)] dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-[#e1e7f0] px-4 py-3 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-semibold text-[#101d35] dark:text-white">Notificações</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {unreadCount} não lida{unreadCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">
                    Nenhuma notificação no momento.
                  </div>
                ) : (
                  <div className="max-h-[24rem] overflow-y-auto p-2">
                    {notifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => handleNotificationClick(notification.id, notification.href)}
                        className={`mb-1 flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800 ${
                          notification.isRead ? "opacity-70" : "bg-blue-50/80 dark:bg-blue-950/30"
                        }`}
                      >
                        <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.isRead ? "bg-slate-300 dark:bg-slate-600" : "bg-blue-600"}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{notification.title}</p>
                            {notification.isRead && <Check className="h-4 w-4 shrink-0 text-slate-400" aria-label="Lida" />}
                          </div>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{notification.body}</p>
                          <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">
                            {new Date(notification.createdAt).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggle}
            aria-label="Alternar tema"
            className="hidden rounded-xl p-2 text-[#15233b] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800 md:inline-flex"
          >
            {theme === "dark" ? <Sun className="h-7 w-7" aria-hidden="true" /> : <Moon className="h-7 w-7" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
