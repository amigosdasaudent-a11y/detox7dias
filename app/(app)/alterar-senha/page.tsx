"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AlterarSenhaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk(false);
    if (next.length < 6) return setMsg("A nova senha precisa ter ao menos 6 caracteres.");
    if (next !== confirm) return setMsg("A confirmação não confere com a nova senha.");
    if (next === current) return setMsg("A nova senha precisa ser diferente da atual.");
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const email = userData.user?.email;
      if (!email) {
        router.push("/login");
        return;
      }
      // Confere a senha atual antes de trocar.
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: current,
      });
      if (signInError) {
        setMsg("Senha atual incorreta.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) {
        setMsg(
          error.message?.toLowerCase().includes("different")
            ? "A nova senha precisa ser diferente da atual."
            : "Não foi possível salvar a nova senha. Tente de novo."
        );
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setOk(true);
      setMsg("Senha alterada com sucesso!");
    } catch {
      setMsg("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-6 py-10">
      <h1 className="text-2xl font-extrabold">Alterar senha</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Escolha uma nova senha para entrar no app com o seu e-mail.
      </p>

      <form onSubmit={submit} className="mt-6 flex flex-col gap-4 rounded-3xl bg-white p-6 shadow">
        <label className="text-sm font-semibold">
          Senha atual
          <input
            type="password"
            required
            className="mt-1 w-full rounded-xl border px-4 py-2 font-normal"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <label className="text-sm font-semibold">
          Nova senha
          <input
            type="password"
            required
            minLength={6}
            className="mt-1 w-full rounded-xl border px-4 py-2 font-normal"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <label className="text-sm font-semibold">
          Confirmar nova senha
          <input
            type="password"
            required
            minLength={6}
            className="mt-1 w-full rounded-xl border px-4 py-2 font-normal"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <p className="text-xs text-neutral-500">Mínimo de 6 caracteres.</p>
        <button
          disabled={loading}
          className="rounded-full bg-[#FF4D8D] py-2 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Salvando..." : "Salvar nova senha"}
        </button>
        {msg && (
          <p className={`text-sm ${ok ? "text-emerald-600" : "text-red-600"}`}>{msg}</p>
        )}
        {ok && (
          <Link href="/inicio" className="text-center text-sm font-semibold text-[#FF4D8D]">
            Voltar ao início
          </Link>
        )}
      </form>
    </div>
  );
}
