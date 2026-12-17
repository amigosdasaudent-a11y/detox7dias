import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { maxPlan, planAllowed } from "@/lib/plan";
import SaveButton from "@/components/SaveButton";

export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<string, string> = {
  ebook: "Ler",
  audio: "Ouvir",
  video: "Assistir",
};

type SavedContent = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  cover_path: string | null;
  min_plan: string | null;
  is_free: boolean;
};

export default async function SalvosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: favs } = await supabase
    .from("favorites")
    .select("content_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const ids = (favs || []).map((f) => f.content_id as string);

  const { data: ents } = await supabase
    .from("entitlements")
    .select("plan")
    .eq("user_id", user.id)
    .eq("status", "active");
  const userPlan = ents?.length ? maxPlan(ents.map((e) => e.plan)) : null;

  let byId = new Map<string, SavedContent>();
  if (ids.length) {
    const { data } = await supabase
      .from("contents")
      .select("id, title, description, type, cover_path, min_plan, is_free")
      .in("id", ids)
      .eq("published", true);
    const allowed = ((data || []) as SavedContent[]).filter(
      (c) => c.is_free || (userPlan && planAllowed(c.min_plan, userPlan))
    );
    byId = new Map(allowed.map((c) => [c.id, c]));
  }
  const items = ids.map((id) => byId.get(id)).filter((c): c is SavedContent => !!c);

  // Capas: URLs assinadas do bucket privado `covers` (1h de validade).
  const svc = createServiceClient();
  const covers = new Map<string, string>();
  await Promise.all(
    items.map(async (c) => {
      if (!c.cover_path) return;
      const { data } = await svc.storage.from("covers").createSignedUrl(c.cover_path, 3600);
      if (data?.signedUrl) covers.set(c.id, data.signedUrl);
    })
  );

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 bg-[#FFF5F7] px-4 py-8 md:px-8">
      <a href="/inicio" className="text-sm text-neutral-500">
        ← Início
      </a>
      <h1 className="mt-2 text-2xl font-extrabold">⭐ Módulos salvos</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Tudo que você marcou com ⭐ Salvar para achar mais rápido.
      </p>

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow">
          <p className="text-4xl">⭐</p>
          <p className="mt-3 font-bold">Nenhum módulo salvo ainda</p>
          <p className="mt-1 text-sm text-neutral-500">
            Abra uma aula ou módulo e toque em <b>☆ Salvar</b>. Ele aparece aqui.
          </p>
          <a
            href="/inicio"
            className="mt-4 inline-block rounded-full bg-[#FF4D8D] px-6 py-2 text-sm font-semibold text-white"
          >
            Ver meus módulos
          </a>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((c) => (
            <div key={c.id} className="overflow-hidden rounded-2xl bg-white shadow">
              <a href={`/assistir/${c.id}`} className="block">
                {covers.get(c.id) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={covers.get(c.id)}
                    alt={c.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-[#FF4D8D] to-[#B3124F] text-4xl text-white">
                    📚
                  </div>
                )}
              </a>
              <div className="p-4">
                <p className="line-clamp-2 text-sm font-bold">{c.title}</p>
                {c.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{c.description}</p>
                )}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <a
                    href={`/assistir/${c.id}`}
                    className="text-xs font-semibold text-[#FF4D8D]"
                  >
                    {ACTION_LABEL[c.type] || "Assistir"} →
                  </a>
                  <SaveButton contentId={c.id} initialSaved refreshOnChange />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
