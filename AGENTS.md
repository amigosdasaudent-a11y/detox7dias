# AGENTS.md — Detox Body Max

## Stack
- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 (via `@tailwindcss/turbopack`)
- Supabase (Auth, Postgres/RLS, Storage)
- Stripe (checkout + webhooks)
- Resend/JEV/pg/pdfjs/hls.js as used

## Commands
- `npm run dev` — dev server (Next 16)
- `npm run build` — production build
- `npm run start` — start built app
- `npm run lint` — ESLint (flat config, Next core-web-vitals + TS)

## Architecture
- App Router under `app/` (routes: `(app)`, `admin/`, `api/*`, auth flows `login/criar-conta/definir-senha/recuperar-senha`, `quiz`, `inicio`/protected area implied by middleware).
- Auth: Supabase SSR (`@supabase/ssr`) in `middleware.ts` (refreshes session on all non-static paths) and server client in `lib/supabase/server.ts`. Service role client for server-only privileged ops (webhook/admin).
- Access control: `entitlements` table + helpers `is_admin()`/`has_active_access()` in RLS; content gated by plan (`min_plan`) and published flags. Access is granted **only by Stripe webhook** (never on success page).
- Payments: `lib/stripe.ts` loads config from DB `settings` first (admin panel), falls back to env. Plans: `essencial|completo|vitalicio`. `checkout` route may use admin-set fixed sales links (`sales_link_{plan}`) before creating session. Webhook idempotent via `stripe_events`.
- Storage: private buckets `content-files` and `covers`. Access via signed URL API (`app/api/signed-url`); no public read policies. Uploads admin-only via service role/policies.
- DB schema/RLS/triggers in `supabase/schema.sql`; incremental changes in `supabase/migrations/` (note collections, settings, subscribers, IMC provider, `contents.is_free`, programs `011`, `content_collections` `012`, favorites `013`, per-ebook shopping list `014`). A content can belong to **several products**: `content_collections` (junction) is the source of truth for the product page; `contents.collection_id` is kept as the primary product for compatibility (`/inicio` Avulsos, label in `/ver`).
- Listas de compras por e-book: `contents.shopping_list jsonb` (`{ sections: [{ id, title, items: [{ id, category, item, substitution? }] }] }`), tipos/normalização em `lib/shopping.ts`. E-books com receitas (Detox 7 dias, Detox 15 dias, Sucos, Sopas, Sabores Vivos) têm lista própria; o botão **🛒 Lista de compras** aparece em `/assistir/[id]` e abre `/assistir/[id]/compras` (mesmas checagens de acesso do leitor). Marcações ficam no `localStorage` (`shopping:ebook:<contentId>:<sectionId>`). Admin edita/limpa a lista no modal de Conteúdos → Editar (`components/AdminShoppingListEditor.tsx`).
- Acompanhamento (detox): program definitions live in `lib/programs/` (TS, not DB: `detox7.ts`, `detox15.ts`); user state in `program_*` tables (`supabase/migrations/011_programas.sql`). A product shows the "Meu acompanhamento" card when `collections.program_id` is set (admin: Produtos → Acompanhamento). Routes: `/acompanhamento/[programId]`, `/dia/[dia]`, `/checkin/[dia]`, `/iniciar`, `/resultado`, `/listas`; API: `POST/GET /api/acompanhamento`. Add new programs to `lib/programs/index.ts` registry. Optional program fields: `waterGoal`, `measureDays`, `avoid`, `shopping` (shopping list marks stay in `localStorage`), `hypertensionWarning`, `after`; day fields: `notice`, `type` (`refeicoes`/`avaliacao`), meal `label`. Access to the program is still gated by `entitlements`; enrollment is separate.

## Env (see `.env.local`)
Server-only secrets: `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `JEV_API_KEY`, `ADMIN_PASSWORD` (fallback; admin panel override = scrypt hash in `settings.admin_password_hash`), optional `RESEND_API_KEY`/`EMAIL_FROM` (fallback; admin settings keys `resend_api_key`/`email_from` take priority). Public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`. Stripe price IDs (`STRIPE_PRICE_*`) used as fallback; admin can override via settings.

## Gotchas
- **Webhook is source of truth**: do not grant entitlements on `sucesso` page. Webhook maps price→plan, creates user if missing, invites new users to set password, handles subscriptions (12x auto-cancel logic), refunds/disputes revoke access.
- **Stripe API version**: `lib/stripe.ts` pins `apiVersion: "2026-09-30.endive"`.
- **RLS**: `settings` has RLS enabled with no policies — only service role can read/write. Storage policies restrict to admin.
- **Middleware**: touches auth for almost all routes (matcher excludes static assets). Keep changes compatible with Supabase SSR cookie handling.
- **Sales page (`public/vendas.html`)**: static HTML used for paid traffic (Google/Meta Ads). Keep it policy-safe: no disease/cure/health claims in testimonials, no adult/sensitive themes in the bonus, no placeholder/draft text, prices must state clearly that Essencial is a monthly subscription while Completo/Vitalício are one-time payments that can be split into installments; legal pages `/termos`, `/privacidade`, `/isencao` are linked in the footer. Google Ads tag `AW-16684114233` (gtag.js) is loaded in `public/vendas.html` `<head>` and via `next/script` in root `app/layout.tsx` (all app pages); company data (CNPJ 35.536.934/0001-27, WhatsApp (21) 98659-9234, e-mail amigosdasuade.net@gmail.com) is shown in the sales footer and legal pages.
- **Sidebar routes**: every `ITEMS` href in `components/Sidebar.tsx` must exist under `app/(app)/` — sidebar `<Link>` prefetches all of them on `/inicio`, so a missing page logs 404s on every load. Current routes: `/salvos` (favorites table, RLS owner), `/pesquisar` (title search over `collections`/`contents`), `/instalar` (instructions + `beforeinstallprompt`). PWA: `public/manifest.json` + `public/sw.js` (no-cache pass-through SW) registered by `components/ServiceWorkerRegister.tsx` in root layout; `favorites.created_at` from migration `013`.
- **+18 category gate**: `/inicio` wraps categories whose name matches `lib/age-gate.ts` (`sexual|adulto|sensual|erotic`, accent-insensitive) in `components/AgeGateSection.tsx`; it asks on every visit/reload (no persistence) and is only a warning, not server-side access control.
- **Next 16**: `layout.tsx` uses `LayoutProps<"/">`; `next.config.ts` has `cacheComponents: false` and Turbopack CSS rule for Tailwind. The top-of-file Next.js warning block is auto-managed by `next dev` — keep as-is.
- **PDF reader**: `components/PdfReader.tsx` must only be imported via `components/PdfReaderClient.tsx`, which does the import inside `useEffect` (client-only) — importing `react-pdf` directly in a Server Component breaks SSR (`document is not defined`). Do **not** go back to `next/dynamic` with `ssr: false`: its wrapper hides the loaded component with `display: none !important` while showing the fallback, which collapses the page height mid-read and makes the mobile browser clamp `scrollY` to 0 (the book "jumps back to the start"). The reader virtualizes pages by measuring `getBoundingClientRect` on scroll (`setTimeout` throttle, not `IntersectionObserver`/`requestAnimationFrame`, which are unreliable in some webviews) and saves page/mode in `localStorage` (`pdf-pos:<pathname>`). pdf.js 6 needs `Promise.withResolvers` (ES2024), so `lib/pdf-polyfills.ts` (main thread) and `public/pdf-worker-polyfills.js` + `public/pdf.worker.polyfilled.mjs` (worker) polyfill it for older mobile browsers. The worker version must match `react-pdf`'s bundled `pdfjs-dist`.

## Where to look
- Routes: `app/api/checkout`, `app/api/stripe/webhook`, `app/api/signed-url`, `app/api/acompanhamento`, `app/admin/*`
- Lib: `lib/stripe.ts`, `lib/supabase/*`, `lib/settings.ts`, `lib/admin.ts` (async admin auth: settings override or env), `lib/email.ts` (Resend + recovery template + `buildRecoveryLink` using `token_hash`), `lib/programs/*`, `lib/imc.ts`. Password flows are email-independent: `/alterar-senha` (client logged in), `/recuperar-senha` → `POST /api/auth/reset` (verifies current/purchase password via signInWithPassword, app generates a 10-char password via `lib/password.ts`, returns it), admin **Gerar nova senha** → `POST /api/admin/users/password` (service-role `updateUserById`), manual grant `POST /api/admin/users` creates new users with a generated initial password returned to admin; admin password `/api/admin/password`. Optional email: `/api/auth/forgot` and `/api/admin/users/reset-link`; `/definir-senha` accepts `token_hash` (preferred), `code`, and legacy hash tokens.
- Schema: `supabase/schema.sql`, `supabase/migrations/`
- Docs: `docs/01-logica-e-telas.md` (mapa de telas), `docs/02-cadastros.md` e `docs/03-manual-admin.md` (operacional), `docs/04-acompanhamento.md` (módulo dia a dia)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
