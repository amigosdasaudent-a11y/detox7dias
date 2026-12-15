import { getSettings } from "@/lib/settings";

export type SendEmailResult = { ok: boolean; configured: boolean; error?: string };

/** Configuração de e-mail: settings do admin (settings table) têm prioridade sobre o ambiente. */
export async function getEmailConfig(): Promise<{ apiKey: string; from: string }> {
  const s = await getSettings(["resend_api_key", "email_from"]);
  const apiKey = (s.resend_api_key || process.env.RESEND_API_KEY || "").trim();
  const from = (s.email_from || process.env.EMAIL_FROM || "Detox Body Max <onboarding@resend.dev>").trim();
  return { apiKey, from };
}

export async function isEmailConfigured(): Promise<boolean> {
  const { apiKey } = await getEmailConfig();
  return Boolean(apiKey);
}

/** Envia e-mail via Resend (https://resend.com). Sem chave configurada, retorna configured: false. */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendEmailResult> {
  const { apiKey, from } = await getEmailConfig();
  if (!apiKey) {
    return { ok: false, configured: false, error: "envio de e-mail não configurado (Resend)" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { message?: string; id?: string };
    if (!res.ok) {
      return { ok: false, configured: true, error: json?.message || `Resend respondeu ${res.status}` };
    }
    return { ok: true, configured: true };
  } catch (e) {
    return {
      ok: false,
      configured: true,
      error: e instanceof Error ? e.message : "falha ao conectar com o Resend",
    };
  }
}

function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Link de redefinição apontando direto para o app (token_hash validado em /definir-senha). */
export function buildRecoveryLink(siteUrl: string, hashedToken: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  return `${base}/definir-senha?token_hash=${encodeURIComponent(hashedToken)}&type=recovery`;
}

/** Modelo do e-mail de redefinição de senha (link mágico do Supabase). */
export function recoveryEmail(link: string): { subject: string; html: string; text: string } {
  const subject = "Redefinir sua senha — Detox Body Max";
  const text = [
    "Olá!",
    "",
    "Recebemos um pedido para redefinir sua senha no Detox Body Max.",
    "Acesse o link abaixo para criar uma nova senha:",
    link,
    "",
    "Se não foi você, ignore este e-mail. O link expira em 1 hora.",
  ].join("\n");

  const safeLink = escapeHtml(link);
  const html = `
  <div style="background:#FFF5F7;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#2D2A2E">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px">
      <h1 style="margin:0 0 8px;font-size:22px;color:#2D2A2E">Detox Body Max</h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.5">Recebemos um pedido para redefinir sua senha.</p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.5">Clique no botão abaixo para criar uma nova senha:</p>
      <a href="${safeLink}" target="_blank" rel="noopener noreferrer"
         style="display:inline-block;background:#FF4D8D;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:999px">
        Criar nova senha
      </a>
      <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#6b6b6b">
        Se o botão não funcionar, copie e cole este link no navegador:<br>
        <a href="${safeLink}" style="color:#FF4D8D;word-break:break-all">${safeLink}</a>
      </p>
      <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#6b6b6b">
        Se não foi você que pediu, ignore este e-mail. O link expira em 1 hora.
      </p>
    </div>
  </div>`;

  return { subject, html, text };
}
