"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Botão "Instalar app": usa o convite nativo do navegador (PWA) quando disponível
 * (`beforeinstallprompt`). Se o navegador não oferecer, a página mostra o passo a passo.
 */
export default function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onPrompt(e: Event) {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
    }
    function onInstalled() {
      setPromptEvent(null);
      setMsg("App instalado! 🎉 Procure o ícone na tela inicial.");
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) {
      setMsg(
        "Seu navegador não abriu a instalação automática. Siga o passo a passo abaixo (em 2 toques, sem baixar nada)."
      );
      return;
    }
    setBusy(true);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setPromptEvent(null);
      setMsg(
        choice.outcome === "accepted"
          ? "Instalando... o ícone do app vai aparecer na sua tela inicial."
          : "Instalação cancelada. Você pode instalar depois pelo menu do navegador."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={install}
        disabled={busy}
        className="rounded-full bg-[#FF4D8D] px-6 py-2.5 font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Abrindo..." : "⬇️ Instalar o app agora"}
      </button>
      {msg && <p className="mt-2 text-sm text-neutral-600">{msg}</p>}
    </div>
  );
}
