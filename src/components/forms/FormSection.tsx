"use client";

import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type FormSectionProps = {
  id: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  description?: string;
  optional?: boolean;
  collapsible?: boolean;
  expanded?: boolean;
  onToggle?: () => void;
  headerAside?: ReactNode;
  divided?: boolean;
};

function SectionHeading({
  id,
  title,
  icon: Icon,
  description,
  optional,
  headerAside,
  expanded,
  onToggle,
  collapsible,
}: Omit<FormSectionProps, "children" | "divided">) {
  const content = (
    <>
      <Icon className="h-7 w-7 shrink-0 text-blue-600 dark:text-blue-400 md:h-8 md:w-8" strokeWidth={1.9} aria-hidden="true" />
      <span className="min-w-0 flex-1 text-left">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xl font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white md:text-[1.7rem]">
            {title}
          </span>
          {optional && <span className="text-sm font-medium text-slate-500 dark:text-slate-400 md:text-base">Opcional</span>}
        </span>
        {description && <span className="mt-1 block max-w-[30rem] text-sm leading-snug text-slate-600 dark:text-slate-300 md:text-base">{description}</span>}
      </span>
      {collapsible && (
        <ChevronDown
          className={cn("h-6 w-6 shrink-0 text-[#101d35] transition-transform dark:text-white md:hidden", expanded && "rotate-180")}
          aria-hidden="true"
        />
      )}
    </>
  );

  return (
    <>
      {collapsible ? (
        <>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={`${id}-content`}
            className="flex min-h-[60px] w-full items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-4 md:hidden"
          >
            {content}
          </button>
          <div className="hidden items-center gap-3 md:flex">
            <Icon className="h-8 w-8 shrink-0 text-blue-600 dark:text-blue-400" strokeWidth={1.9} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-[1.7rem] font-bold leading-tight tracking-[-0.02em] text-[#101d35] dark:text-white">{title}</span>
                {optional && <span className="text-base font-medium text-slate-500 dark:text-slate-400">Opcional</span>}
              </span>
              {description && <span className="mt-1 block max-w-[30rem] text-base leading-snug text-slate-600 dark:text-slate-300">{description}</span>}
            </span>
            {headerAside}
          </div>
        </>
      ) : (
        <div className="flex items-center gap-3">
          {content}
          {headerAside}
        </div>
      )}
    </>
  );
}

export function FormSection({
  id,
  title,
  icon,
  children,
  description,
  optional = false,
  collapsible = false,
  expanded = true,
  onToggle,
  headerAside,
  divided = true,
}: FormSectionProps) {
  return (
    <section className={cn("py-5 md:py-7", divided && "border-t border-[#dbe3ed] dark:border-slate-700")}>
      <SectionHeading
        id={id}
        title={title}
        icon={icon}
        description={description}
        optional={optional}
        collapsible={collapsible}
        expanded={expanded}
        onToggle={onToggle}
        headerAside={headerAside}
      />
      <div
        id={`${id}-content`}
        className={cn("mt-5 md:mt-6", collapsible && !expanded && "hidden", "md:block")}
      >
        {children}
      </div>
    </section>
  );
}
