"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function AndroidInstallButton() {
  const installPrompt = useRef<InstallPromptEvent | null>(null);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const android = /android/i.test(navigator.userAgent);
    const installed = window.matchMedia("(display-mode: standalone)").matches;
    setIsAndroid(android);
    setIsInstalled(installed);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      installPrompt.current = event as InstallPromptEvent;
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstructions(false);
      installPrompt.current = null;
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    const promptEvent = installPrompt.current;
    if (!promptEvent) {
      setShowInstructions((visible) => !visible);
      return;
    }

    installPrompt.current = null;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
    } else {
      setShowInstructions(true);
    }
  };

  if (!isAndroid || isInstalled) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstall}
        aria-expanded={showInstructions}
        aria-controls="android-install-instructions"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Instalar
      </button>

      {showInstructions && (
        <div
          id="android-install-instructions"
          role="status"
          className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-[#d7e1ef] bg-white p-4 text-sm text-[#15233b] shadow-[0_12px_32px_rgba(16,39,73,0.18)] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">Instale o PessoAuto</p>
              <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                Abra o menu do navegador e escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              aria-label="Fechar instruções de instalação"
              className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
