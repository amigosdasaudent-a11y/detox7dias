// Categorias que pedem confirmação +18 antes de abrir (aviso, não senha).
const ADULT_WORDS = ["sexual", "adulto", "sensual", "erotic"];

export function requiresAgeGate(category: string | null | undefined): boolean {
  const normalized = (category || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return ADULT_WORDS.some((word) => normalized.includes(word));
}
