import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  isAdminToken,
  makeAdminToken,
  setAdminPassword,
  verifyAdminPassword,
} from "@/lib/admin";

// POST /api/admin/password { current, next } -> troca a senha do admin pelo painel
export async function POST(req: Request) {
  const store = await cookies();
  if (!(await isAdminToken(store.get(ADMIN_COOKIE)?.value))) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const { current, next } = (await req.json().catch(() => ({}))) as {
    current?: string;
    next?: string;
  };
  if (!current || !next) {
    return NextResponse.json({ error: "preencha a senha atual e a nova" }, { status: 400 });
  }
  if (next.length < 6) {
    return NextResponse.json(
      { error: "a nova senha precisa ter ao menos 6 caracteres" },
      { status: 400 }
    );
  }
  if (next === current) {
    return NextResponse.json(
      { error: "a nova senha precisa ser diferente da atual" },
      { status: 400 }
    );
  }
  if (!(await verifyAdminPassword(current))) {
    return NextResponse.json({ error: "senha atual incorreta" }, { status: 400 });
  }
  try {
    const secret = await setAdminPassword(next);
    // Mantém a sessão atual logada com o novo token (os outros aparelhos caem).
    store.set(ADMIN_COOKIE, makeAdminToken(secret), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "falha ao salvar a senha" },
      { status: 500 }
    );
  }
}
