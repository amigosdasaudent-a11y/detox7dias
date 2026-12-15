"use client";

import { useEffect, useState } from "react";

type UserRow = {
  id: string;
  email: string;
  created_at: string;
  access: { plan: string; status: string } | null;
};

export default function UsuariosPage() {
  const [items, setItems] = useState<UserRow[]>([]);
  const [q, setQ] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("vitalicio");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [resetLink, setResetLink] = useState<{ email: string; link: string; reason?: string } | null>(null);

  async function load(query = "") {
    const res = await fetch(`/api/admin/users${query ? `?q=${encodeURIComponent(query)}` : ""}`);
    if (res.status === 401) return (window.location.href = "/admin/login");
    const json = await res.json();
    setItems(json.users || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function grant(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, plan }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(json.error || "erro");
    setEmail("");
    setMsg(json.invited ? "Acesso liberado + convite enviado!" : "Acesso liberado!");
    load(q);
  }

  async function setStatus(user_id: string, status: string) {
    if (status === "canceled" && !confirm("Revogar o acesso deste usuário?")) return;
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id, status }),
    });
    load(q);
  }

  async function sendReset(u: UserRow) {
    setResettingId(u.id);
    setMsg("");
    setResetLink(null);
    try {
      const res = await fetch("/api/admin/users/reset-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: u.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || "Erro ao gerar o link de redefinição.");
        return;
      }
      if (json.sent) {
        setMsg(`Link de redefinição enviado para ${u.email}.`);
      } else {
        setResetLink({ email: u.email, link: json.link, reason: json.reason });
      }
    } catch {
      setMsg("Falha de conexão ao gerar o link.");
    } finally {
      setResettingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8">
      <h1 className="text-2xl font-extrabold">Usuários</h1>
      <p className="text-sm text-neutral-500">Libere quem comprou no WhatsApp e gerencie acessos.</p>

      <form onSubmit={grant} className="mt-4 flex flex-col gap-3 rounded-2xl bg-white p-6 shadow sm:flex-row sm:items-end">
        <label className="w-full text-sm font-semibold">
          E-mail (venda WhatsApp)
          <input className="mt-1 w-full rounded-xl border px-4 py-2 font-normal" type="email" required placeholder="cliente@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="text-sm font-semibold">
          Plano
          <select className="mt-1 rounded-xl border px-4 py-2 font-normal" value={plan} onChange={(e) => setPlan(e.target.value)}>
            <option value="essencial">Essencial</option>
            <option value="completo">Completo</option>
            <option value="vitalicio">Vitalício</option>
          </select>
        </label>
        <button disabled={loading} className="rounded-full bg-[#FF4D8D] px-6 py-2 font-semibold text-white disabled:opacity-50">
          {loading ? "..." : "Liberar"}
        </button>
      </form>
      {msg && <p className="mt-2 text-sm text-neutral-600">{msg}</p>}

      {resetLink && (
        <div className="mt-4 rounded-2xl bg-white p-4 shadow">
          <p className="text-sm font-semibold">Link de redefinição para {resetLink.email}</p>
          <p className="mt-1 text-xs text-neutral-500">
            {resetLink.reason === "email_not_configured"
              ? "O envio automático de e-mail (Resend) ainda não está configurado. Copie o link e envie para o cliente (WhatsApp ou e-mail)."
              : "O envio automático de e-mail falhou. Copie o link e envie para o cliente."}
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={resetLink.link}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl border px-3 py-2 font-mono text-xs"
            />
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(resetLink.link);
                    setMsg("Link copiado!");
                  } catch {
                    setMsg("Não foi possível copiar — selecione o link e copie manualmente.");
                  }
                }}
                className="rounded-full bg-[#FF4D8D] px-4 py-2 text-sm font-semibold text-white"
              >
                Copiar
              </button>
              <a
                href={resetLink.link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border px-4 py-2 text-sm font-semibold"
              >
                Abrir
              </a>
            </div>
          </div>
        </div>
      )}

      <input
        className="mt-6 w-full rounded-xl border bg-white px-4 py-2"
        placeholder="Buscar por e-mail..."
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          load(e.target.value);
        }}
      />

      <div className="mt-4 flex flex-col gap-3">
        {items.map((u) => (
          <div key={u.id} className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow">
            <div className="min-w-0">
              <p className="truncate font-bold">{u.email}</p>
              <p className="text-xs text-neutral-500">
                {u.access ? `${u.access.plan} • ${u.access.status === "active" ? "ativo" : "revogado"}` : "sem acesso"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-sm">
              <button
                onClick={() => sendReset(u)}
                disabled={resettingId === u.id}
                className="font-semibold text-[#FF4D8D] disabled:opacity-50"
              >
                {resettingId === u.id ? "Gerando..." : "Enviar link de senha"}
              </button>
              {u.access?.status === "active" ? (
                <button onClick={() => setStatus(u.id, "canceled")} className="font-semibold text-red-600">
                  Revogar
                </button>
              ) : (
                <button onClick={() => setStatus(u.id, "active")} className="font-semibold text-emerald-600">
                  Reativar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && <p className="mt-6 text-sm text-neutral-500">Nenhum usuário.</p>}
    </div>
  );
}
