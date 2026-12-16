import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdminToken } from "@/lib/admin";
import { createServiceClient } from "@/lib/supabase/server";
import { generatePassword } from "@/lib/password";

// POST /api/admin/users/password { user_id }
// Gera e salva uma nova senha para o cliente (sem e-mail). O admin copia e envia.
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

  const password = generatePassword();
  const { error } = await supabase.auth.admin.updateUserById(user_id, {
    password,
    email_confirm: true,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, email, password });
}
