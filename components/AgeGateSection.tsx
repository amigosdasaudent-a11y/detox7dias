"use client";

import { useState } from "react";

/**
 * Categoria com aviso +18: o conteúdo só aparece depois da confirmação.
 * Sem localStorage/cookie: a cada visita (ou recarregar a página) pergunta de novo.
 */
export default function AgeGateSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [asking, setAsking] = useState(false);

  return (
    <div className="mt-6">
      <h3 className="text-base font-bold text-[#B3124F]">{title}</h3>

      {unlocked ? (
        children
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-3 flex w-full items-center gap-4 rounded-2xl border-2 border-dashed border-[#FF4D8D]/40 bg-white p-5 text-left shadow-sm transition hover:border-[#FF4D8D] hover:shadow-md"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF0F5] text-2xl">
            🔞
          </span>
          <span className="min-w-0">
            <span className="block font-bold">Conteúdo +18</span>
            <span className="mt-0.5 block text-sm text-neutral-500">
              Clique para confirmar sua idade e abrir a categoria.
            </span>
          </span>
        </button>
      )}

      {asking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
            <p className="text-4xl">🔞</p>
            <h2 id="age-gate-title" className="mt-2 text-xl font-extrabold">
              Conteúdo para maiores de 18
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              A categoria <b>{title}</b> contém conteúdo adulto. Você tem 18 anos
              ou mais?
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setUnlocked(true);
                  setAsking(false);
                }}
                className="rounded-full bg-[#FF4D8D] py-2 font-semibold text-white"
              >
                Sim, tenho 18+
              </button>
              <button
                type="button"
                onClick={() => setAsking(false)}
                className="rounded-full border py-2 font-semibold"
              >
                Não
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
