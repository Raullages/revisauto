import Link from "next/link";
import { ChevronDown, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

export const fuelModuleTabs = [
  { label: "Abastecimentos", href: "/fuel", premium: false },
  { label: "Postos próximos", href: "/fuel/nearby", premium: true },
  { label: "Calculadora", href: "/fuel/calculator", premium: true },
  { label: "Relatórios", href: "/fuel/reports", premium: true },
] as const;

export function FuelModuleTabs({ activeHref }: { activeHref: string }) {
  return (
    <nav className="flex min-w-0 gap-1 overflow-x-auto border-b border-[#ccd8e8] px-1 dark:border-slate-700" aria-label="Navegação de abastecimentos">
      {fuelModuleTabs.map((tab) => {
        const active = tab.href === activeHref;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:px-4 sm:text-base ${active ? "border-blue-600 font-bold text-blue-600 dark:border-blue-400 dark:text-blue-400" : "border-transparent font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}
          >
            {tab.label}
            {tab.premium && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"><Crown className="h-3.5 w-3.5" aria-hidden="true" />Premium</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function FuelPremiumMenu({ activeHref }: { activeHref: string }) {
  return (
    <details className="group relative shrink-0 xl:hidden">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-xl border border-[#c7d3e2] bg-white px-3 font-semibold text-[#101d35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
        <Crown className="h-5 w-5 text-amber-500" aria-hidden="true" />
        <span>Premium</span>
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-52 overflow-hidden rounded-xl border border-[#d5dfec] bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        {fuelModuleTabs.filter((tab) => tab.premium).map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.href === activeHref ? "page" : undefined}
            className={`block rounded-lg px-3 py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${tab.href === activeHref ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300" : "text-slate-700 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </details>
  );
}

export function FuelLayoutTabs({ pathname }: { pathname: string }) {
  return (
    <nav className="-mb-px flex gap-0 overflow-x-auto" aria-label="Navegação de abastecimentos">
      {fuelModuleTabs.map((tab) => {
        const active = tab.href === "/fuel"
          ? pathname === "/fuel" || pathname.startsWith("/fuel/") && !pathname.startsWith("/fuel/calculator") && !pathname.startsWith("/fuel/reports") && !pathname.startsWith("/fuel/nearby")
          : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              active
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200",
            )}
          >
            <span className="inline-flex items-center gap-2">
              {tab.label}
              {tab.premium && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"><Crown className="h-3 w-3" aria-hidden="true" />Premium</span>}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
