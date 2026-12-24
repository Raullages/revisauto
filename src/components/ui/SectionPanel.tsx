import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function SectionPanel({
  title,
  href,
  actionLabel = "Ver todas",
  children,
  className,
}: {
  title: string;
  href: string;
  actionLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("min-w-0 rounded-[18px] border-[#d5dfec] bg-white px-0 py-0 dark:border-slate-700 dark:bg-slate-900", className)}>
      <CardHeader className="flex min-h-10 items-center justify-between gap-3 border-b-[#dbe3ed] px-5 pb-3 pt-4 dark:border-b-slate-700 md:px-6 md:pt-4">
        <h2 className="text-lg font-bold leading-tight text-[#101d35] dark:text-white md:text-[1.35rem]">
          {title}
        </h2>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:text-blue-400 dark:hover:text-blue-300 md:text-base"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4 md:hidden" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardBody className="px-5 py-1 md:px-6">{children}</CardBody>
    </Card>
  );
}
