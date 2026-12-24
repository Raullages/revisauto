"use client";

import { usePathname } from "next/navigation";
import { FuelLayoutTabs } from "@/features/fuel/view/FuelModuleNavigation";

export default function FuelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFuelForm = pathname === "/fuel/new" || /^\/fuel\/[^/]+\/edit$/.test(pathname);
  const isFuelDetail = /^\/fuel\/[^/]+$/.test(pathname) && !["/fuel/new", "/fuel/nearby", "/fuel/calculator", "/fuel/reports"].includes(pathname);
  const isNearbyPage = pathname === "/fuel/nearby";
  const showSharedTabs = pathname !== "/fuel" && !isFuelForm && !isFuelDetail && !isNearbyPage;
  return (
    <div>
      {showSharedTabs && <div className="mb-6 border-b border-gray-200 dark:border-gray-700"><FuelLayoutTabs pathname={pathname} /></div>}

      {children}
    </div>
  );
}
