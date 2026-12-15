import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getSetting } from "@/lib/settings";
import { createServiceClient } from "@/lib/supabase/server";

export const ADMIN_COOKIE = "admin_session";
const LABEL = "detox-admin-v1";
// Chave em settings onde fica o hash da senha trocada pelo painel (se existir, tem prioridade sobre ADMIN_PASSWORD).
const PASSWORD_HASH_KEY = "admin_password_hash";

// Token determinístico: HMAC(segredo, label). Só quem tem o segredo gera/confere.
export function makeAdminToken(secret: string): string {
  return createHmac("sha256", secret).update(LABEL).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function checkPasswordHash(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  try {
    const expected = Buffer.from(hash, "hex");
    const got = scryptSync(password, salt, 64);
    return expected.length === got.length && timingSafeEqual(expected, got);
  } catch {
    return false;
  }
}

async function getPasswordOverride(): Promise<string | null> {
  const v = await getSetting(PASSWORD_HASH_KEY);
  return v && v.startsWith("scrypt$") ? v : null;
}

/**
 * Segredo usado no cookie de sessão do admin:
 * o hash salvo pelo painel (se houver) ou o ADMIN_PASSWORD do ambiente.
 */
export async function getAdminSecret(): Promise<string | null> {
  const override = await getPasswordOverride();
  if (override) return override;
  return process.env.ADMIN_PASSWORD || null;
}

export async function isAdminToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = await getAdminSecret();
  if (!secret) return false;
  return safeEqual(makeAdminToken(secret), token);
}

/** Confere a senha digitada no login do admin. */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password) return false;
  const override = await getPasswordOverride();
  if (override) return checkPasswordHash(password, override);
  const envPw = process.env.ADMIN_PASSWORD;
  return Boolean(envPw && safeEqual(password, envPw));
}

/** Salva nova senha do admin (hash) em settings e devolve o segredo para o cookie. */
export async function setAdminPassword(password: string): Promise<string> {
  const hash = hashPassword(password);
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("settings")
    .upsert({ key: PASSWORD_HASH_KEY, value: hash, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return hash;
}
