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
  const [generated, setGenerated] = useState<{
    email: string;
    password: string;
    kind: "grant" | "reset";
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [rowPlans, setRowPlans] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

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
    setGenerated(null);
    const clean = email.trim().toLowerCase();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: clean, plan }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setMsg(json.error || "erro");
    setEmail("");
    if (json.password) {
      setGenerated({ email: clean, password: json.password, kind: "grant" });
      setMsg("Acesso liberado! Envie a senha inicial para o cliente.");
    } else {
      setMsg("Acesso liberado! Se o cliente esqueceu a senha, use “Gerar nova senha”.");
    }
    load(q);
  }

  async function setStatus(user_id: string, status: string) {
    if (status === "canceled" && !confirm("Revogar o acesso deste usuário?")) return;
    setBusyId(user_id);
    setMsg("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id, status }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || "Não foi possível atualizar o acesso.");
        return;
      }
      setMsg(status === "canceled" ? "Acesso revogado." : "Acesso reativado!");
      await load(q);
    } catch {
      setMsg("Falha de conexão ao atualizar o acesso.");
    } finally {
      setBusyId(null);
    }
  }

  async function grantExisting(u: UserRow) {
    const chosenPlan = rowPlans[u.id] || "vitalicio";
    setBusyId(u.id);
    setMsg("");
    setGenerated(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: u.email, plan: chosenPlan }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || "Não foi possível liberar o acesso.");
        return;
      }
      setMsg(`Acesso ${chosenPlan} liberado para ${u.email}!`);
      await load(q);
    } catch {
      setMsg("Falha de conexão ao liberar o acesso.");
    } finally {
      setBusyId(null);
    }
  }

  async function setNewPassword(u: UserRow) {
    setResettingId(u.id);
    setMsg("");
    setGenerated(null);
    setCopied(false);
    try {
      const res = await fetch("/api/admin/users/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: u.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || "Erro ao gerar a nova senha.");
        return;
      }
      setGenerated({ email: u.email, password: json.password, kind: "reset" });
      setMsg(`Nova senha gerada para ${u.email}.`);
    } catch {
      setMsg("Falha de conexão ao gerar a nova senha.");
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

      {generated && (
        <div className="mt-4 rounded-2xl bg-white p-4 shadow">
          <p className="text-sm font-semibold">
            {generated.kind === "grant" ? "Senha inicial" : "Nova senha"} de {generated.email}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Envie esta senha para o cliente (WhatsApp ou e-mail). Ele pode trocar depois em
            {" "}<b>Alterar senha</b> dentro do app.
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={generated.password}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl border px-3 py-2 text-center font-mono text-lg font-bold tracking-wider"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(generated.password);
                  setCopied(true);
                  setMsg("Senha copiada!");
                } catch {
                  setMsg("Não foi possível copiar — selecione a senha e copie manualmente.");
                }
              }}
              className="shrink-0 rounded-full bg-[#FF4D8D] px-6 py-2 text-sm font-semibold text-white"
            >
              {copied ? "Copiado!" : "Copiar senha"}
            </button>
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
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 text-sm">
              <button
                onClick={() => setNewPassword(u)}
                disabled={resettingId === u.id}
                className="font-semibold text-[#FF4D8D] disabled:opacity-50"
              >
                {resettingId === u.id ? "Gerando..." : "Gerar nova senha"}
              </button>
              {u.access?.status === "active" ? (
                <button
                  onClick={() => setStatus(u.id, "canceled")}
                  disabled={busyId === u.id}
                  className="font-semibold text-red-600 disabled:opacity-50"
                >
                  Revogar
                </button>
              ) : u.access ? (
                <button
                  onClick={() => setStatus(u.id, "active")}
                  disabled={busyId === u.id}
                  className="font-semibold text-emerald-600 disabled:opacity-50"
                >
                  {busyId === u.id ? "Reativando..." : "Reativar"}
                </button>
              ) : (
                <span className="flex items-center gap-2">
                  <select
                    aria-label={`Plano para ${u.email}`}
                    className="rounded-xl border px-2 py-1 text-xs"
                    value={rowPlans[u.id] || "vitalicio"}
                    onChange={(e) =>
                      setRowPlans((prev) => ({ ...prev, [u.id]: e.target.value }))
                    }
                  >
                    <option value="essencial">Essencial</option>
                    <option value="completo">Completo</option>
                    <option value="vitalicio">Vitalício</option>
                  </select>
                  <button
                    onClick={() => grantExisting(u)}
                    disabled={busyId === u.id}
                    className="font-semibold text-emerald-600 disabled:opacity-50"
                  >
                    {busyId === u.id ? "Liberando..." : "Liberar acesso"}
                  </button>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && <p className="mt-6 text-sm text-neutral-500">Nenhum usuário.</p>}
    </div>
  );
}
