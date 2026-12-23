import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { maxPlan, planAllowed } from "@/lib/plan";
import { normalizeShoppingList } from "@/lib/shopping";
import EbookShoppingList from "@/components/EbookShoppingList";

export const dynamic = "force-dynamic";

export default async function EbookComprasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
  if (!ents?.length) redirect("/inicio");
  const userPlan = maxPlan(ents.map((e) => e.plan));

  const { data: content } = await supabase
    .from("contents")
    .select("id, title, type, min_plan, published, shopping_list")
    .eq("id", id)
    .eq("published", true)
    .single();
  if (!content) notFound();
  if (!planAllowed(content.min_plan, userPlan)) redirect(`/ver/${id}`);

  const list = normalizeShoppingList(content.shopping_list);
  if (!list) notFound();

  return (
    <EbookShoppingList
      contentId={content.id}
      sections={list.sections}
      backHref={`/assistir/${content.id}`}
      backLabel="← Voltar ao e-book"
    />
  );
}
