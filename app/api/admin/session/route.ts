import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, getAdminSecret, makeAdminToken, verifyAdminPassword } from "@/lib/admin";

// POST /api/admin/session { password } -> cria sessão admin (cookie httpOnly)
export async function POST(req: Request) {
  const { password } = (await req.json().catch(() => ({}))) as {
    password?: string;
  };
  if (!password) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const ok = await verifyAdminPassword(password);
  if (!ok) {
    return NextResponse.json({ error: "senha incorreta" }, { status: 401 });
  }
  const secret = await getAdminSecret();
  if (!secret) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, makeAdminToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // 12h
  });
  return NextResponse.json({ ok: true });
}

// DELETE /api/admin/session -> sai
export async function DELETE() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  return NextResponse.json({ ok: true });
}
