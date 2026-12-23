"use client";

import type { EbookShoppingList, ShoppingItem, ShoppingSection } from "@/lib/shopping";

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Editor simples da lista de compras de um e-book.
 * Estrutura: seções (abas da lista) → itens (categoria, item, substituição opcional).
 */
export default function AdminShoppingListEditor({
  value,
  onChange,
}: {
  value: EbookShoppingList | null;
  onChange: (next: EbookShoppingList | null) => void;
}) {
  const sections = value?.sections || [];

  function updateSections(next: ShoppingSection[]) {
    onChange(next.length ? { sections: next } : null);
  }

  function addSection() {
    updateSections([
      ...sections,
      { id: uid("sec"), title: "", items: [] },
    ]);
  }

  function removeSection(sectionId: string) {
    updateSections(sections.filter((s) => s.id !== sectionId));
  }

  function updateSection(sectionId: string, patch: Partial<ShoppingSection>) {
    updateSections(
      sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s))
    );
  }

  function addItem(sectionId: string) {
    const item: ShoppingItem = { id: uid("item"), category: "", item: "" };
    updateSections(
      sections.map((s) =>
        s.id === sectionId ? { ...s, items: [...s.items, item] } : s
      )
    );
  }

  function removeItem(sectionId: string, itemId: string) {
    updateSections(
      sections.map((s) =>
        s.id === sectionId
          ? { ...s, items: s.items.filter((i) => i.id !== itemId) }
          : s
      )
    );
  }

  function updateItem(sectionId: string, itemId: string, patch: Partial<ShoppingItem>) {
    updateSections(
      sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              items: s.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)),
            }
          : s
      )
    );
  }

  return (
    <div className="rounded-xl border p-3">
      <p className="text-sm font-semibold">Lista de compras do e-book (opcional)</p>
      <p className="mt-1 text-xs text-neutral-500">
        Aparece como botão “🛒 Lista de compras” na tela do e-book. Cada seção vira uma aba
        (ex.: Dia 1, Semana 1, Lista geral). Itens com a mesma categoria ficam agrupados.
      </p>

      <div className="mt-3 flex flex-col gap-3">
        {sections.map((section, si) => (
          <div key={section.id} className="rounded-xl bg-neutral-50 p-3">
            <div className="flex items-center gap-2">
              <input
                className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-1.5 text-sm"
                placeholder={`Título da seção ${si + 1} (ex.: Dia 1)`}
                value={section.title}
                onChange={(e) => updateSection(section.id, { title: e.target.value })}
              />
              <button
                type="button"
                onClick={() => removeSection(section.id)}
                className="rounded-lg border bg-white px-2 py-1 text-xs text-red-600"
                title="Remover seção"
              >
                Remover
              </button>
            </div>

            <div className="mt-2 flex flex-col gap-2">
              {section.items.map((item) => (
                <div key={item.id} className="grid grid-cols-[1fr_1.4fr_1fr_auto] gap-1.5">
                  <input
                    className="min-w-0 rounded-lg border bg-white px-2 py-1 text-xs"
                    placeholder="Categoria"
                    value={item.category}
                    onChange={(e) => updateItem(section.id, item.id, { category: e.target.value })}
                  />
                  <input
                    className="min-w-0 rounded-lg border bg-white px-2 py-1 text-xs"
                    placeholder="Item (ex.: Limão (2 unid.))"
                    value={item.item}
                    onChange={(e) => updateItem(section.id, item.id, { item: e.target.value })}
                  />
                  <input
                    className="min-w-0 rounded-lg border bg-white px-2 py-1 text-xs"
                    placeholder="Substituição (opcional)"
                    value={item.substitution || ""}
                    onChange={(e) =>
                      updateItem(section.id, item.id, {
                        substitution: e.target.value || undefined,
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(section.id, item.id)}
                    className="rounded-lg border bg-white px-2 py-1 text-xs text-red-600"
                    title="Remover item"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addItem(section.id)}
                className="self-start rounded-lg border bg-white px-3 py-1 text-xs font-semibold"
              >
                + Adicionar item
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addSection}
          className="self-start rounded-lg border px-3 py-1.5 text-xs font-semibold"
        >
          + Adicionar seção
        </button>
        {sections.length > 0 && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="self-start text-xs text-red-600 underline"
          >
            Remover lista inteira
          </button>
        )}
      </div>
    </div>
  );
}
