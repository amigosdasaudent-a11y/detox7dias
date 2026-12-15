import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/supabase/server";
import { buildRecoveryLink, getEmailConfig, recoveryEmail, sendEmail } from "@/lib/email";

function getSiteUrl(req: Request): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, "");
}

// POST /api/auth/forgot { email } -> envia link de redefinição de senha.
// A resposta é sempre genérica para não revelar se o e-mail tem conta.
export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  const clean = (email || "").trim().toLowerCase();
  const redirectTo = `${getSiteUrl(req)}/definir-senha`;

  if (clean && clean.includes("@")) {
    try {
      const siteUrl = getSiteUrl(req);
      const { apiKey } = await getEmailConfig();
      if (apiKey) {
        const supabase = createServiceClient();
        const { data, error } = await supabase.auth.admin.generateLink({
          type: "recovery",
          email: clean,
          options: { redirectTo },
        });
        const props = data?.properties as
          | { action_link?: string; hashed_token?: string }
          | undefined;
        const link = props?.hashed_token
          ? buildRecoveryLink(siteUrl, props.hashed_token)
          : props?.action_link;
        if (!error && link) {
          const sent = await sendEmail({ to: clean, ...recoveryEmail(link) });
          if (sent.ok) return NextResponse.json({ ok: true });
          console.error("[forgot] falha no Resend:", sent.error);
        }
      }
      // Sem Resend configurado (ou se o envio próprio falhou): usa o e-mail padrão do Supabase Auth.
      const anon = createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } }
      );
      const { error } = await anon.auth.resetPasswordForEmail(clean, { redirectTo });
      if (error) console.error("[forgot] falha no e-mail padrão do Supabase:", error.message);
    } catch {
      // Não revela erro nem se o e-mail existe.
    }
  }
  return NextResponse.json({ ok: true });
}
