import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdminToken } from "@/lib/admin";
import { createServiceClient } from "@/lib/supabase/server";
import { buildRecoveryLink, recoveryEmail, sendEmail } from "@/lib/email";

function getSiteUrl(req: Request): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, "");
}

// POST /api/admin/users/reset-link { user_id }
// Gera link de redefinição para o cliente. Se o envio automático (Resend) estiver
// configurado, manda o e-mail; senão devolve o link para o admin copiar e enviar.
export async function POST(req: Request) {
  const store = await cookies();
  if (!(await isAdminToken(store.get(ADMIN_COOKIE)?.value))) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const { user_id } = (await req.json().catch(() => ({}))) as { user_id?: string };
  if (!user_id) {
    return NextResponse.json({ error: "usuário inválido" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: userData, error: userError } = await supabase.auth.admin.getUserById(user_id);
  const email = userData?.user?.email;
  if (userError || !email) {
    return NextResponse.json({ error: "usuário não encontrado" }, { status: 404 });
  }

  const siteUrl = getSiteUrl(req);
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "recovery",
    email,
    options: { redirectTo: `${siteUrl}/definir-senha` },
  });
  const props = data?.properties as
    | { action_link?: string; hashed_token?: string }
    | undefined;
  const link = props?.hashed_token
    ? buildRecoveryLink(siteUrl, props.hashed_token)
    : props?.action_link;
  if (error || !link) {
    return NextResponse.json(
      { error: error?.message || "não foi possível gerar o link de redefinição" },
      { status: 500 }
    );
  }

  const sent = await sendEmail({ to: email, ...recoveryEmail(link) });
  if (sent.ok) {
    return NextResponse.json({ ok: true, sent: true, email });
  }
  return NextResponse.json({
    ok: true,
    sent: false,
    email,
    link,
    reason: sent.configured ? sent.error : "email_not_configured",
  });
}
