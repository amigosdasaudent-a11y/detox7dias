"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function DefinirSenhaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const url = new URL(window.location.href);
      const tokenHash = url.searchParams.get("token_hash");
      const typeParam = url.searchParams.get("type");
      const code = url.searchParams.get("code");

      if (tokenHash) {
        // Link gerado pelo painel/admin ou pelo envio via Resend.
        const type =
          typeParam === "invite" || typeParam === "signup" || typeParam === "recovery"
            ? typeParam
            : "recovery";
        const { error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type,
        });
        if (error) {
          setMsg("Link inválido ou expirado. Peça outro na tela de login.");
          return;
        }
        window.history.replaceState({}, "", "/definir-senha");
      } else if (code) {
        // Links do e-mail padrão do Supabase (PKCE).
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setMsg("Link inválido ou expirado. Peça outro na tela de login.");
          return;
        }
        window.history.replaceState({}, "", "/definir-senha");
      } else {
        // Compatibilidade com links antigos que traziam os tokens no #hash.
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            setMsg("Link inválido ou expirado. Peça outro na tela de login.");
            return;
          }
          window.history.replaceState({}, "", "/definir-senha");
        }
      }

      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setMsg("Sessão não encontrada. Use o link do e-mail novamente.");
        return;
      }
      setReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return setMsg("Use ao menos 6 caracteres.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setMsg("Falha ao salvar. Tente de novo.");
    router.push("/inicio");
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-[#FFF5F7] px-6 py-16">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold">Definir senha</h1>
        {!ready ? (
          <p className="mt-4 text-sm text-neutral-600">{msg || "Verificando link..."}</p>
        ) : (
          <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
            <input
              className="rounded-xl border px-4 py-2"
              placeholder="Nova senha"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              disabled={loading}
              className="rounded-full bg-[#FF4D8D] py-2 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Salvar e entrar"}
            </button>
            {msg && <p className="text-sm text-red-600">{msg}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
