import { randomInt } from "node:crypto";

// Sem caracteres ambíguos (0/O, 1/l/I) para o cliente conseguir digitar.
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Gera uma senha temporária/nova legível de 10 caracteres (~58 bits). */
export function generatePassword(length = 10): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[randomInt(ALPHABET.length)];
  }
  return out;
}
