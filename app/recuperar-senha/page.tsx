"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [current, setCurrent] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, current }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || "Não foi possível gerar a nova senha.");
        return;
      }
      // Já entra no app com a senha nova.
      await supabase.auth.signInWithPassword({
        email: json.email,
        password: json.password,
      });
      setEmail(json.email);
      setNewPassword(json.password);
      setCurrent("");
    } catch {
      setMsg("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(newPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg("Não foi possível copiar — anote a senha manualmente.");
    }
  }

  if (newPassword) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#FFF5F7] px-6 py-16">
        <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow">
          <h1 className="text-2xl font-bold">Nova senha criada ✅</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Guarde esta senha para entrar no app nas próximas vezes:
          </p>
          <div className="mt-4 flex items-center gap-2">
            <input
              readOnly
              value={newPassword}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl border px-4 py-2 text-center font-mono text-lg font-bold tracking-wider"
            />
            <button
              type="button"
              onClick={copy}
              className="shrink-0 rounded-full bg-[#FF4D8D] px-4 py-2 text-sm font-semibold text-white"
            >
              {copied ? "Copiado!" : "Copiar"}
            </button>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            E-mail: <b>{email}</b>. Você já está conectado neste aparelho.
          </p>
          <button
            type="button"
            onClick={() => router.push("/inicio")}
            className="mt-6 w-full rounded-full bg-[#FF4D8D] py-2 font-semibold text-white"
          >
            Entrar no app
          </button>
          {msg && <p className="mt-3 text-sm text-neutral-600">{msg}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-[#FFF5F7] px-6 py-16">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold">Esqueci minha senha</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Sem e-mail: confirme com a senha que você criou na compra (ou a senha
          atual) e o app cria uma nova senha para você.
        </p>
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <input
            className="rounded-xl border px-4 py-2"
            placeholder="E-mail da compra"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="rounded-xl border px-4 py-2"
            placeholder="Senha atual (a da compra)"
            type="password"
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <button
            disabled={loading}
            className="rounded-full bg-[#FF4D8D] py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Gerando..." : "Criar nova senha"}
          </button>
        </form>
        {msg && <p className="mt-4 text-sm text-red-600">{msg}</p>}
        <p className="mt-4 text-xs text-neutral-500">
          Não lembra a senha da compra? Peça ao suporte para gerar uma nova senha.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/login" className="text-[#FF4D8D] font-semibold">
            Voltar ao login
          </Link>
        </p>
      </div>
    </div>
  );
}
