"use client";

import { useState } from "react";
import { Calculator, CarFront, ChartNoAxesColumnIncreasing, Cog, Fuel, Grid2X2, Home, LogOut, MapPin, Moon, Sun, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDashboard } from "@/features/dashboard/viewmodel/useDashboard";
import { useAuthViewModel } from "@/features/auth/viewmodel/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { SubmenuNavigation } from "@/components/layout/SubmenuNavigation";

const primaryNavigation = [
  { label: "Início", href: "/dashboard", icon: Home },
  { label: "Veículos", href: "/vehicles", icon: CarFront },
  { label: "Serviços", href: "/maintenances", icon: Cog },
];

const extraNavigation = [
  { label: "Abastecimentos", href: "/fuel", icon: Fuel },
  { label: "Postos próximos", href: "/fuel/nearby", icon: MapPin },
  { label: "Calculadora", href: "/fuel/calculator", icon: Calculator },
  { label: "Relatórios", href: "/fuel/reports", icon: ChartNoAxesColumnIncreasing },
  { label: "Perfil", href: "/profile", icon: UserRound },
];

const fuelSubItems = extraNavigation.slice(0, 4).map(({ label, href }) => ({ label, href }));

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useDashboard();
  const { theme, toggle } = useTheme();
  const { signOut } = useAuthViewModel();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const alertCount = data?.alertCount ?? 0;
  const isMoreActive = pathname.startsWith("/fuel") || pathname.startsWith("/profile");

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
  };

  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e1e7f0] bg-white dark:border-slate-800 dark:bg-slate-950 md:hidden pb-safe">
      {isMoreOpen && (
        <div id="mobile-more-menu" className="absolute inset-x-4 bottom-[calc(100%+0.5rem)] mx-auto max-h-[min(68vh,32rem)] max-w-lg overflow-y-auto rounded-[18px] border border-[#d7e1ef] bg-white p-2 shadow-[0_12px_32px_rgba(16,39,73,0.18)] dark:border-slate-700 dark:bg-slate-900">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Mais opções
          </p>
          <p className="px-3 pb-1 pt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">Combustível</p>
          <SubmenuNavigation
            items={fuelSubItems}
            pathname={pathname}
            label="Navegação de combustível"
            compact
            onNavigate={() => setIsMoreOpen(false)}
          />
          {extraNavigation.slice(4).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMoreOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  isActive ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 border-t border-[#e1e7f0] pt-2 dark:border-slate-700">
            <button
              type="button"
              onClick={toggle}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
              {theme === "dark" ? "Tema claro" : "Tema escuro"}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              Sair
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex h-[4.25rem] max-w-lg items-center justify-around px-2">
        {primaryNavigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const isServices = item.href === "/maintenances";

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMoreOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-w-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isActive ? "text-blue-600 dark:text-blue-400" : "text-[#19243a] dark:text-slate-300",
              )}
            >
              <span className="relative">
                <Icon className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
                {isServices && alertCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white">
                    {alertCount > 9 ? "9+" : alertCount}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setIsMoreOpen((open) => !open)}
          aria-expanded={isMoreOpen}
          aria-controls="mobile-more-menu"
          aria-label="Mais opções"
          className={cn(
            "flex min-w-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            isMoreActive || isMoreOpen ? "text-blue-600 dark:text-blue-400" : "text-[#19243a] dark:text-slate-300",
          )}
        >
          <Grid2X2 className="h-7 w-7" strokeWidth={1.9} aria-hidden="true" />
          <span>Mais</span>
        </button>
      </div>
    </nav>
  );
}
