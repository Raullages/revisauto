"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { KeyRound, LockKeyhole, UserRound, X } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { resetPasswordSchema } from "@/features/auth/model/schemas";
import { useAuthViewModel } from "@/features/auth/viewmodel/useAuth";
import { createClient } from "@/lib/supabase/client";

type ProfileAccountSettingsProps = {
  userId: string;
  fullName: string;
  email: string;
  onNameSaved: (name: string) => void;
};

export function ProfileAccountSettings({ userId, fullName, email, onNameSaved }: ProfileAccountSettingsProps) {
  const [name, setName] = useState(fullName);
  const [savingName, setSavingName] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  const saveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();

    if (normalizedName.length < 3) {
      toast.error("Informe um nome com pelo menos 3 caracteres.");
      return;
    }

    if (normalizedName === fullName.trim()) return;

    setSavingName(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: normalizedName })
        .eq("id", userId);

      if (error) throw error;

      setName(normalizedName);
      onNameSaved(normalizedName);
      toast.success("Nome atualizado.");
    } catch {
      toast.error("Não foi possível salvar seu nome. Tente novamente.");
    } finally {
      setSavingName(false);
    }
  };

  return (
    <>
      <Card className="rounded-[18px] border-[#d5dfec] bg-white dark:border-slate-700 dark:bg-slate-900">
        <CardBody className="p-4 sm:p-5">
        <section aria-labelledby="profile-account-heading">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf2ff] text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-account-heading" className="text-lg font-bold text-[#101d35] dark:text-white">Dados da conta</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">Atualize seu nome e mantenha seus dados de acesso em dia.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2" aria-label="Opções da conta">
            <button
              type="button"
              aria-current="page"
              onClick={() => setPasswordDialogOpen(false)}
              className="min-h-11 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Dados da conta
            </button>
            <Button type="button" variant="outline" onClick={() => setPasswordDialogOpen(true)} className="min-h-11 w-full">
              <LockKeyhole className="mr-2 h-4 w-4" aria-hidden="true" />
              Alterar senha
            </Button>
          </div>

          <form onSubmit={saveName} className="mt-5 space-y-4">
            <Input
              label="Nome"
              name="fullName"
              autoComplete="name"
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={savingName}
              required
            />
            <div>
              <label htmlFor="profile-email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">E-mail</label>
              <input
                id="profile-email"
                value={email}
                readOnly
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-base text-gray-600 dark:border-gray-700 dark:bg-slate-950/50 dark:text-slate-300 md:text-sm"
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">O e-mail é usado para entrar na sua conta.</p>
            </div>
            <Button type="submit" loading={savingName} disabled={name.trim() === fullName.trim()} className="min-h-11 w-full sm:w-auto">
              Salvar nome
            </Button>
          </form>
        </section>
        </CardBody>
      </Card>
      <PasswordChangeDialog
        open={passwordDialogOpen}
        onOpenChange={setPasswordDialogOpen}
        userId={userId}
        email={email}
      />
    </>
  );
}

type PasswordChangeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  email: string;
};

function PasswordChangeDialog({ open, onOpenChange, userId, email }: PasswordChangeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<"verify" | "new-password" | "recovery">("verify");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { verifyCurrentPassword, resetPassword, signOut, updatePassword } = useAuthViewModel();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const closeDialog = () => {
    setStep("verify");
    setCurrentPassword("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    onOpenChange(false);
  };

  const handleVerifyPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await verifyCurrentPassword(email, currentPassword, userId);
      if (!result.success) {
        const message = result.error?.toLowerCase().includes("invalid login credentials")
          ? "A senha atual está incorreta. Tente novamente."
          : result.error || "Não foi possível confirmar sua senha.";
        setError(message);
        return;
      }
      setCurrentPassword("");
      setStep("new-password");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const validation = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Confira os dados da senha.");
      return;
    }

    setLoading(true);
    try {
      const result = await updatePassword(password);
      if (!result.success) {
        setError(result.error || "Não foi possível alterar a senha. Tente novamente.");
        return;
      }

      closeDialog();
      toast.success("Senha atualizada com segurança.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleSendRecoveryEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const resetResult = await resetPassword(email);
      if (!resetResult.success) {
        setError(resetResult.error || "Não foi possível enviar o e-mail. Tente novamente.");
        return;
      }

      setStep("recovery");
      toast.success("Enviamos um link de redefinição para seu e-mail.");
      const signOutResult = await signOut();
      if (!signOutResult.success) {
        setError("O link foi enviado, mas não foi possível encerrar a sessão automaticamente. Saia da conta antes de abrir o link.");
        return;
      }
      router.replace("/auth/login?password-reset=sent");
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="password-dialog-title"
      onClose={closeDialog}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#d5dfec] bg-white p-0 text-[#101d35] shadow-xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf2ff] text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="password-dialog-title" className="text-xl font-bold">
              {step === "verify" ? "Confirmar senha atual" : step === "new-password" ? "Criar nova senha" : "Recuperar senha"}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {step === "verify"
                ? "Confirme sua identidade antes de alterar a senha."
                : step === "new-password"
                  ? "Escolha uma senha nova para sua conta."
                  : "Vamos enviar um link seguro para o e-mail da sua conta."}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Fechar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {step === "verify" && (
          <form onSubmit={handleVerifyPassword} className="mt-5 space-y-4" noValidate>
            <Input
              label="Senha atual"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              disabled={loading}
              required
            />
            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
            <Button type="submit" loading={loading} disabled={!currentPassword} className="min-h-11 w-full">Confirmar</Button>
            <button
              type="button"
              onClick={() => { setError(""); setStep("recovery"); }}
              className="min-h-10 w-full rounded-lg text-sm font-semibold text-blue-700 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300"
            >
              Esqueceu a senha?
            </button>
          </form>
        )}

        {step === "new-password" && (
          <form onSubmit={handleSavePassword} className="mt-5 space-y-4" noValidate>
            <Input
              label="Nova senha"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              required
            />
            <p className="-mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Use letras maiúsculas e minúsculas, um número, um símbolo e não inclua espaços.
            </p>
            <Input
              label="Confirmar nova senha"
              name="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={loading}
              required
            />
            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="outline" onClick={() => { setError(""); setStep("verify"); }} disabled={loading} className="min-h-11 w-full">Voltar</Button>
              <Button type="submit" loading={loading} className="min-h-11 w-full">Salvar</Button>
            </div>
          </form>
        )}

        {step === "recovery" && (
          <form onSubmit={handleSendRecoveryEmail} className="mt-5 space-y-4" noValidate>
            <Input label="E-mail da conta" name="recoveryEmail" type="email" value={email} readOnly />
            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="outline" onClick={() => { setError(""); setStep("verify"); }} disabled={loading} className="min-h-11 w-full">Voltar</Button>
              <Button type="submit" loading={loading} className="min-h-11 w-full">Confirmar e-mail</Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
