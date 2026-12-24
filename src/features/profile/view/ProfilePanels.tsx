import Link from "next/link";
import { Check, Crown } from "lucide-react";

export type PermissionState = "granted" | "prompt" | "default" | "denied" | "unsupported" | string;

export function ProfileSwitch({
  checked,
  label,
  disabled = false,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className="inline-flex min-h-11 min-w-14 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
    >
      <span className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${checked ? "bg-blue-600 dark:bg-blue-500" : "bg-slate-300 dark:bg-slate-600"}`}>
        <span className={`absolute h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-[26px]" : "translate-x-1"}`} />
      </span>
    </button>
  );
}

export function PermissionBadge({ status }: { status: PermissionState }) {
  const appearance = status === "granted"
    ? "Permitida|bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
    : status === "prompt" || status === "default"
      ? "Pendente|bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
      : status === "denied"
        ? "Bloqueada|bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
        : "Indisponível|bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  const [label, className] = appearance.split("|");
  return <span className={`inline-flex min-h-7 shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold ${className}`}>{label}</span>;
}

export function PremiumUpgradeCard() {
  return (
    <section className="relative isolate mt-5 overflow-hidden rounded-[17px] bg-[#112c50] px-4 py-5 text-white sm:px-5">
      <svg className="pointer-events-none absolute -right-5 bottom-2 z-0 h-36 w-52 text-blue-400/35" viewBox="0 0 240 150" fill="none" aria-hidden="true">
        <path d="m18 88 24-31c10-13 22-19 41-20l64 1c17 1 30 7 42 19l22 24 11 7c7 4 10 11 10 20v13H12v-14c0-7 2-13 6-19Z" stroke="currentColor" strokeWidth="3" />
        <path d="m57 60 20-13c7-5 13-7 22-7l30 1-8 27-76 1 12-9Zm79-19 12 1c15 1 25 6 35 17l11 12-68-2 10-28Z" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="57" cy="110" r="17" stroke="currentColor" strokeWidth="3" /><circle cx="185" cy="110" r="17" stroke="currentColor" strokeWidth="3" />
      </svg>
      <div className="relative z-10">
        <div className="flex items-center gap-2.5">
          <Crown className="h-7 w-7 shrink-0 text-amber-400" strokeWidth={2.4} aria-hidden="true" />
          <h3 className="text-lg font-bold leading-tight sm:text-xl">PessoAuto <span className="text-amber-400">Premium</span></h3>
        </div>
        <p className="mt-4 text-2xl font-bold tracking-tight sm:text-[1.8rem]">R$ 12,90<span className="text-base font-medium text-blue-100">/mês</span></p>
        <ul className="mt-4 space-y-2 text-sm text-blue-50 sm:text-[15px]">
          {["Postos próximos", "Calculadora", "Relatórios", "Cancele quando quiser"].map((benefit) => (
            <li key={benefit} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />{benefit}</li>
          ))}
        </ul>
        <Link href="/premium" className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-white px-4 font-bold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#112c50] sm:w-auto sm:min-w-48">
          Fazer upgrade
        </Link>
      </div>
    </section>
  );
}
