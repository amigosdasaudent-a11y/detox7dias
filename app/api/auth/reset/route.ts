import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { generatePassword } from "@/lib/password";

// POST /api/auth/reset { email, current }
// Redefinição sem e-mail: confirma a senha atual (a da compra) e o próprio app
// gera e salva uma nova senha, devolvendo-a para o cliente anotar.
export async function POST(req: Request) {
  const { email, current } = (await req.json().catch(() => ({}))) as {
    email?: string;
    current?: string;
  };
  const clean = (email || "").trim().toLowerCase();
  if (!clean.includes("@") || !current) {
    return NextResponse.json(
      { error: "Informe o e-mail e a senha atual (a da compra)." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  // Confere e-mail + senha atual (mesma checagem do login).
  const { data: signIn, error: signInError } = await supabase.auth.signInWithPassword({
    email: clean,
    password: current,
  });
  if (signInError || !signIn.user) {
    return NextResponse.json(
      { error: "E-mail ou senha atuais incorretos." },
      { status: 401 }
    );
  }

  const password = generatePassword();
  const { error: updateError } = await supabase.auth.updateUser({ password });
  await supabase.auth.signOut().catch(() => {});
  if (updateError) {
    return NextResponse.json(
      { error: "Não foi possível gerar a nova senha. Tente de novo." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, email: clean, password });
}
