import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { maxPlan, planAllowed } from "@/lib/plan";

export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<string, string> = {
  ebook: "Ler",
  audio: "Ouvir",
  video: "Assistir",
};

type ProductHit = { id: string; title: string; description: string | null; min_plan: string | null };
type ContentHit = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  min_plan: string | null;
  is_free: boolean;
};

export default async function PesquisarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q: rawQ } = await searchParams;
  const q = (rawQ || "").trim();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: ents } = await supabase
    .from("entitlements")
    .select("plan")
    .eq("user_id", user.id)
    .eq("status", "active");
  const userPlan = ents?.length ? maxPlan(ents.map((e) => e.plan)) : null;

  let products: ProductHit[] = [];
  let contents: (ContentHit & { href: string })[] = [];

  // Remove curingas/caracteres que quebram o filtro `ilike` do PostgREST.
  const term = q.replace(/[%_,()]/g, " ").replace(/\s+/g, " ").trim();
  if (term) {
    const like = `%${term}%`;
    const [prodRes, contRes] = await Promise.all([
      supabase
        .from("collections")
        .select("id, title, description, min_plan")
        .eq("published", true)
        .ilike("title", like)
        .order("sort_order")
        .limit(30),
      supabase
        .from("contents")
        .select("id, title, description, type, min_plan, is_free")
        .eq("published", true)
        .ilike("title", like)
        .order("sort_order")
        .limit(40),
    ]);

    products = ((prodRes.data || []) as ProductHit[]).filter(
      (p) => userPlan && planAllowed(p.min_plan, userPlan)
    );
    contents = ((contRes.data || []) as ContentHit[])
      .filter((c) => c.is_free || (userPlan && planAllowed(c.min_plan, userPlan)))
      .map((c) => ({
        ...c,
        href:
          userPlan && planAllowed(c.min_plan, userPlan) ? `/assistir/${c.id}` : `/ver/${c.id}`,
      }));
  }

  const searched = term.length > 0;
  const total = products.length + contents.length;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 bg-[#FFF5F7] px-4 py-8 md:px-8">
      <a href="/inicio" className="text-sm text-neutral-500">
        ← Início
      </a>
      <h1 className="mt-2 text-2xl font-extrabold">🔍 Pesquisar</h1>

      <form action="/pesquisar" method="get" className="mt-4 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por título (ex.: massagem, detox, sono)"
          aria-label="Buscar por título"
          className="min-w-0 flex-1 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#FF4D8D]"
        />
        <button
          type="submit"
          className="rounded-full bg-[#FF4D8D] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Buscar
        </button>
      </form>

      {!searched ? (
        <p className="mt-6 text-sm text-neutral-500">
          Digite uma palavra do título do módulo ou aula e toque em <b>Buscar</b>.
        </p>
      ) : total === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow">
          <p className="text-4xl">🔍</p>
          <p className="mt-3 font-bold">Nada encontrado para “{q}”</p>
          <p className="mt-1 text-sm text-neutral-500">
            Tente outra palavra do título. Se você salvou o módulo, ele também está em{" "}
            <a href="/salvos" className="font-semibold text-[#FF4D8D]">
              Módulos salvos
            </a>
            .
          </p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-neutral-500">
            {total} {total === 1 ? "resultado" : "resultados"} para “{term}”
          </p>

          {products.length > 0 && (
            <section className="mt-4">
              <h2 className="text-base font-bold text-[#B3124F]">Produtos</h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {products.map((p) => (
                  <a
                    key={p.id}
                    href={`/produto/${p.id}`}
                    className="rounded-2xl bg-white p-4 shadow hover:shadow-md"
                  >
                    <p className="font-bold">{p.title}</p>
                    {p.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{p.description}</p>
                    )}
                    <span className="mt-2 inline-block text-xs font-semibold text-[#FF4D8D]">
                      Abrir →
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {contents.length > 0 && (
            <section className="mt-6">
              <h2 className="text-base font-bold text-[#B3124F]">Aulas e materiais</h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {contents.map((c) => (
                  <a
                    key={c.id}
                    href={c.href}
                    className="rounded-2xl bg-white p-4 shadow hover:shadow-md"
                  >
                    <p className="line-clamp-2 text-sm font-bold">{c.title}</p>
                    {c.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{c.description}</p>
                    )}
                    <span className="mt-2 inline-block text-xs font-semibold text-[#FF4D8D]">
                      {ACTION_LABEL[c.type] || "Assistir"} →
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
