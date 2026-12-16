import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MobileAction {
  href: string;
  label: string;
  icon: LucideIcon;
  variant: "primary" | "secondary";
}

export function MobileActionBar({
  actions,
  framed = true,
  size = "standard",
}: {
  actions: MobileAction[];
  framed?: boolean;
  size?: "standard" | "large";
}) {
  return (
    <div className="fixed inset-x-0 z-30 px-4 md:hidden" style={{ bottom: "calc(4.5rem + var(--safe-area-bottom))" }}>
      <div className={cn(
        "mx-auto flex w-full gap-2",
        framed
          ? "max-w-lg rounded-[18px] border border-[#d7e1ef] bg-white/95 p-2 shadow-[0_8px_28px_rgba(16,39,73,0.14)] backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95"
          : "max-w-lg",
      )}>
        {actions.map((action) => {
          const Icon = action.icon;
          const isPrimary = action.variant === "primary";

          return (
            <Link
              key={action.href}
              href={action.href}
              className={cn(
                cn(
                  "flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                  size === "large" && "min-h-16 rounded-[15px] px-5 text-lg",
                ),
                isPrimary
                  ? "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                  : "border border-[#d4dfed] bg-white text-[#14213a] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              <span className="truncate">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
