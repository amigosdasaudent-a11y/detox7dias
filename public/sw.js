// Service worker mínimo do Detox Body Max.
// Objetivo: permitir "Instalar app" / abrir em tela cheia (PWA).
// NÃO guarda cache: toda requisição vai direto para a internet (sem conteúdo velho).
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Passa direto: o navegador faz a requisição normal à rede.
});
