"use client";

import { AuthGuard } from "@/components/guards/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { FuelStationReminderProvider } from "@/components/providers/FuelStationReminderProvider";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isVehicleDetail = pathname !== "/vehicles/new" && /^\/vehicles\/[^/]+$/.test(pathname);
  const isMaintenanceDetail = pathname !== "/maintenances/new" && /^\/maintenances\/[^/]+$/.test(pathname);
  const isFuelDetail = /^\/fuel\/[^/]+$/.test(pathname) && !["/fuel/new", "/fuel/nearby", "/fuel/calculator", "/fuel/reports"].includes(pathname);
  const isFuelModule = pathname === "/fuel" || pathname.startsWith("/fuel/");
  const isProtectedForm = pathname === "/vehicles/new" || /^\/vehicles\/[^/]+\/edit$/.test(pathname) || pathname === "/maintenances/new" || /^\/maintenances\/[^/]+\/edit$/.test(pathname) || pathname === "/fuel/new" || /^\/fuel\/[^/]+\/edit$/.test(pathname);
  const isWideSurface = pathname === "/dashboard" || pathname === "/vehicles" || pathname === "/maintenances" || isFuelModule || pathname === "/profile" || isProtectedForm || isVehicleDetail || isMaintenanceDetail || isFuelDetail;

  return (
    <AuthGuard>
      <div className="flex h-dvh overflow-hidden bg-[#f2f6fc] dark:bg-[#0b1422]">
        <FuelStationReminderProvider />
        <Sidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Navbar />
          <main className="ios-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
            <div className={isWideSurface
              ? "mx-auto w-full max-w-[1440px] px-4 pb-[calc(5.5rem+var(--safe-area-bottom))] pt-5 sm:px-6 md:px-7 md:pb-8 md:pt-0"
              : "mx-auto max-w-5xl p-4 pb-[calc(5.5rem+var(--safe-area-bottom))] md:p-6 md:pb-6"}>
              {children}
            </div>
          </main>
        </div>
        {!isProtectedForm && <BottomNav />}
      </div>
    </AuthGuard>
  );
}
