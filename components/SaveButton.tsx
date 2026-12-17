"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Botão ⭐ Salvar / Salvo — grava em `favorites` (RLS: cada um só vê/edita os seus).
 * `refreshOnChange` atualiza a lista da página /salvos quando o item é removido.
 */
export default function SaveButton({
  contentId,
  initialSaved,
  refreshOnChange = false,
}: {
  contentId: string;
  initialSaved: boolean;
  refreshOnChange?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Entre na sua conta para salvar.");
        return;
      }

      const next = !saved;
      const res = next
        ? await supabase.from("favorites").insert({ user_id: user.id, content_id: contentId })
        : await supabase
            .from("favorites")
            .delete()
            .eq("user_id", user.id)
            .eq("content_id", contentId);

      if (res.error) {
        setError("Não foi possível salvar. Tente de novo.");
        return;
      }
      setSaved(next);
      if (refreshOnChange) router.refresh();
    } catch {
      setError("Falha de conexão ao salvar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={saved}
        className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${
          saved
            ? "border-[#FF4D8D] bg-[#FFF0F5] text-[#B3124F]"
            : "border-neutral-300 bg-white text-neutral-600 hover:border-[#FF4D8D]"
        }`}
      >
        {busy ? "Salvando..." : saved ? "⭐ Salvo" : "☆ Salvar"}
      </button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
