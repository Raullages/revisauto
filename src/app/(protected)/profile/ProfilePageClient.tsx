"use client";

import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import {
  Activity,
  Bell,
  CarFront,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Fuel,
  Info,
  Layers,
  MapPin,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardBody } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { FREE_PLAN_LIMITS, isPremiumTier, type SubscriptionTier } from "@/features/billing/model/plans";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { useFuelStationReminder } from "@/hooks/useFuelStationReminder";
import { loadReminderDebugState, type ReminderDebugState } from "@/lib/mobile/reminder-debug";
import { showReminderNotification } from "@/lib/mobile/reminder";
import { PermissionBadge, PremiumUpgradeCard, ProfileSwitch, type PermissionState } from "@/features/profile/view/ProfilePanels";
import { ProfileAccountSettings } from "@/features/profile/view/ProfileAccountSettings";
import toast from "react-hot-toast";

const OWNER_USER_ID = process.env.NEXT_PUBLIC_OWNER_USER_ID;

type ProfileUser = {
  id?: string;
  email?: string;
  fullName?: string;
  subscriptionTier?: SubscriptionTier;
};

type ContextMessage = {
  tone: "warning" | "danger" | "neutral";
  text: string;
};

function getSystemPermissionInstructions(permission: "location" | "notifications") {
  const platform = Capacitor.getPlatform();
  if (platform === "ios") {
    return permission === "location"
      ? "No iPhone: Ajustes > PessoAuto > Localização."
      : "No iPhone: Ajustes > Notificações > PessoAuto.";
  }
  if (platform === "android") {
    return permission === "location"
      ? "No Android: Configurações > Apps > PessoAuto > Permissões > Localização."
      : "No Android: Configurações > Apps > PessoAuto > Notificações.";
  }
  return permission === "location"
    ? "Gerencie a permissão de localização nas configurações do navegador ou sistema."
    : "Gerencie a permissão de notificações nas configurações do navegador ou sistema.";
}

function permissionMessages({
  isSupported,
  location,
  notifications,
  enabled,
}: {
  isSupported: boolean;
  location: PermissionState;
  notifications: PermissionState;
  enabled: boolean;
}): ContextMessage[] {
  if (!isSupported) {
    return [{ tone: "neutral", text: "Este recurso não está disponível neste dispositivo." }];
  }

  const messages: ContextMessage[] = [];
  if (location === "denied") {
    messages.push({ tone: "danger", text: "O acesso à localização está bloqueado. Altere a permissão nos ajustes do dispositivo." });
  } else if (location === "prompt") {
    messages.push({ tone: "warning", text: "Permita o acesso à localização para receber lembretes." });
  } else if (location === "unsupported") {
    messages.push({ tone: "neutral", text: "Este recurso não está disponível neste dispositivo." });
  }

  if (notifications === "denied") {
    messages.push({ tone: "danger", text: "As notificações estão bloqueadas. Verifique as permissões do dispositivo." });
  } else if (notifications === "default") {
    messages.push({ tone: "warning", text: "Permita as notificações para receber seus lembretes." });
  } else if (notifications === "unsupported") {
    messages.push({ tone: "neutral", text: "Este recurso não está disponível neste dispositivo." });
  }

  if (messages.length === 0 && !enabled) {
    messages.push({ tone: "neutral", text: "Ative o lembrete para receber avisos quando estiver próximo a um posto." });
  }
  return messages;
}

function diagnosticStatusLabel(status: ReminderDebugState["status"]) {
  const labels: Record<ReminderDebugState["status"], string> = {
    watching: "Monitoramento ativo",
    skipped: "Verificação não realizada",
    notified: "Notificação enviada",
    error: "Erro na verificação",
  };
  return labels[status] ?? "Status desconhecido";
}

function diagnosticReasonLabel(reason: string) {
  const labels: Record<string, string> = {
    reminder_loading: "O lembrete ainda estava carregando.",
    reminder_unsupported: "O dispositivo não oferece suporte ao lembrete.",
    feature_disabled: "O lembrete estava desativado.",
    location_permission_not_granted: "Permissão de localização não concedida.",
    push_permission_not_granted: "Permissão de notificações não concedida.",
    accuracy_too_low_before_check: "A precisão da localização estava abaixo do necessário.",
    moving: "O veículo estava em movimento.",
    stop_candidate_started: "Uma parada foi detectada e está sendo acompanhada.",
    stop_candidate_reset: "A condição de parada foi reiniciada.",
    waiting_min_stopped_time: "Aguardando o tempo mínimo de parada.",
    notification_not_sent: "A notificação não foi enviada.",
    request_failed: "Não foi possível concluir a solicitação.",
    station_nearby: "Um posto próximo foi encontrado.",
    request_exception: "Ocorreu um erro ao consultar os postos próximos.",
    watch_position_error: "Não foi possível acompanhar a localização.",
  };
  return labels[reason] ?? "Não há uma descrição para este código de diagnóstico.";
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

function IdentityContent({ user }: { user: ProfileUser | null }) {
  const name = user?.fullName?.trim() || "Nome não informado";
  const email = user?.email?.trim() || "E-mail não informado";
  const initialSource = user?.fullName?.trim() || user?.email?.trim() || "P";
  const initial = Array.from(initialSource)[0]?.toLocaleUpperCase("pt-BR") || "P";
  return (
    <div className="flex min-w-0 items-center gap-4">
      <div aria-hidden="true" className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full bg-[#e1edff] text-[2rem] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
        {initial}
      </div>
      <div className="min-w-0">
        <h2 className="break-words text-lg font-bold leading-snug text-[#101d35] dark:text-white sm:text-xl">{name}</h2>
        <p className="mt-1 break-all text-sm leading-snug text-slate-600 dark:text-slate-300 sm:text-base">{email}</p>
      </div>
    </div>
  );
}

function IdentitySkeleton() {
  return (
    <div className="flex items-center gap-4" aria-label="Carregando perfil">
      <Skeleton className="h-[68px] w-[68px] shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-4/5" /></div>
    </div>
  );
}

function PlanBadge({ premium }: { premium: boolean }) {
  return <span className={`inline-flex min-h-8 shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold ${premium ? "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200" : "bg-[#edf3fb] text-slate-800 dark:bg-slate-800 dark:text-slate-200"}`}>{premium ? "Premium" : "Gratuito"}</span>;
}

function PlanBenefits({ premium }: { premium: boolean }) {
  const items = premium
    ? [
        { icon: CarFront, text: "Veículos ilimitados" },
        { icon: Wrench, text: "Manutenções ilimitadas" },
        { icon: Fuel, text: "Abastecimentos ilimitados" },
        { icon: CheckCircle2, text: "Postos próximos, calculadora e relatórios" },
      ]
    : [
        { icon: CarFront, text: `Até ${FREE_PLAN_LIMITS.vehicles} veículo${FREE_PLAN_LIMITS.vehicles === 1 ? "" : "s"}` },
        { icon: Wrench, text: `Até ${FREE_PLAN_LIMITS.maintenances} manutenções` },
        { icon: Fuel, text: `Até ${FREE_PLAN_LIMITS.fuelLogs} abastecimentos` },
      ];
  return (
    <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200 sm:text-base">
      {items.map(({ icon: Icon, text }) => <li key={text} className="flex min-w-0 items-start gap-3"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" /><span className="min-w-0 break-words">{text}</span></li>)}
      {!premium && <li className="pl-8 text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">Postos próximos, calculadora e relatórios fazem parte do Premium.</li>}
    </ul>
  );
}

function ManageSubscriptionButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const [loading, setLoading] = useState(false);

  const openPortal = () => {
    if (loading) return;
    setLoading(true);

    void (async () => {
      try {
        const response = await fetch("/api/billing/portal", { method: "POST" });
        const payload = (await response.json()) as { url?: string; error?: string };

        if (!response.ok || !payload.url) {
          throw new Error(payload.error || "Não foi possível abrir o gerenciamento da assinatura.");
        }

        window.location.assign(payload.url);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível abrir o gerenciamento da assinatura.");
        setLoading(false);
      }
    })();
  };

  return (
    <Button type="button" variant="outline" onClick={openPortal} loading={loading} fullWidth={fullWidth} className="min-h-11">
      Gerenciar assinatura
    </Button>
  );
}

function PlanCard({ premium }: { premium: boolean }) {
  return (
    <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
      <CardBody className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-[#101d35] dark:text-white">Meu plano</h2>
          <PlanBadge premium={premium} />
        </div>
        <div className="mt-5"><PlanBenefits premium={premium} /></div>
        {premium ? <div className="mt-5"><ManageSubscriptionButton /></div> : <PremiumUpgradeCard />}
      </CardBody>
    </Card>
  );
}

function MobileProfilePlan({ premium }: { premium: boolean }) {
  return (
    <details className="group border-t border-[#dbe3ed] dark:border-slate-700 lg:hidden">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 [&::-webkit-details-marker]:hidden">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf2ff] text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"><Layers className="h-5 w-5" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1 text-base font-bold text-[#101d35] dark:text-white">Meu plano <span className="font-medium text-slate-500 dark:text-slate-400">· {premium ? "Premium" : "Gratuito"}</span></span>
        <ChevronDown className="h-5 w-5 shrink-0 text-[#101d35] transition-transform group-open:rotate-180 dark:text-white" aria-hidden="true" />
      </summary>
      <div className="pb-4 pt-1">
        <PlanBenefits premium={premium} />
        {premium ? <div className="mt-4"><ManageSubscriptionButton fullWidth /></div> : <PremiumUpgradeCard />}
      </div>
    </details>
  );
}

function SettingSwitchRow({
  icon: Icon,
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 py-4 sm:gap-4 sm:py-5">
      <Icon className="h-7 w-7 shrink-0 text-blue-600 dark:text-blue-400 sm:h-8 sm:w-8" strokeWidth={1.9} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-base font-bold leading-snug text-[#101d35] dark:text-white sm:text-lg">{title}</h3>
        <p className="mt-1 text-sm leading-snug text-slate-600 dark:text-slate-300 sm:text-base">{description}</p>
      </div>
      <ProfileSwitch checked={checked} label={title} disabled={disabled} onChange={onChange} />
    </div>
  );
}

function PermissionLine({
  icon: Icon,
  title,
  status,
  loading = false,
}: {
  icon: LucideIcon;
  title: string;
  status: PermissionState;
  loading?: boolean;
}) {
  return (
    <div className="flex min-h-14 min-w-0 items-center gap-3 rounded-xl border border-[#dbe3ed] px-3 py-2.5 dark:border-slate-700 sm:px-4">
      <Icon className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words text-sm font-medium text-[#14213a] dark:text-slate-100 sm:text-base">{title}</span>
      {loading ? <Skeleton className="h-7 w-20 rounded-full" /> : <PermissionBadge status={status} />}
    </div>
  );
}

function DiagnosticsDisclosure({
  debug,
  onTest,
  onRefresh,
  sending,
  refreshing,
  canTest,
}: {
  debug: ReminderDebugState | null;
  onTest: () => void;
  onRefresh: () => void;
  sending: boolean;
  refreshing: boolean;
  canTest: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="border-t border-[#dbe3ed] dark:border-slate-700">
      <button type="button" aria-expanded={open} aria-controls="profile-diagnostics-content" onClick={() => setOpen((value) => !value)} className="flex min-h-[60px] w-full items-center gap-3 rounded-lg py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900">
        <Activity className="h-6 w-6 shrink-0 text-slate-700 dark:text-slate-300" aria-hidden="true" />
        <span className="min-w-0 flex-1 text-lg font-bold text-[#101d35] dark:text-white">Diagnóstico e testes</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-700 transition-transform dark:text-slate-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div id="profile-diagnostics-content" hidden={!open} className="space-y-4 pb-4" aria-live="polite">
          {debug ? (
            <div className="rounded-xl border border-[#dbe3ed] bg-slate-50/80 p-4 text-sm dark:border-slate-700 dark:bg-slate-950/40">
              <p className="font-semibold text-[#101d35] dark:text-white">Último diagnóstico: <span className="font-normal text-slate-600 dark:text-slate-300">{formatDateTime(debug.checkedAt)}</span></p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Resultado</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{diagnosticStatusLabel(debug.status)} <code className="break-all rounded bg-white px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{debug.status}</code></dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Motivo</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{diagnosticReasonLabel(debug.reason)} <code className="break-all rounded bg-white px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{debug.reason}</code></dd></div>
                {typeof debug.stoppedForSeconds === "number" && <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Tempo parado</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{debug.stoppedForSeconds}s</dd></div>}
                {typeof debug.accuracy === "number" && <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Precisão</dt><dd className="mt-0.5 text-slate-800 dark:text-slate-200">{Math.round(debug.accuracy)}m</dd></div>}
                {typeof debug.latitude === "number" && typeof debug.longitude === "number" && <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Coordenada</dt><dd className="mt-0.5 break-all text-slate-800 dark:text-slate-200">{debug.latitude.toFixed(6)}, {debug.longitude.toFixed(6)}</dd></div>}
                {debug.details && <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Detalhe técnico</dt><dd className="mt-0.5 break-words text-slate-800 dark:text-slate-200">{debug.details}</dd></div>}
              </dl>
            </div>
          ) : <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-950/40 dark:text-slate-300">Nenhum diagnóstico registrado ainda.</p>}
          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <Button variant="outline" onClick={onTest} disabled={!canTest} loading={sending} className="min-h-11 w-full sm:w-auto">Testar notificação</Button>
            <Button variant="outline" onClick={onRefresh} loading={refreshing} className="min-h-11 w-full sm:w-auto">Atualizar diagnóstico</Button>
          </div>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingTestNotification, setSendingTestNotification] = useState(false);
  const [maintenanceToggleBusy, setMaintenanceToggleBusy] = useState(false);
  const [refreshingDiagnostic, setRefreshingDiagnostic] = useState(false);
  const [permissionAction, setPermissionAction] = useState<"location" | "notifications" | null>(null);
  const [reminderDebug, setReminderDebug] = useState<ReminderDebugState | null>(null);
  const reminderToggleRef = useRef(false);
  const maintenanceToggleRef = useRef(false);
  const push = usePushNotifications();
  const reminder = useFuelStationReminder();

  useEffect(() => {
    let active = true;
    const loadUser = async () => {
      const supabase = createClient();
      try {
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!authUser) return;
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, subscription_tier")
          .eq("id", authUser.id)
          .single();
        if (!active) return;
        setUser({
          id: authUser.id,
          email: authUser.email,
          fullName: profile?.full_name || authUser.user_metadata?.full_name || "",
          subscriptionTier: (profile?.subscription_tier as SubscriptionTier | undefined) ?? "free",
        });
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadUser();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setReminderDebug(loadReminderDebugState());
  }, []);

  const handleMaintenanceAlertsToggle = async () => {
    if (maintenanceToggleRef.current || maintenanceToggleBusy || push.loading || !push.isSupported) return;
    maintenanceToggleRef.current = true;
    setMaintenanceToggleBusy(true);
    try {
      if (push.subscribed) {
        await push.unsubscribe();
        return;
      }
      await push.subscribe();
      if (typeof Notification !== "undefined" && Notification.permission === "denied") {
        toast.error("As notificações estão bloqueadas. Verifique as permissões do dispositivo.");
      }
    } catch {
      toast.error("Erro ao atualizar os alertas de manutenção.");
    } finally {
      maintenanceToggleRef.current = false;
      setMaintenanceToggleBusy(false);
    }
  };

  const handleReminderToggle = async () => {
    if (reminderToggleRef.current || reminder.loading || reminder.saving || !reminder.isSupported) return;
    reminderToggleRef.current = true;
    try {
      const wasEnabled = reminder.preferences.fuel_station_reminders_enabled;
      const isEnabled = await reminder.setEnabled(!wasEnabled);
      if (wasEnabled) toast.success("Lembrete inteligente desativado.");
      else if (isEnabled) toast.success("Lembrete inteligente ativado.");
    } catch {
      toast.error("Erro ao atualizar o lembrete inteligente.");
    } finally {
      reminderToggleRef.current = false;
    }
  };

  const handleLocationPermission = async () => {
    if (reminder.loading || reminder.saving) return;
    setPermissionAction("location");
    try {
      if (reminder.preferences.location_permission_status !== "prompt") {
        toast(getSystemPermissionInstructions("location"), { icon: "" });
        return;
      }
      const status = await reminder.requestLocationPermission();
      if (status === "granted") toast.success("Permissão de localização concedida.");
      else toast("A permissão de localização continua pendente.", { icon: "" });
    } catch {
      toast.error("Erro ao solicitar a permissão de localização.");
    } finally {
      setPermissionAction(null);
    }
  };

  const handleNotificationPermission = async () => {
    if (reminder.loading || reminder.saving) return;
    setPermissionAction("notifications");
    try {
      if (notificationPermission !== "default") {
        toast(getSystemPermissionInstructions("notifications"), { icon: "" });
        return;
      }
      const status = await reminder.requestNotificationPermission();
      if (status === "granted") toast.success("Permissão de notificação concedida.");
      else toast("A permissão de notificações não foi concedida.", { icon: "" });
    } catch {
      toast.error("Erro ao solicitar a permissão de notificação.");
    } finally {
      setPermissionAction(null);
    }
  };

  const handleTestNotification = async () => {
    if (sendingTestNotification || notificationPermission !== "granted") return;
    setSendingTestNotification(true);
    try {
      await showReminderNotification({
        title: "Teste de notificação",
        body: "Se você recebeu isso, o disparo local do app está funcionando.",
        url: "/profile",
        tag: "fuel-reminder-test",
      });
      toast.success("Notificação de teste enviada.");
    } catch {
      toast.error("Erro ao enviar notificação de teste.");
    } finally {
      setSendingTestNotification(false);
    }
  };

  const refreshReminderDebug = () => {
    if (refreshingDiagnostic) return;
    setRefreshingDiagnostic(true);
    try {
      setReminderDebug(loadReminderDebugState());
    } finally {
      setRefreshingDiagnostic(false);
    }
  };

  const reminderEnabled = reminder.preferences.fuel_station_reminders_enabled;
  const locationPermission = reminder.preferences.location_permission_status;
  const notificationPermission: PermissionState = push.isSupported
    ? push.permission
    : reminder.preferences.push_permission_status;
  const isOwner = user?.id === OWNER_USER_ID;
  const isPremium = isPremiumTier(user?.subscriptionTier);
  const reminderMessages = reminder.loading ? [] : permissionMessages({
    isSupported: reminder.isSupported,
    location: locationPermission,
    notifications: notificationPermission,
    enabled: reminderEnabled,
  });

  return (
    <div className="w-full pb-[calc(1rem+var(--safe-area-bottom))] md:pt-4">
      <header className="mb-4 md:hidden">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.025em] text-[#101d35] dark:text-white">Perfil</h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">Suas informações pessoais</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] lg:gap-5">
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
            <CardBody className="p-4 sm:p-5">
              {loading ? <IdentitySkeleton /> : <IdentityContent user={user} />}
              <div className="mt-4 hidden lg:block"><div className="h-px bg-[#dbe3ed] dark:bg-slate-700" /></div>
              <div className="mt-4 lg:hidden">
                {loading ? <div className="border-t border-[#dbe3ed] pt-4 dark:border-slate-700"><Skeleton className="h-10 w-full" /></div> : <MobileProfilePlan premium={isPremium} />}
              </div>
            </CardBody>
          </Card>

          {!loading && user?.id && (
            <ProfileAccountSettings
              userId={user.id}
              fullName={user.fullName ?? ""}
              email={user.email ?? ""}
              onNameSaved={(fullName) => setUser((current) => current ? { ...current, fullName } : current)}
            />
          )}

          <div className="hidden lg:block">
            {loading ? <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900"><CardBody className="space-y-4 p-5"><Skeleton className="h-7 w-40" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></CardBody></Card> : <PlanCard premium={isPremium} />}
          </div>
        </div>

        <Card className="min-w-0 rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
          <CardBody className="px-4 py-1 sm:px-5 md:px-6">
            <SettingSwitchRow
              icon={Wrench}
              title="Alertas de manutenção"
              description="Receba avisos de manutenções pendentes."
              checked={push.subscribed}
              disabled={!push.isSupported || push.loading || push.permission === "denied" || maintenanceToggleBusy || permissionAction !== null}
              onChange={() => { void handleMaintenanceAlertsToggle(); }}
            />
            {!push.isSupported && !push.loading && <p className="-mt-2 pb-3 pl-10 text-xs text-slate-500 dark:text-slate-400">Notificações push não estão disponíveis neste navegador.</p>}

            <div className="border-t border-[#dbe3ed] dark:border-slate-700" />

            <SettingSwitchRow
              icon={Fuel}
              title="Lembrete de abastecimento"
              description="Usa a localização e as notificações do dispositivo."
              checked={reminderEnabled}
              disabled={reminder.loading || reminder.saving || !reminder.isSupported || permissionAction !== null}
              onChange={() => { void handleReminderToggle(); }}
            />

            <div className="space-y-2.5">
              <PermissionLine icon={MapPin} title="Localização" status={locationPermission} loading={reminder.loading} />
              <PermissionLine icon={Bell} title="Permissão de notificações" status={notificationPermission} loading={reminder.loading} />
            </div>

            {reminderMessages.length > 0 && <div className="mt-4 space-y-2" aria-live="polite">{reminderMessages.map((message) => {
              const style = message.tone === "danger"
                ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
                : message.tone === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
                  : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-300";
              return <div key={message.text} role="status" className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm font-semibold leading-snug sm:px-4 ${style}`}><Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><span>{message.text}</span></div>;
            })}</div>}

            {reminder.error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{reminder.error}</p>}

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
              {!reminder.loading && reminder.isSupported && (locationPermission === "prompt" || locationPermission === "denied") && (
                <Button
                  onClick={() => { void handleLocationPermission(); }}
                  disabled={reminder.saving || permissionAction !== null}
                  loading={permissionAction === "location"}
                  className={`min-h-11 w-full sm:w-auto ${locationPermission === "prompt" ? "font-semibold" : ""}`}
                >
                  {locationPermission === "prompt" ? "Permitir localização" : "Ver ajustes de localização"}
                </Button>
              )}
              {!reminder.loading && notificationPermission !== "granted" && notificationPermission !== "unsupported" && (
                <Button
                  variant={locationPermission === "prompt" ? "outline" : "primary"}
                  onClick={() => { void handleNotificationPermission(); }}
                  disabled={reminder.saving || permissionAction !== null}
                  loading={permissionAction === "notifications"}
                  className="min-h-11 w-full sm:w-auto"
                >
                  {notificationPermission === "default" ? "Permitir notificações" : "Ver ajustes de notificações"}
                </Button>
              )}
            </div>

            <div className="mt-4 flex items-start gap-2 border-t border-[#dbe3ed] py-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              {reminder.loading
                ? <Skeleton className="mt-1 h-4 w-56 max-w-full" />
                : reminder.preferences.last_fuel_reminder_at
                ? <p>Último lembrete em <span className="font-medium text-[#14213a] dark:text-slate-100">{formatDateTime(reminder.preferences.last_fuel_reminder_at)}</span>.</p>
                : <p>Ainda não há lembretes registrados.</p>}
            </div>

            {isOwner && <DiagnosticsDisclosure
              debug={reminderDebug}
              onTest={() => { void handleTestNotification(); }}
              onRefresh={refreshReminderDebug}
              sending={sendingTestNotification}
              refreshing={refreshingDiagnostic}
              canTest={notificationPermission === "granted" && reminder.isSupported && !reminder.loading && permissionAction === null}
            />}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
