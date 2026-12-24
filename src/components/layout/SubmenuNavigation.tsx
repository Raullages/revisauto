import Link from "next/link";
import { cn } from "@/lib/utils";

type SubmenuItem = { label: string; href: string };

function isSubmenuItemActive(item: SubmenuItem, pathname: string) {
  if (item.href === "/fuel") {
    return pathname === "/fuel" || (
      pathname.startsWith("/fuel/") &&
      !["/fuel/nearby", "/fuel/calculator", "/fuel/reports"].some((route) => pathname.startsWith(route))
    );
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function SubmenuNavigation({
  items,
  pathname,
  label,
  compact = false,
  onNavigate,
}: {
  items: readonly SubmenuItem[];
  pathname: string;
  label: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label={label}>
      <ul
        className={cn(
          "relative before:absolute before:bottom-6 before:left-[5.5px] before:top-6 before:w-px before:bg-[#d2deed] dark:before:bg-slate-700",
          compact && "before:bottom-[22px] before:top-[22px]",
        )}
      >
        {items.map((item) => {
          const isActive = isSubmenuItemActive(item, pathname);

          return (
            <li key={item.href} className={cn("relative h-12", compact && "h-11")}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex h-full items-center pl-[23px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full border-[1.5px] border-[#71829b] bg-white transition-colors dark:border-slate-400 dark:bg-slate-950",
                    compact && "dark:bg-slate-900",
                    isActive && "border-blue-600 bg-blue-600 dark:border-blue-400 dark:bg-blue-400",
                  )}
                />
                <span
                  className={cn(
                    "flex min-h-10 flex-1 items-center rounded-[14px] px-3 text-sm font-medium transition-colors",
                    compact && "min-h-11 text-sm",
                    isActive
                      ? "bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/50 dark:text-blue-300"
                      : "text-slate-600 group-hover:bg-slate-50 group-hover:text-slate-900 dark:text-slate-400 dark:group-hover:bg-slate-800 dark:group-hover:text-slate-100",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
