"use client";

import { useEffect } from "react";

/**
 * Registra o service worker mínimo (`public/sw.js`) para o navegador permitir
 * instalar o app na tela inicial (PWA). Não guarda cache: sempre busca a versão nova.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
