"use client";

import { useEffect, useState } from "react";
import {
  CarFront,
  ChevronRight,
  CircleGauge,
  Cog,
  LayoutDashboard,
  LogOut,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthViewModel } from "@/features/auth/viewmodel/useAuth";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Veículos", href: "/vehicles", icon: CarFront },
  { label: "Manutenções", href: "/maintenances", icon: Cog },
  { label: "Perfil", href: "/profile", icon: UserRound },
];

const fuelSubItems = [
  { label: "Abastecimentos", href: "/fuel" },
  { label: "Postos próximos", href: "/fuel/nearby" },
  { label: "Calculadora", href: "/fuel/calculator" },
  { label: "Relatórios", href: "/fuel/reports" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuthViewModel();
  const isFuelActive = pathname.startsWith("/fuel");
  const [fuelOpen, setFuelOpen] = useState(isFuelActive);

  useEffect(() => {
    setFuelOpen(isFuelActive);
  }, [isFuelActive, pathname]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
  };

  return (
    <aside className="hidden h-dvh w-[248px] shrink-0 flex-col border-r border-[#e1e7f0] bg-white dark:border-slate-800 dark:bg-slate-950 md:flex">
      <Link href="/dashboard" className="flex h-[96px] shrink-0 items-center px-6" aria-label="PessoAuto — início">
        <Image src="/logo-light-navbar.png" alt="PessoAuto" width={400} height={100} className="h-auto w-[200px] object-contain dark:hidden" />
        <Image src="/logo-dark-navbar.png" alt="PessoAuto" width={400} height={100} className="hidden h-auto w-[200px] object-contain dark:block" />
      </Link>

      <nav aria-label="Navegação principal" className="flex-1 space-y-1.5 px-4 py-4">
        {navigation.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-[52px] items-center gap-4 rounded-[13px] px-4 text-[16px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isActive
                  ? "bg-[#e2edff] text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                  : "text-[#111c32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
              )}
            >
              <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={2.1} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div>
          <button
            type="button"
            onClick={() => setFuelOpen((open) => !open)}
            aria-expanded={fuelOpen}
            aria-controls="fuel-sidebar-navigation"
            className={cn(
              "flex h-[52px] w-full items-center gap-4 rounded-[13px] px-4 text-left text-[16px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
              isFuelActive
                ? "bg-[#e2edff] text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                : "text-[#111c32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
            )}
          >
            <CircleGauge className="h-[22px] w-[22px] shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span className="flex-1">Combustível</span>
            <ChevronRight className={cn("h-5 w-5 shrink-0 transition-transform", fuelOpen && "rotate-90")} aria-hidden="true" />
          </button>
          <div id="fuel-sidebar-navigation" hidden={!fuelOpen} className="ml-8 mt-1 space-y-0.5 border-l border-[#d8e2ef] pl-4 dark:border-slate-700">
            {fuelSubItems.map((item) => {
              const isActive = item.href === "/fuel"
                ? pathname === "/fuel" || (pathname.startsWith("/fuel/") && !pathname.startsWith("/fuel/nearby") && !pathname.startsWith("/fuel/calculator") && !pathname.startsWith("/fuel/reports"))
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {navigation.slice(3).map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-[52px] items-center gap-4 rounded-[13px] px-4 text-[16px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isActive
                  ? "bg-[#e2edff] text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                  : "text-[#111c32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
              )}
            >
              <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={2.1} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-[#e1e7f0] px-4 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex h-12 w-full items-center gap-4 rounded-[13px] px-4 text-[16px] font-semibold text-[#111c32] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <LogOut className="h-[22px] w-[22px]" strokeWidth={2.1} aria-hidden="true" />
          Sair
        </button>
      </div>
    </aside>
  );
}
