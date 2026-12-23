# Detox Body Max — Documento Técnico (lógica do programa)

Data: 08/10/2026. Atualizado em 25/10/2026 (módulo "Meu acompanhamento" — ver `docs/04-acompanhamento.md`). Estado: produção em `https://detox7dias.vercel.app`.

## 1. Visão geral

| Camada | Tecnologia / serviço |
|---|---|
| App | Next.js 16 (App Router) + Tailwind, PWA (`/manifest.webmanifest`) |
| Banco, login e arquivos | Supabase Postgres + Auth + Storage (projeto `hlowcolyzkvipmdobskk`) |
| Pagamento | Stripe Checkout + Webhook (modo LIVE) |
| IA do IMC (preparada, não ativa no app) | JEV (`https://www.jevai.org`, decisão/guardrail) + endpoint `/api/jev-test` |
| Vídeos | YouTube (embed), Vimeo (embed), Gumlet/MP4/HLS (player próprio `hls.js`) |
| Deploy | Vercel (projeto `detox7dias`), código no GitHub `amigosdasaudent-a11y/detox7dias` (repo **público**), branch `main` |
| E-mail transacional (opcional) | Resend (Admin → Integrações, chaves `resend_api_key`/`email_from` em `settings`; fallback env `RESEND_API_KEY`/`EMAIL_FROM`). A troca/recuperação de senha **não depende de e-mail** (feita no próprio app/admin). Sem chave, cai no e-mail padrão do Supabase (sujeito a rate limit 429). |

Repositório local: `F:\Projeto detox\detox-app` (branch `master` → push para `a11y/main`).

## 2. Ambientes e variáveis

- Local: `http://localhost:3000` (`npm run dev`), env em `.env.local` (**nunca commitado**; `.gitignore` cobre `.env*`).
- Produção: `https://detox7dias.vercel.app`, env em Vercel → Settings → Environment Variables.
- Variáveis (nomes; valores só nos cofres): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JEV_API_KEY`, `JEV_BASE_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ESSENCIAL`, `STRIPE_PRICE_COMPLETO`, `STRIPE_PRICE_VITALICIO`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_PASSWORD`, `RESEND_API_KEY` (opcional; fallback do admin), `EMAIL_FROM` (opcional).
- `NEXT_PUBLIC_*` exige rebuild/redeploy após alteração.
- Stripe em runtime lê a tabela `settings` primeiro (`/admin/pagamentos`: modo teste/live, secrets, webhooks e preços por modo); env é só fallback.

## 3. Mapa de telas e links

### 3.1 Públicas (sem login)
| Rota | O que é |
|---|---|
| `/` | Página inicial simples do app (placeholder com links) |
| `/vendas.html` | **Página de vendas real** (HTML estático em `public/`). Botões "Quero o Essencial/Completo/Vitalício" chamam `POST /api/checkout {plan}` e redirecionam ao Checkout Stripe. **Regras de conformidade (Google/Meta Ads):** sem alegações de saúde/cura ou menção a doenças nos depoimentos, sem tema adulto/sensível no bônus, sem textos de rascunho, preços explicando assinatura mensal (Essencial) x pagamento único parcelado (Completo/Vitalício), e IA/calculadora de IMC fora da página |
| `/termos`, `/privacidade`, `/isencao` | Páginas legais públicas linkadas no rodapé da página de vendas |
| `/login` | Só e-mail + senha. Sem cadastro público, sem link mágico. Link para `/recuperar-senha` |
| `/recuperar-senha` | **Sem e-mail:** confirma e-mail + senha atual (a da compra) via `POST /api/auth/reset`; o app gera uma nova senha de 10 caracteres, salva e mostra para o cliente (que já entra conectado). Serve para quem lembra a senha atual e quer outra |
| `/definir-senha` | Aceita `?token_hash=...&type=recovery` (`verifyOtp`), `?code=` (`exchangeCodeForSession`) e tokens no `#hash` (compatibilidade); define a nova senha. Serve convite, links por e-mail e link gerado pelo admin (`/api/admin/users/reset-link`, opcional) |
| `/sucesso?session_id=...` | Pós-pagamento: **cria a senha na hora** (sessão verificada como paga via `POST /api/sucesso/setup`) e entra direto; sem `session_id`, mensagem genérica |
| `/blog` | Lista pública de artigos publicados |
| `/blog/[slug]` | Artigo em Markdown |
| `/ver/[id]` | **Página pública de amostra**: aula com `is_free` abre tudo (PDF/áudio/vídeo) sem login; aula paga mostra teaser 🔒 + CTA |

### 3.2 Área do cliente (exige login; layout com sidebar escura)
Sidebar: Início, Loja, Blog, IMC, Módulos salvos, Meu progresso, Instalar App, Pesquisar, Alterar senha, Sair. Menu mobile vira gaveta ☰.

| Rota | Estado |
|---|---|
| `/inicio` | ✅ Banner rotativo (setas + dots) + card 🔔 Novidades + grade **Meus produtos** (capa → abre) + seções de **avulsos por categoria** (fallback "Avulsos") + card IMC |
| `/produto/[id]` | ✅ Capa do produto + card **📅 Meu acompanhamento** (quando o produto tem programa) + aulas separadas (E-books, Áudios, Vídeos) |
| `/acompanhamento/[programId]` | ✅ Painel do acompanhamento: progresso, sequência, dia de hoje, jornada, medidas, avisos |
| `/acompanhamento/[programId]/iniciar` | ✅ Wizard: triagem de segurança → medidas/IMC/fotos → configuração |
| `/acompanhamento/[programId]/dia/[dia]` | ✅ Plano do dia: refeições, jejum, contador de ovos/maçãs, checklist, água |
| `/acompanhamento/[programId]/checkin/[dia]` | ✅ Check-in diário (água, sono, energia, humor, sintomas, medidas opcionais) |
| `/acompanhamento/[programId]/resultado` | ✅ Comparativo início × fim, médias, gráfico de peso, fotos privadas |
| `/progresso` | ✅ Histórico por programa (progresso, medidas início/fim, atalhos) |
| `/assistir/[id]` | ✅ Player universal (YouTube/Vimeo/MP4/HLS) ou `<audio>`; arquivos via URL assinada 10 min; e-books com receitas mostram o botão **🛒 Lista de compras** |
| `/assistir/[id]/compras` | ✅ Lista de compras própria do e-book (`contents.shopping_list`): abas por seção, itens agrupados por categoria, substituições, marcar ✓ e progresso; marcações no `localStorage` (`shopping:ebook:<id>:<seção>`) |
| `/quiz` | ✅ 5 perguntas ativas; salva em `quiz_answers` e marca `profiles.quiz_completed` |
| `/loja` | ✅ Cards da loja (WhatsApp/externo), selo "Libera o app" |
| `/imc` | ✅ Calculadora de IMC + histórico (IA JEV como guardrail) |
| `/alterar-senha` | ✅ Cliente logado confere a senha atual (`signInWithPassword`) e salva a nova (`updateUser`) |
| `/salvos` | ✅ **Módulos salvos** (favoritos): lista os conteúdos marcados com ⭐ Salvar (`favorites` + RLS do dono); botão **☆ Salvar / ⭐ Salvo** no `/assistir/[id]` |
| `/pesquisar` | ✅ Busca por título em produtos (`collections`) e aulas (`contents`), respeitando plano e `is_free`; form GET `?q=` |
| `/instalar` | ✅ Instruções para instalar na tela inicial (Android/iPhone/PC) + botão **Instalar app agora** (`beforeinstallprompt`); PWA com `public/manifest.json` e `public/sw.js` (service worker sem cache) |

Regra de acesso: `/inicio`, `/produto/*`, `/assistir/*` e `/acompanhamento/*` exigem `entitlements` com `status=active`; sem acesso mostra "Acesso não encontrado". Sem login redireciona a `/login`. Primeiro acesso com `quiz_completed=false` vai ao `/quiz`. No acompanhamento, além do plano, é preciso triagem aprovada + inscrição no programa.

Categorias com nome contendo `sexual`, `adulto`, `sensual` ou `erotic` (sem acento) mostram um cartão **🔞 Conteúdo +18** antes dos produtos; ao clicar, aparece a confirmação "Sim, tenho 18+ / Não" e só então a categoria abre. Não fica salvo: a confirmação é pedida **a cada entrada/recarga** (`components/AgeGateSection.tsx` + `lib/age-gate.ts`). É um aviso, não bloqueio de segurança — links diretos de produto/conteúdo continuam acessíveis.

### 3.3 Admin (só senha master, cookie httpOnly 12h)
| Rota | O que faz |
|---|---|
| `/admin/login` | Digita a senha master (`POST /api/admin/session` grava cookie HMAC; aceita hash salvo em `settings.admin_password_hash` ou `ADMIN_PASSWORD` do ambiente) |
| `/admin` | Dashboard com contadores + atalhos + card **🔑 Trocar senha do admin** (`POST /api/admin/password`, valida a atual, salva hash scrypt em settings e reemite o cookie) |
| `/admin/banners` | Upload de imagem (Storage `covers`) + link opcional + Ativo/Inativo + excluir. Prévia da imagem |
| `/admin/produtos` | CRUD de produtos de conteúdo (capa, título, descrição, categoria, plano) + **Acompanhamento** (liga o produto a um programa: mostra o card "Meu acompanhamento") + **Mostrar/Ocultar produto** (some do app com tudo dentro) + editar/excluir |
| `/admin/conteudos` | E-book (PDF upload), áudio (MP3 upload), vídeo (MP4 upload **ou** URL YouTube/Vimeo/Gumlet) + capa + produto dono + plano mínimo + filtro por produto + editar (modal com tipo e, para e-books, editor da **lista de compras** em seções/itens/substituições) + 👁 ocultar + excluir |
| `/admin/quiz` | Editor pergunta a pergunta: texto (salva ao sair do campo), toggle ativo, excluir, adicionar alternativa/excluir, adicionar pergunta |
| `/admin/blog` | Novo artigo (título, Markdown, capa, publicado), editar, publicar/despublicar, excluir |
| `/admin/loja` | CRUD da loja: foto, nome, descrição, botão 💬 WhatsApp (`wa.me` com mensagem) ou 🔗 externo, preço em texto, "libera o app?" (não/essencial/completo/vitalício), mostrar/ocultar, editar, excluir |
| `/admin/usuarios` | Busca por e-mail, **liberar acesso manual** (plano; conta nova já é criada com **senha inicial gerada pelo app**, exibida para o admin copiar e enviar — sem e-mail; conta existente **sem acesso** mostra seletor de plano + **Liberar acesso** na própria linha), revogar/reativar (**Reativar** só aparece para acesso revogado) + **Gerar nova senha** (`POST /api/admin/users/password`: gera e salva nova senha via service role, exibida para copiar/enviar; sem e-mail). O antigo “Enviar link” (`/api/admin/users/reset-link`) e `/api/auth/forgot` continuam no código como opção por e-mail, mas não são necessários |
| `/admin/pagamentos` | Alternador 🧪 Teste / 💳 Live + secrets/webhooks/preços por modo (mascarados) + **links manuais da página de vendas por plano** + testar conexão |
| `/admin/integracoes` | Evolution (URL, instância, **token da instância**, status, QR, teste) + IA em cascata (Groq → Extra → OpenAI) + **E-mail (Resend)** (API Key mascarada + remetente) |
| `/admin/novidades` | Broadcast WhatsApp: seleção de contatos (todos/marcados), texto com `{nome}`, imagem com legenda, link de vídeo (YouTube/Vimeo/Gumlet), relatório com motivos |

Uploads: navegador → Supabase direto via URL assinada (`POST /api/admin/upload-url` + `PUT`), sem limite de 4,5 MB da Vercel (`lib/admin-upload.ts`). Arquivos antigos iam pelo servidor (`/api/admin/upload`, mantida).

## 4. Fluxo de compra (Stripe)

```
vendas.html --POST /api/checkout {plan}--> sessão Checkout (mode auto: subscription se preço recorrente;
  link manual por plano em settings.sales_link_* pula direto para a URL)
  --> cliente paga --> Stripe POST /api/stripe/webhook (assinatura whsec do modo ativo verificada)
    --> idempotência (stripe_events) --> cria usuário (e-mail do checkout)
    --> grava entitlements(active) --> inviteUserByEmail (backup; pode não chegar)
  --> /sucesso?session_id=... --POST /api/sucesso/setup--> verifica sessão PAGA, define senha, garante acesso, auto-login
  --> /quiz (1º acesso) --> /inicio
```

- **Só preço de plano libera acesso** (`lib/stripe.ts::planFromPriceId`; preço desconhecido = evento registrado e ignorado).
- Eventos: `checkout.session.completed` (libera), `invoice.paid` (renova + conta 12x), `customer.subscription.deleted` (Vitalício mantém; demais revogam), `charge.refunded`/`charge.dispute.created` (revoga).

## 5. Regras de cobrança

- **Essencial**: mensalidade contínua (preço recorrente). Cancelar → revoga.
- **Completo/Vitalício**: 12 cobranças mensais, cartão cadastrado 1 vez. Webhook conta faturas pagas e agenda o fim após a 12ª (`cancel_at_period_end`). Fim das 12x: Vitalício mantém acesso para sempre; Completo encerra (12 meses).
- Loja (WhatsApp/externo): sem Stripe; liberação manual em `/admin/usuarios` (ou futura Evogo via `grants_plan`).

## 6. Banco (Supabase)

Tabelas: `profiles` (1 por `auth.users`, trigger `handle_new_user`), `entitlements`, `stripe_events`, `banners`, `collections` (produtos; migration `002`; `program_id` na `011`), `contents` (+`collection_id`; migration `002`), `quiz_questions`, `quiz_options`, `quiz_answers`, `favorites`, `progress`, `posts`, `products` (+`kind`,`target_url`,`grants_plan`; migration `003`), `imc_history`, `settings` (chaves Stripe teste/live + links de vendas + integrações + `admin_password_hash` + `resend_api_key`/`email_from`; migration `004`, RLS sem policies = só servidor), `categories` (migration `010`).

**Acompanhamento** (migration `011_programas.sql`): `program_enrollments`, `program_screenings`, `program_measures`, `program_day_progress`, `program_checkins`, `program_symptom_logs` — RLS por dono (`user_id = auth.uid() or is_admin()`), únicos por `(user_id, program_id[, day|moment])`. Detalhes em `docs/04-acompanhamento.md`.

Schema base: `supabase/schema.sql`; migrations `002` a `012` (aplicar via `node scripts/apply-sql.mjs <arq>` com `DATABASE_URL` do pooler, ou colar no SQL Editor do Supabase).
Segurança: RLS ativo; leitura pública só de publicados; escrita de conteúdo só admin; buckets `covers` e `content-files` **privados** (entrega por URL assinada); `service_role` e segredos só no servidor. Recomendado: desligar cadastro público (Auth → Sign In/Up).

## 7. Scripts (`scripts/`, todos leem `.env.local`, nada hardcoded)

`apply-schema.mjs` (schema inicial), `apply-sql.mjs <arq>` (migration), `check-stripe.mjs` (lista preços, só leitura), `make-price.mjs` (cria preço), `make-webhook.mjs <url>` (cria endpoint + mostra `whsec`), `test-webhook.mjs [email]` (POST assinado local no webhook), `setup-test-mode.mjs` (monta teste: produtos+preços+webhook e salva em settings), `fix-test-webhook.mjs` (gira o `whsec` de teste e corrige as 5 chaves).

## 8. Pendências conhecidas

- Telas do menu criadas (`/salvos`, `/instalar`, `/pesquisar`); não há mais 404 de prefetch da sidebar. `manifest.json` e `sw.js` são a base do PWA (sem cache).
- E-mail próprio (Resend): opcional. Os fluxos de senha não dependem de e-mail (recuperação no app com a senha atual gera nova senha; admin gera nova senha em Usuários). Se for usar e-mail, sem chave configurada o padrão do Supabase pode responder `429 email rate limit exceeded`; com Resend em modo teste só entrega ao dono da conta, e para clientes exige domínio verificado.
- **Acompanhamento**: só o **Detox 7 Dias** existe. O Detox 15 Dias depende de criar `lib/programs/detox15.ts` + registrar em `lib/programs/index.ts` (passo a passo em `docs/04-acompanhamento.md`, seção 9). Lembretes push/WhatsApp e sincronização offline ficam para depois.
- Vídeos: prefira **MP4 ou YouTube**; Gumlet `.m3u8` com token dá tela preta (player agora mostra mensagem de erro em vez de travar).
- **Plano mínimo** (`lib/plan.ts`): essencial < completo < vitalicio; produto/aula de plano superior aparece com 🔒 e só abre com upgrade (telas `/produto/[id]` e `/ver/[id]`).
- **Áudio por link externo** (jukehost etc.), sem upload; **PDF** no Storage com leitor próprio (`components/PdfReader.tsx`, zoom A-/A+, worker local, fallback "Tentar pelo Google").
- Repo GitHub **público** (Hobby barra deploy automático de privado com autor externo).
- `ADMIN_PASSWORD` e segredos: só em `.env.local` + Vercel + gerenciador de senhas. Nunca no git/chat. A senha do admin pode ser trocada pelo painel (`settings.admin_password_hash` tem prioridade sobre `ADMIN_PASSWORD`; apagar a chave volta ao env).
- Webhook produção registrado: `https://detox7dias.vercel.app/api/stripe/webhook` (Stripe Dashboard → Developers → Webhooks).
- Supabase Auth → URL Configuration: Site `https://detox7dias.vercel.app`, redirects com `/inicio`.
