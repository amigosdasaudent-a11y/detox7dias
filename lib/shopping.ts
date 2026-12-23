export type ShoppingItem = {
  id: string;
  category: string;
  item: string;
  substitution?: string;
};

export type ShoppingSection = {
  id: string;
  title: string;
  items: ShoppingItem[];
};

export type EbookShoppingList = {
  sections: ShoppingSection[];
};

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Valida/normaliza o JSON salvo em `contents.shopping_list`. Retorna null se vazio/inválido. */
export function normalizeShoppingList(raw: unknown): EbookShoppingList | null {
  if (!raw || typeof raw !== "object") return null;
  const sectionsRaw = (raw as { sections?: unknown }).sections;
  if (!Array.isArray(sectionsRaw)) return null;

  const sections: ShoppingSection[] = [];
  const usedSectionIds = new Set<string>();
  sectionsRaw.forEach((s, si) => {
    if (!s || typeof s !== "object") return;
    const sr = s as Record<string, unknown>;
    const title = str(sr.title, 120);
    if (!title) return;

    let sectionId = str(sr.id, 80) || `section-${si + 1}`;
    while (usedSectionIds.has(sectionId)) sectionId = `${sectionId}-${si + 1}`;
    usedSectionIds.add(sectionId);

    const items: ShoppingItem[] = [];
    const usedItemIds = new Set<string>();
    const itemsRaw = Array.isArray(sr.items) ? sr.items : [];
    itemsRaw.forEach((it, ii) => {
      if (!it || typeof it !== "object") return;
      const ir = it as Record<string, unknown>;
      const item = str(ir.item, 200);
      if (!item) return;
      let id = str(ir.id, 80) || `s${si + 1}-i${ii + 1}`;
      while (usedItemIds.has(id)) id = `${id}-${ii + 1}`;
      usedItemIds.add(id);
      const category = str(ir.category, 80) || "Outros";
      const substitution = str(ir.substitution, 160);
      items.push({ id, category, item, ...(substitution ? { substitution } : {}) });
    });

    sections.push({ id: sectionId, title, items });
  });

  return sections.length ? { sections } : null;
}
