# Decision Log — ROCO
> Registro de decisões arquiteturais importantes. Nunca deletar entradas — apenas adicionar.
> Formato: Data | Decisão | Alternativas | Justificativa | Impacto

---

## 2026-07-13 — Stack e estrutura base
**Decisão**: Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind v4, com estrutura
`src/{app,core,modules,shared,i18n}`.
**Alternativas**: Astro/Vite estático; estrutura flat sem `modules`.
**Justificativa**: Espelhar os projetos de referência da mesma casa (`site-autotec`,
`archicodesite`) garante consistência, reuso de padrões e evolução previsível.
**Impacto**: Base modular pronta para crescer sem retrabalho estrutural.

## 2026-07-13 — i18n por middleware (pt padrão, en secundário)
**Decisão**: i18n próprio via `middleware.ts` + segmento `[locale]` + dicionários JSON tipados.
**Alternativas**: next-intl; site pt-only.
**Justificativa**: Mesmo padrão das referências; ROCO é BR (pt padrão) mas a base já suporta en.
**Impacto**: Todo texto visível deve vir dos dicionários; rotas prefixadas por locale.

## 2026-07-13 — Página "Em breve": render do .psd como arte + foreground vivo
**Decisão**: Usar o render 3D do `.psd` como imagem de fundo cinematográfica e reconstruir
como HTML vivo apenas as camadas separáveis (nav, headline, parágrafo) + hotspots clicáveis
sobre os botões neon "assados" no render.
**Alternativas**: (a) usar o composite achatado inteiro como imagem estática (sem i18n/SEO/
responsivo); (b) recriar toda a cena em CSS (perderia a fidelidade do render 3D).
**Justificativa**: O wordmark central, a barra de navegação e os botões neon são geometria 3D
intrínseca ao render (camada única "Camada 2"), não separáveis. Manter o render preserva a
fidelidade; extrair headline/parágrafo (camadas próprias no `.psd`) mantém copy traduzível,
selecionável e indexável.
**Impacto**: Desktop usa caixa `aspect-[3224/1724]` + `containerType: inline-size` (texto em
`cqw`) para alinhar overlays ao render em qualquer largura; mobile reconstrói o foreground
empilhado com botões neon em CSS. Coordenadas medidas do `.psd` ficam em `coming-soon-hero.tsx`.

## 2026-07-13 — Extração de assets do .psd via Node (ag-psd)
**Decisão**: Extrair camadas/cores com `ag-psd` + `@napi-rs/canvas`.
**Alternativas**: `psd-tools` (Python) — inviável (sem `pip`/`ensurepip` no ambiente); ImageMagick — sem delegate PSD.
**Justificativa**: Node disponível e confiável; `ag-psd` lê a árvore de camadas e dados raster.
**Impacto**: Pipeline de reextração reproduzível documentado em techContext.

## 2026-07-13 — "Entre em contato": modal + formulário Mautic embutido
**Decisão**: O CTA "Entre em contato" (nav) abre um **modal** que embute o formulário do
**Mautic** (`https://mautic.roco.com.br/form/generate.js?id=1`). Padrão de provider/contexto
em `src/shared/components/contact-form/` (ContactFormProvider → ContactModal), espelhando o
lead-form dos projetos de referência.
**Alternativas**: página `/contato` dedicada (Bootstrap, como no HTML enviado); link `mailto`.
**Justificativa**: Modal mantém o usuário na landing "Em breve"; reaproveita o Mautic já
existente da ROCO (id=1). Não usamos Bootstrap (conflita com Tailwind) — o form do Mautic é
estilizado via `.mautic-form-wrap` no `globals.css`, no tema dark/neon.
**Impacto**: O script do Mautic é injetado **lazy** (só ao abrir, uma vez) dentro do container;
o modal fica montado (opacity/pointer-events) para preservar o form entre abre/fecha. URL do
Mautic hardcoded em `contact-modal.tsx` (`MAUTIC_FORM_SRC`) — parametrizar via env se necessário.

## 2026-07-13 — Fontes: Inter (corpo) + Poppins (display)
**Decisão**: Pareamento via `next/font/google`.
**Alternativas**: Geist (referências) — menos alinhado ao visual industrial da ROCO.
**Justificativa**: Poppins (geométrica) aproxima a headline do `.psd`; Inter para leitura.
**Impacto**: Variáveis `--font-inter`/`--font-poppins` consumidas pelo `@theme`.

## 2026-07-19 — Refatoração da landing + nova barra de nav do PSD + resolução centralizada de destinos
**Decisão**: (1) Quebrar monolito `coming-soon-hero.tsx` (~259 linhas) em componentes modulares:
`hero-layout.ts` (constantes/tipos), `nav-items.tsx` (renderizador de itens), `cta-hotspot.tsx`
(hotspot transparente), `mobile-menu.tsx` (hambúrguer); (2) Integrar nova barra de nav do PSD
`docs/Novos ícones_OK.psd` (4 itens: Home, Ligamos pra você, Solicite um orçamento, Entre em
contato) com ícones lucide-react (PhoneCall, Headset); (3) Centralizar resolução de destino via
`resolveDestination(href)` em `src/core/config/site.ts` (mapeia `#produtos`/`#catalogo` para env).
**Alternativas**: Manter monolito (menos manutenível); hardcodar ícones; resolver destino em N componentes.
**Justificativa**: Modularização facilita reuso e testes futuros; ícones lucide garantem fidelidade
ao PSD sem assets adicionais; centralização evita duplicação de lógica.
**Impacto**: Componentes menores e focados; nav escalável (container-query desktop + mobile
hambúrguer); destinos mapeáveis via env sem tocar código. **Premissas em aberto**: Os 3 itens de
contato abrem o MESMO modal Mautic (id=1) — confirmar se "Ligamos pra você" vai para WhatsApp.
Copy EN provisório; labels desktop em 1 linha (PSD mostra 2) — afinar.

## 2026-07-19 — Validação de CNPJ + enhancement client-side do formulário Mautic
**Decisão**: Criar camada de "enhancement" client-side para o form Mautic (injetado em runtime).
Arquivos novos em `src/shared/components/contact-form/`: `cnpj.ts` (funções puras de validação/
formatação com suporte alfanumérico desde jul/2026 — base de 12 chars com A–Z/0–9 + 2 DV numéricos)
e `use-mautic-enhancements.ts` (hook + função DOM pura que aplica máscara de CNPJ/telefone,
validação inline via `aria-invalid`, e **bloqueia submit de CNPJ inválido** usando listener na fase
de CAPTURA do evento submit no container — antes do AJAX/POST do Mautic).
**Alternativas**: (a) deixar validação só no servidor Mautic (sem feedback imediato); (b) reescrever
form em React (perde manutenibilidade); (c) validar mas não bloquear (menos UX).
**Justificativa**: Mautic injeta HTML em runtime (não é React); enhancement via DOM oferece máscara,
feedback visual e bloqueio de submit inválido **antes** de atingir Mautic. Rejeita comprimento
errado, sequências repetidas. Usa `MutationObserver` para achar campos assincronamente.
**Impacto**: (1) Campos inválidos não disparam AJAX/POST — previne rejeição no Mautic. (2) Validação
só se preenchido — obrigatoriedade é responsabilidade do Mautic. (3) Integração em `contact-modal.tsx`
via hook. (4) Novo CSS em `globals.css` (`input[aria-invalid="true"]`). (5) Dicionários ampliados.
Verificação manual: unit CNPJ 10/10 + simulação DOM 9/9 (happy-dom). Débito: test runner formal.

## 2026-08-04 — Tracking de visitantes: Mautic `mtc.js` self-hosted + pageview por rota
**Decisão**: Adotar o tracking do **Mautic** (`mtc.js`) como analytics do site, mas **sem carregar o
script do servidor Mautic**: cópia verificada e self-hosted em `public/vendor/mautic-tracking.js`,
consumida por `src/shared/components/analytics/mautic-tracking.tsx` (client component montado em
`app/[locale]/layout.tsx`). A CSP mantém `script-src 'self'`; foi adicionado apenas o domínio do
Mautic ao `img-src`. Flag `NEXT_PUBLIC_MAUTIC_TRACKING_ENABLED` (produção: ligado salvo `"false"`;
desenvolvimento: desligado salvo `"true"`).
**Alternativas**: (a) snippet oficial carregando `https://mautic.roco.com.br/mtc.js` — exigiria
devolver o domínio do Mautic ao `script-src`, reabrindo exatamente o vetor fechado após o ClickFix;
(b) GA4/GTM — mais relatórios, mas cookies de terceiros, banner de consentimento e ainda assim
liberação de CSP para domínios Google; (c) analytics cookieless (Umami/Plausible) — melhor para LGPD,
porém não amarra a visita ao lead que já existe no Mautic.
**Justificativa**: O funil da ROCO (catálogo e contato) já vive no Mautic; o pixel liga visita ↔ lead
sem ferramenta nova. Self-hosting preserva a garantia pós-ClickFix: mesmo com o servidor Mautic
reinfectado, nenhum script de fora executa nesta origem — só *dados* do hit saem.
**Auditoria da cópia** (2026-08-04, SHA-256 `d4378644…d6d4dc7f000`, 100.654 bytes): zero indicadores
de ClickFix/ofuscação (`clipboard.writeText`, `execCommand`, `powershell`, `mshta`, `eval(`,
`new Function`, `atob`, `fromCharCode`, `unescape`, `document.write`). Os dois caminhos que
injetariam script remoto são inertes aqui: `initGatedVideo()` aborta sem `<video>` na página, e o
loader de `mautic-form.js` só roda ao renderizar slot de *Dynamic Web Content* — o site não tem
nenhum dos dois. Detalhes em `public/vendor/README.md`.
**Impacto**: (1) O hit sai por `POST /mtc/event` (caminho principal) **ou** pelo pixel
`mtracking.gif` (fallback). O `mtc.js` manda `X-Requested-With` + `withCredentials=true`, então o
navegador exige preflight; o Mautic responde corretamente (`Access-Control-Allow-Credentials: true`
+ eco da origem), **mas sua allowlist de CORS contém somente `https://roco.com.br`** — `www` e
qualquer outro host recebem preflight sem headers. Como hoje `roco.com.br` **e** `www.roco.com.br`
servem o site (nenhum canonicaliza), visitantes em `www` caem no pixel: o hit é registrado, porém
`setTrackedContact` não roda e os cookies `mtc_id`/`mtc_sid` não são gravados no cliente — a visita
não é amarrada ao contato. Por isso o `img-src` é load-bearing, não enfeite. **Correção a fazer:**
adicionar `https://www.roco.com.br` às "CORS Valid Domains" do Mautic, ou canonicalizar o site em um
único host por redirect. (2) SPA: o hit automático do
`mtc.js` cobre só a primeira view, então o componente emite um pageview por `pathname` novo,
deduplicado por variável de MÓDULO (`lastTrackedPath`) — sobrevive à remontagem do layout na troca
de locale e absorve a dupla invocação de efeitos do StrictMode. (3) **LGPD em aberto**: o `mtc.js`
grava cookies de primeira parte (`mtc_id`, `mtc_sid`, `mautic_device_id`) + `localStorage` e
identifica o visitante, e **não há banner de consentimento** — decisão de opt-in ficou pendente com
o stakeholder; a flag desliga tudo sem editar código se o jurídico exigir.

## 2026-08-09 — Portal interno/CRM como monolito Next.js (mesmo app do site)
**Decisão**: O portal interno (início da estrutura de CRM) vive DENTRO do mesmo app Next.js 16 do
site institucional — rotas `/portal/*` (representantes + time interno) e `/admin/*`, mesmo deploy,
1 Dockerfile, 1 domínio.
**Alternativas**: (a) monorepo Nx estilo Valora (apps/web Next.js + apps/api NestJS + worker
separado) — projeto de referência usa esse padrão; (b) híbrido com worker NestJS separado só para
sync ERP.
**Justificativa**: Consistência com o briefing, operação mais simples (1 container), o time é
pequeno e o escopo MVP não justifica infra de microserviços; o padrão modular do repo
(src/modules/<feature>) comporta o portal como módulos.
**Impacto**: Novas rotas em src/app/[locale]/(portal) e (admin); Route Handlers e tRPC no mesmo
deploy; escalar depois para API separada se o CRM crescer.

## 2026-08-09 — Autenticação: Auth.js v5 (NextAuth) + Google SSO
**Decisão**: Auth.js v5 com provider Google (SSO) como método primário de login do portal;
sessões via Drizzle Adapter no Postgres; middleware protege /portal/* e /admin/*.
**Alternativas**: Lucia v3 (mais controle, mais boilerplate), Clerk (SaaS, vendor lock-in, custo
por MAU), Supabase Auth (acopla vendor).
**Justificativa**: Stack oficial do ecossistema Next, SSO Google nativo, integração com RBAC em
callbacks de sessão, sem custo por usuário.
**Impacto**: Novas env vars (AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET); tabelas de auth no
schema Drizzle; rota /api/auth/[...nextauth].

## 2026-08-09 — Persistência: PostgreSQL + Drizzle ORM
**Decisão**: PostgreSQL como banco do portal/CRM, Drizzle ORM (type-safe, migrations via
drizzle-kit).
**Alternativas**: Prisma (mais maduro, porém runtime maior — e o Valora usa Prisma), SQLite (só
dev), Supabase.
**Justificativa**: Type-safety end-to-end com TS strict, leve em serverless/standalone, adapter
oficial do Auth.js.
**Impacto**: Pasta src/db (schema, migrations), serviço Postgres no docker-compose, env
DATABASE_URL.

## 2026-08-09 — RBAC granular (resource + action) desde a concepção
**Decisão**: Modelo de permissões granular — Role → RolePermission → Permission(resource, action)
— com roles seed (admin, sales_manager, representative, viewer) e helper requirePermission();
audit log de mutações sensíveis.
**Alternativas**: Role única por usuário hardcoded (estilo Valora: 'admin' | 'appraiser'); CASL.
**Justificativa**: Requisito explícito do stakeholder ("alto controle de granularidade de
acessos"); o portal recebe públicos distintos (representantes em onboarding vs time interno
gerindo produtos).
**Impacto**: Tabelas roles/permissions/user_roles/audit_logs; checagem em tRPC procedures e
Server Actions; sessão carrega permissões.

## 2026-08-09 — Imagens de produto: Cloudflare R2 com presigned URLs
**Decisão**: Upload direto do browser para R2 via presigned PUT (fluxo 2-step: presign → upload
→ confirm com validação HEAD antes do INSERT), keys namespaced por produto.
**Alternativas**: AWS S3 (egress pago), upload proxy pelo servidor (banda/latência).
**Justificativa**: Requisito do stakeholder (bucket Cloudflare); R2 sem egress fee; padrão
presigned já validado no projeto Valora (modules/storage).
**Impacto**: Env vars S3_ENDPOINT/S3_BUCKET/S3_ACCESS_KEY/S3_SECRET_KEY; CSP img-src ganha
domínio do R2; tabela product_images.

## 2026-08-09 — Sync ERP: fila assíncrona BullMQ + Redis, worker in-process
**Decisão**: Sincronização de produtos do ERP via BullMQ sobre Redis, com idempotência por
externalId, retry exponencial e DLQ; worker roda in-process no app Next (registrado via
instrumentation), com trigger por webhook do ERP + botão "Sincronizar agora" no admin.
**Alternativas**: Polling HTTP; webhook sem fila; sync manual + cron; pg-boss (fila no Postgres).
**Justificativa**: Resiliência (ERP fora do nosso controle), observabilidade de jobs, sem processo
extra para operar no MVP.
**Impacto**: Redis no docker-compose; env REDIS_URL; endpoint /api/webhooks/erp + /api/admin/sync.

## 2026-08-09 — API de produtos: tRPC interno + REST público, cache por revalidateTag
**Decisão**: Portal consome tRPC v11 (type-safe, mesmo repo); o site público consome os dados de
produto via Route Handlers REST no MESMO app (mesma origem, sem CORS), com unstable_cache +
revalidateTag("products") invalidado nas mutações e no sync ERP.
**Alternativas**: REST puro com OpenAPI; API NestJS dedicada; GraphQL; PostgREST.
**Justificativa**: Type-safety no portal sem boilerplate; site público mantém SSG/ISR com
invalidação sob demanda; requisito novo do stakeholder: "o site vai precisar ter comunicação
direta com as APIs para listagem de produtos".
**Impacto**: src/server/trpc (routers), src/app/api/products (REST público read-only); páginas de
catálogo passam a poder listar produtos do banco.

## 2026-08-09 — UI do portal: MUI com tema centralizado dark/light
**Decisão**: Portal usa Material UI (CSS variables theme, colorSchemes dark/light, toggle
persistido) com tokens da marca ROCO (neon cyan #3ec6f0 / amber #f5a33c) centralizados em um
único theme; convive com Tailwind v4 (site público permanece Tailwind/dark-only).
**Alternativas**: shadcn/ui + Tailwind (mais coeso com o site, menos componentes prontos de
data-grid/forms); Archicode Design System puro (dark-only, referência Valora).
**Justificativa**: Requisito explícito do stakeholder ("Use MUI para componentes, e conceba o
projeto com tema centralizado já com Darkmode/Light já na concepção"); MUI DataGrid acelera o
CRUD de produtos.
**Impacto**: Deps @mui/material + @mui/material-nextjs + @emotion; src/core/theme com o theme
único; portal isolado do CSS do site institucional.

## 2026-08-09 — Sessão JWT com revalidação de staleness (5min) e maxAge 8h
**Decisão**: Sessões Auth.js usam JWT com estratégia de revalidação: `maxAge` 8h, `UPDATE`
trigger a cada 5 min; usuário desativado derruba a sessão em ≤5min sem esperar expiração.
**Alternativas**: (a) database strategy (custo de query por request); (b) JWT 30d default
sem revalidação (sem revogação efetiva).
**Justificativa**: Pós-security-scan, garantir que acesso revogado (desativação, mudança de
role) valide e derrube a sessão rapidamente — essencial para representantes em onboarding.
**Impacto**: Callback `jwt()` valida `user.active` a cada 5min; `session` carrega roles/
permissions atualizados; tablela `users.active` booleano. Verifica staleness vs timestamp.

## 2026-08-09 — Next.js 16.0.3 → 16.3.0 (CVE RCE + middleware bypass)
**Decisão**: Atualizar Next.js de 16.0.3 para 16.3.0 por vulnerabilidades críticas: RCE de
código arbitrário + bypasses de middleware descobertos e patchados em versão posterior.
**Alternativas**: Pinnar 16.0.3 e monitorar CVE (risco operacional).
**Justificativa**: Segurança de produção; `npm audit --omit=dev` chegou a 0 vulns após atualização.
**Impacto**: Build continua passando; nenhuma breaking change API; docker-compose usa node:22-alpine.

## 2026-08-09 — Testes: Vitest 4 como runner oficial
**Decisão**: Vitest 4 como test runner padrão do projeto (substitui Jest/manual); 208 testes
configurados, 100% de cobertura da lógica pura (rbac, cnpj, slugify, job-id, db-error,
permissions, phone).
**Alternativas**: Jest (mais maduro, ecossistema; overhead de config), descentralizado (manual).
**Justificativa**: ESM/TypeScript nativo, rápido (Vite), setup mínimo; débito do MVP resolvido.
**Impacto**: Vitest 4 em devDependencies; scripts `npm run test`, `test:watch`, `test:coverage`;
alias `@/*` vivo em testes via stub de `server-only`.

## 2026-08-09 — Login tradicional (Credentials + bcrypt) ao lado do Google SSO
**Decisão**: Adicionar **método tradicional de login** (e-mail + senha) em paralelo ao Google SSO,
usando Auth.js v5 Credentials provider com hash bcrypt (bcryptjs 3, custo 12) armazenado em coluna
`users.passwordHash` (nullable — contas só-SSO não têm senha). Bootstrap de admin via `npm run db:seed`
usando env vars `PORTAL_ADMIN_EMAIL` e `PORTAL_ADMIN_PASSWORD` (mínimo 12 chars, sem padrão hardcoded).
**Alternativas**: (a) Só SSO (Google Workspace); (b) Magic link por e-mail; (c) Oauth terceiro (Microsoft/GitHub).
**Justificativa**: Acesso de usuários que não usam Google Workspace (ex.: parceiros); bootstrap de
admin sem depender de OAuth pré-configurado no GCP; bcryptjs puro JS evita binário nativo (argon2)
em alpine (docker); estratégia existing/non-existing genérica (sem revelar se e-mail existe).
**Impacto**: (1) Migration drizzle/0002: coluna `users.passwordHash` nullable. (2) UI nova em
`/portal/login`: card com campos e-mail/senha + divisor "ou" + botão Google; erro genérico
`?error=credentials` sem revelar se e-mail/senha inválidos. (3) Dicionários: `portal.login.{emailLabel,
passwordLabel,signInButton,orDivider,invalidCredentials}` pt/en. (4) `npm run db:seed` idempotente:
cria/atualiza hash de admin se envs definidas (segurança: rejeita senha <12 chars). (5) Scripts
`db:seed` e `db:import-catalog` migraram para `tsx` (devDependency) — Node 20 local sem `--experimental-strip-types`.
**Risco**: Com login por senha, rate limiting no endpoint de credenciais ficou URGENTE (brute force) —
já estava no backlog de segurança; recomendação: `@upstash/ratelimit` sobre Redis existente no login.

## 2026-08-10 — MUI unlayered: remoção do enableCssLayer
**Decisão**: Remover `enableCssLayer: true` do Emotion config em `src/core/theme/portal-providers.tsx`.
O MUI passa a usar CSS _unlayered_ (global scope) em vez de `@layer mui`, vencendo qualquer camada
do Tailwind por especificidade bruta (regra CSS padrão, não layer).
**Alternativas**: (a) Manter enableCssLayer e fixar ordem manualmente com statements @layer —
inviável, Tailwind v4 ainda consome statements @layer do developer no globals.css (não permite
reordenar); (b) manter layers e aceitar que inputs encolhem no dark → rejeitado (bug crítico).
**Justificativa**: A CSS layer _order_ é definida pela **primeira aparição no documento** (não por
declaração). Emotion (MUI) rodava primeiro em SSR → `@layer mui` era declarado antes das layers do
Tailwind (@theme/@base/@components/@utilities) → preflight (@layer base, zera padding/border) VENCIA
o MUI (especificidade global < layer local). Solução: remover `@layer` do MUI garante que CSS
unlayered vence qualquer layer, mantendo inputs/labels corretos em qualquer esquema de cores.
**Impacto**: (1) MUI CSS servido sem camadas — especificidade bruta, mas previne buracos de
especificidade. (2) Route groups isolam o escopo: (site) usa só Tailwind (layered), (internal) usa
MUI (unlayered) — nunca compartilham componentes. (3) Padrão para o projeto: quando misturar layer
e unlayered, usar route groups e garantir fronteiras lógicas. (4) Verificação realizada: inputs
aparecem corretamente, labels alinhados, light/dark mode consistente.

## 2026-08-10 — Boas-vindas como homepage do representante + padrão anti-Tooltip em disabled
**Decisão**: A página `/portal/boas-vindas` é a **homepage autêntica** do representante (role
`representative` sem `staff`). Rota `/portal` redireciona para `/portal/boas-vindas`. A página
renderiza welcome-hero (copy ROCO oficial, 34 chaves i18n pt/en), seções de atalhos e materiais
"Em breve" visíveis como **Chip** com label "Em breve no portal" (não Tooltip em Button disabled).
**Alternativas**: (a) Usar Tooltip em Button disabled (padrão MUI) — causa hydration mismatch em
SSR (clone do filho diverge); (b) Button disabled sem rótulo — UX ruim, não evidente por quê
desabilitado (especialmente em touch).
**Justificativa**: **Padrão descoberto**: Tooltip renderiza um Popper que clona o filho para
medir/posicionar → em SSR, o cloneElement pode divergir do original (ex.: aria-describedby).
Mesmo sem style inline, a reação do React é hydration mismatch. Para elementos disabled em árvore
SSR, usar Chip ou texto visível em vez de Tooltip. Chip tem semântica melhor (affordance clara,
touch-friendly).
**Impacto**: (1) Componentes: `src/modules/portal/components/welcome/{welcome-hero,welcome-section-card,
welcome-dw-system-card,welcome-closing,onboarding-status-alert}.tsx` em `(internal)/portal/boas-vindas/page.tsx`.
(2) Copy em portal.welcome (pt/en). (3) CTA catálogo baixa `/downloads/catalogo-roco-2026.pdf`
(hoje placeholder). (4) Materiais sem asset (contactos, política, logística, vídeo DW) com Chip
visível (não Tooltip). (5) **Padrão de projeto**: nunca Tooltip em elemento disabled em SSR; usar
Chip, Badge ou texto inline.

## 2026-08-11 — Canal público de aquisição de representantes (pré-cadastro no site, CNPJ obrigatório)
**Decisão**: O cadastro inicial do representante se dá pelo SITE PÚBLICO em `/{locale}/representantes`
(nav "Força de Vendas" reativada — item já existia estacionado com `hidden: true` e ícone `sales`).
O pré-cadastro exige **CNPJ obrigatório e válido** + dados principais (nome, e-mail, telefone, razão
social, senha) e cria `user` (bcrypt 12) + `representatives` já em **status `submitted`** — direto na
fila de aprovação do admin (`/portal/representantes`, fluxo de review existente, que concede a role).
O **primeiro acesso pós-aprovação** completa o restante: wizard em "modo conclusão" (território +
documentos) via nova mutation `completeProfile` (só status `approved`; presign/confirm de documentos
liberados para `approved` — `DOCUMENT_STATUSES`). CNPJ/razão social ficam imutáveis pós-aprovação.
**Alternativas**: (a) manter onboarding só pós-login (fluxo original draft→submit→review) — não
atende "cadastro inicial pelo site"; (b) aprovar só após perfil completo — atrasa a esteira comercial;
(c) convite por e-mail/WhatsApp — sem infra de e-mail no MVP.
**Justificativa**: Requisito do stakeholder: canal padrão de cadastro acessível pelo site, com CNPJ
obrigatório e aprovação da administração; o resto preenchido no primeiro acesso. Senha no form é o
único método de login funcional hoje (Google OAuth ainda sem credentials); SSO Google passa a
funcionar automaticamente com o mesmo e-mail quando configurado.
**Impacto**: (1) Rota pública `POST /api/representatives/register`: rate limit 5/10min por IP +
30/5min global, honeypot (`website`, sucesso silencioso), dedupe e-mail (409 `email_exists`) e CNPJ
(409 `cnpj_exists` — enumeração aceita como trade-off de UX, mitigada por rate limit), transação
user+representative+audit (`representatives.register`, ator = próprio usuário, IP registrado).
(2) Schema zod em `src/server/lib/representative-register.ts` (puro, testável — 10 testes novos,
236 total). (3) `formatPhoneBR`/`isValidPhoneBR` movidos para `src/shared/lib/phone.ts` (site +
portal; portal re-exporta). (4) Estilos de input neon ganharam alias `.form-neon` no globals.css
(antes presos a `.mautic-form-wrap`). (5) Novo módulo `src/modules/representatives/` (form client +
tipos de dicionário); página com glows dual-tone (sem arte nova). (6) Dicionários: namespace raiz
`representatives` (~35 chaves), `portal.onboarding.completion`, `portal.login.registerPrompt/Link`;
sitemap + `resolveDestination("#representantes")`. (7) Wizard: `ProfileCompletion` quando
`approved && !region`; alerta de boas-vindas convida a completar o cadastro no mesmo caso.

## 2026-08-11 — Site institucional completo inspirado na IA da WEG (retirada da landing "Em breve")
**Decisão**: A home (`/{locale}`) deixa de ser a página de espera (`ComingSoonHero`) e passa a ser uma home de site de marketing completo, com organização de informação (IA) inspirada em https://www.weg.net (nav já existente + hero cinematográfico + bloco institucional "Quem é a ROCO" + vitrine de categorias reais do catálogo + vitrine de produtos em destaque + CTA "Portal ROCO" + rodapé completo), mantendo a identidade visual ROCO (dark industrial, neon dual-tone cyan/amber, Inter/Poppins). `ComingSoonHero`/`modules/landing` são retirados de uso (removidos do roteamento; histórico preservado no git).
**Alternativas**: (a) manter a landing "Em breve" e só adicionar `/produtos` (não atende ao pedido do stakeholder de "atualizar a estrutura... usando a WEG de referência"); (b) clonar a WEG 1:1 (fora de escopo — WEG é multinacional com CMS de notícias/RI/carreiras que a ROCO não tem).
**Justificativa**: Pedido explícito do stakeholder; a WEG referencia um padrão de IA testado (hero → institucional → soluções por segmento → produtos em destaque → CTA → rodapé) que se adapta bem ao catálogo real já existente (10 categorias, 737 produtos).
**Impacto**: `src/app/[locale]/(site)/page.tsx` passa a compor `src/modules/home/components/*`; chave de dicionário `comingSoon` renomeada para `home` (árvore pt/en reestruturada); `SiteHeader` ganha variante para páginas sem hero de fundo (fundo sólido no scroll) — usada pelas novas páginas.

## 2026-08-11 — Nova rota `/produtos` (listagem + detalhe) distinta de `/catalogo` (PDF)
**Decisão**: Criar `/{locale}/produtos` (listagem, grid + busca + filtro por categoria + paginação, consumindo o catálogo real via `/api/products`) e `/{locale}/produtos/[slug]` (detalhe), em `src/modules/products/`. A rota `/{locale}/catalogo` (form Mautic + download do PDF) é mantida sem alterações — propósito distinto (geração de lead). O placeholder `#produtos` em `resolveDestination()` passa a apontar para `/{locale}/produtos` por padrão (em vez de `siteLinks.products` vazio).
**Alternativas**: (a) reaproveitar `/catalogo` para a listagem — colidiria com o fluxo de captura de lead já existente e mudaria seu propósito; (b) `/produtos` como alias de `/catalogo`.
**Justificativa**: Pedido explícito ("criar a página de listagem de produtos com base no que já temos cadastrado na API"); a API pública já suporta paginação/busca/filtro por categoria (`getPublicProductList`).
**Impacto**: `src/core/config/site.ts` ganha `PRODUCTS_SEGMENT`/`productsPath()`; `sitemap.ts` ganha `/produtos` e, por enquanto, sem entradas por produto individual (catálogo muda com frequência — ver próxima decisão); nav "Portal ROCO" inalterada.

## 2026-08-11 — Páginas de produto renderizam dinamicamente (sem `generateStaticParams` para `[slug]`)
**Decisão**: `/produtos` e `/produtos/[slug]` NÃO usam `generateStaticParams` para o catálogo (só o segmento `[locale]`, quando aplicável, sem tocar banco). As páginas renderizam por requisição, usando funções já envolvidas em `unstable_cache` (tag `"products"`, revalidate 300s, invalidada por `revalidateTag` nas mutações do admin/sync ERP).
**Alternativas**: (a) `generateStaticParams` completo (locale × slug) — exigiria `DATABASE_URL` disponível durante `docker build`/`next build`, o que contraria o padrão do projeto de tratar segredos de runtime como runtime-only (nunca no build da imagem) e infla o tempo de build para 737+ produtos × 2 idiomas; (b) ISR com `generateStaticParams` parcial (top N produtos) — complexidade extra sem ganho real, já que `unstable_cache` entrega o mesmo benefício de cache com invalidação sob demanda.
**Justificativa**: Consistência com o padrão já estabelecido para `/api/products` (cache por tag, não por build); evita acoplar o build da imagem Docker ao Postgres.
**Impacto**: Página de produto é SSR cacheado (não SSG); primeira visita após deploy/rebuild ainda é rápida (cache compartilhado entre requisições via `unstable_cache`). **Desvio registrado** da regra geral "toda página em `[locale]/` exporta `generateStaticParams`" (CLAUDE.md) — aplicável apenas às rotas cujo conteúdo vem do Postgres.

## 2026-08-11 — Rodapé institucional (`SiteFooter`) para todo o grupo `(site)`
**Decisão**: Criar `src/shared/components/footer/site-footer.tsx`, renderizado no layout de `(site)` (todas as páginas públicas: home, `/produtos`, `/produtos/[slug]`, `/catalogo`, `/representantes`). Estrutura inspirada na WEG (colunas de links, redes sociais, selo de copyright) mas com o sitemap real da ROCO (sem colunas fictícias como "Investidores"/"Ética" que a WEG tem e a ROCO não).
**Alternativas**: manter sem rodapé (estado atual) — inconsistente com "site robusto".
**Justificativa**: Pedido do stakeholder; toda página do site carecia de rodapé até aqui.
**Impacto**: `src/i18n/dictionaries/{pt,en}.json` namespace `footer` expandido (era só `rights`); `(site)/layout.tsx` passa a renderizar `<SiteFooter>`.

## 2026-08-11 — Conteúdo institucional só com dados reais (sem estatísticas/notícias fabricadas)
**Decisão**: A seção institucional da nova home usa apenas fatos verificáveis: dados do próprio catálogo (contagem real de produtos/categorias publicados) e informação pública da ROCO levantada pelo `researcher` (site oficial, redes sociais). NÃO replicamos os blocos "Notícias" e "Newsletter" da WEG (exigiriam CMS/E-mail marketing inexistentes) nem números fictícios de colaboradores/engenheiros como a WEG exibe.
**Alternativas**: inventar números "de efeito" (rejeitado — falso, risco de CDC/propaganda enganosa); replicar 1:1 a seção de notícias da WEG usando dados mockados (rejeitado — mockar conteúdo institucional é enganoso e vira débito técnico).
**Justificativa**: Compliance (CDC/LGPD) citado no papel do `copywriter`; a ROCO não tem CMS de notícias nem newsletter integrada hoje.
**Impacto**: Home mostra "vitrine de categorias" e "produtos em destaque" citando números reais (ex.: "X produtos em N categorias", carregado do banco); seções "Notícias"/"Newsletter" ficam no backlog pós-MVP (registrar em progress.md) até existir fonte de conteúdo real.

## 2026-08-11 — `next/image` remoto para fotos de produto no site público (R2)
**Decisão**: `next.config.ts` ganha `images.remotePatterns` apontando para o host de `R2_PUBLIC_URL` (mesma origem já liberada no `img-src` da CSP). `Dockerfile`/`docker-build.cmd` passam a aceitar `R2_PUBLIC_URL` como build-arg (necessário porque `next build` resolve `images.remotePatterns` e `headers()` em build-time).
**Alternativas**: continuar usando `<img>` cru nas páginas novas (mais simples, mas contraria a regra "imagens sempre via next/image" e perde otimização/lazy-loading no site público, que é indexado publicamente — diferente do portal interno, onde isso já é um débito técnico conhecido).
**Justificativa**: `/produtos` e `/produtos/[slug]` exibem fotos reais dos produtos (quando existentes) vindas do R2; sem `remotePatterns` o otimizador do Next rejeita a URL.
**Impacto**: Build da imagem Docker precisa do build-arg `R2_PUBLIC_URL` a partir de agora para exibir fotos reais localmente; sem ele, as páginas caem no estado "sem foto" (placeholder), sem quebrar.

## 2026-08-11 — Política de publicação do catálogo: importador nasce `published=false`; ambiente local publicado em massa via SQL para demonstração
**Decisão**: O importador de catálogo (`npm run db:import-catalog`) mantém `published=false` por padrão — comportamento original, por design (curadoria manual do admin em `/admin/produtos` antes de cada produto ir ao ar no site público). Para o ambiente LOCAL de desenvolvimento/demonstração — onde só 5 dos 737 produtos importados estavam `published=true`, fazendo a nova página `/produtos` mostrar um catálogo quase vazio — foi executado manualmente `UPDATE products SET published = true` direto no Postgres local (732 linhas afetadas; 737/737 produtos publicados, 16 categorias ativas). Essa é uma mudança SÓ DE DADOS no ambiente local (volume Docker `roco_postgres_data`), não uma mudança de código, schema ou do comportamento do importador.
**Alternativas**: (a) manter só os produtos já publicados manualmente e aceitar uma listagem quase vazia até o admin publicar item a item — inviável para validar/demonstrar a feature de listagem pública; (b) mudar o IMPORTADOR para `published=true` por padrão — mudaria o comportamento também em produção, onde cada novo produto sincronizado do ERP iria direto ao ar sem revisão (risco: produto sem foto, descrição incompleta, preço desatualizado exposto publicamente sem curadoria).
**Justificativa**: A feature de listagem pública (`/produtos`) precisa de dados reais para ser útil/testável localmente; a curadoria admin-driven continua sendo o modelo correto para produção. A decisão de PRODUÇÃO permanece em aberto — ver pendência abaixo.
**Impacto**: Ambiente local reflete o catálogo completo (737 produtos publicados, 16 categorias). **Pendência para o stakeholder decidir antes do deploy em produção**: (1) manter `published=false` por padrão no importador, publicando em produção via curadoria do admin (item a item ou em lote deliberado); ou (2) mudar o importador para publicar por padrão também em produção, aceitando o catálogo do ERP como fonte de verdade sem revisão prévia individual. Até essa decisão, `npm run db:import-catalog` em qualquer ambiente (inclusive produção) continua respeitando `published=false` por padrão — o UPDATE em massa de hoje foi um ato manual pontual no banco local, não uma mudança de código.

## 2026-08-12 — Hero com vídeo institucional (YouTube nocookie) + nav uniforme sem ícones (padrão WEG)
**Decisão**: (1) A primeira dobra da home passa a usar o **vídeo institucional da ROCO**
(https://www.youtube.com/watch?v=rqn-okkh0ww) como fundo full-bleed em cover, via embed
`youtube-nocookie.com` (autoplay mudo, loop, sem controles, `playsinline`, `pointer-events: none`),
com pôster (`hero-stage.jpg` esmaecido) atrás e conteúdo vivo CENTRALIZADO (eyebrow + headline +
parágrafo + 2 CTAs `.btn-neon`) — um único layout para todos os breakpoints, padrão WEG. Os hotspots
sobre os botões "assados" no render (`CtaHotspot` + `POS` medidos do .psd) foram aposentados.
(2) A CSP ganha `frame-src https://www.youtube-nocookie.com` — enquadrar ≠ executar script na nossa
origem; `script-src 'self'` segue intacto (garantia pós-ClickFix). (3) Os itens da nav perdem os
ícones lucide (PhoneCall/Headset/Package) e os text-glows: rótulos uniformes em caixa alta, tracking
constante, todos brancos; o único diferencial do item ativo é o tom ciano da marca.
**Alternativas**: (a) MP4 self-hosted em `public/videos/` — preferível a prazo (sem terceiro, sem
tracking), mas o arquivo não existe no repo e baixar do YouTube viola o ToS mesmo sendo dono do
conteúdo; pedido do stakeholder foi explícito: "por hora vamos usar o vídeo institucional" via
YouTube. (b) embed `youtube.com` padrão — mais cookies/tracking que o modo privacidade-avançada.
(c) manter o render estático — não atende "bem parecida com a da WEG". (d) manter ícones na nav —
stakeholder reportou desalinhamento por conta deles ("hoje estão desalinhados por conta dos ícones").
**Justificativa**: Pedido explícito do stakeholder (2026-08-12): "primeira seção bem parecida com a
da WEG… vamos usar o vídeo institucional… site altamente harmônico… mesmas configurações para os
itens do menu". O embed nocookie minimiza tracking (LGPD) e mantém a CSP de script intocada.
**Impacto**: `home-hero.tsx` reescrito (um layout, CTAs reais); `hero-layout.ts` só com as variants
de animação; `cta-hotspot.tsx`, `.hero-board` e `.icon-glow-*` removidos (histórico no git);
`navLabelClass` uniformizada (testes atualizados); `next.config.ts` frame-src. **Follow-ups**:
substituir o embed por MP4 self-hosted quando o stakeholder fornecer o arquivo (remove o terceiro da
CSP e o playerzinho do YouTube em conexões lentas); avaliar `prefers-reduced-motion` (pôster já cobre
autoplay bloqueado). O campo `icon` segue nos dicionários/`NavLink` (ignorado) para não quebrar copy.

## 2026-08-23 — Vitrine de categorias da home fiel ao PSD (6 macro-famílias com arte extraída do composite)
**Decisão**: A vitrine de categorias da home deixa de ser um grid data-driven das 16 categorias de
topo do ERP (ícones lucide genéricos) e passa a reproduzir o design do PSD
`docs/Layout pag Produtos_OK_01.psd`: 6 cards verticais (aspect ~45:82) com moldura neon em
gradiente ciano→âmbar (`.card-neon` no globals.css, `color-mix` sobre os tokens da marca), arte
line-art neon de produto no miolo e rótulo vivo em caixa alta (`.card-neon-label`). As artes foram
RECORTADAS do composite achatado do PSD (a cena é um render 3D em camada única — ilustrações não
separáveis, mesmo caso do hero de 2026-07-13): medição das molduras por perfil de luminância
(tubos = runs contínuos verticais; molduras têm linha dupla em algumas bordas e leve perspectiva),
recorte do interior SEM a moldura e patch do rótulo assado (faixa limpa do próprio interior com
feather) → 6 JPEGs q90 (~400×770, 37–77 KB) em `public/images/home/categorias/`. Os 6 cards são
MACRO-FAMÍLIAS de marketing (Hidrossanitários, Hidráulica, Reparos, Conexões, Gás, Flexíveis) — não
categorias do ERP; o mapa card→destino vive nos dicionários (`home.categories.items[].href`):
conexões/gás/flexíveis têm categoria exata (39/130/83 produtos), hidrossanitários→caixa-acoplada
(43, a arte É a válvula de caixa acoplada), hidráulica→hidro-latao (31), reparos→`?search=reparo`
(173, cobre mvs-reparo + outros-reparo; `search=` é o parâmetro real da listagem). Helper puro
`resolveCategoryCardHref` (`src/modules/home/lib/category-cards.ts`, 6 testes) valida `?category=`
contra os slugs reais e degrada para `/produtos` se a categoria sumir do catálogo.
**Alternativas**: (a) manter grid data-driven e só embelezar — não atende "fiel ao PSD" (pedido
explícito do stakeholder 2026-08-23); (b) usar o card inteiro assado (com moldura e rótulo) como
imagem — rótulo PT assado quebraria o EN e a moldura raster não teria hover/estados; (c) recriar as
ilustrações em SVG — infiel ao render 3D com glow.
**Impacto**: `home-categories.tsx` reescrito (sem lucide/PublicCategory; prop nova `categorySlugs`);
página home passa `categoryList.map(c => c.slug)`; dicionários +24 chaves por locale
(`home.categories.items`). As 16 categorias reais continuam expostas no filtro de `/produtos`.
Se o catálogo ganhar novas famílias com arte no PSD, extrair novo asset e adicionar item no
dicionário (pipeline documentado no script da sessão; ver activeContext).

## 2026-08-23 — Selo GPTW oficial no rodapé (arte licenciada com vigência)
**Decisão**: O badge textual de certificação no rodapé (Award + texto, 2026-08-12) é substituído
pela ARTE OFICIAL do selo GPTW fornecida pelo stakeholder ("Certificada FEV 2026 – FEV 2027,
Brasil"): fundo claro removido por flood-fill a partir das bordas (tolerância 30 sobre a cor dos
cantos) → PNG transparente aparado (382×640, ~113 KB) em
`public/images/certifications/gptw-certificada-2026-2027.png`; original de referência preservado em
`docs/selo-gptw-fev2026-fev2027.jpeg`. O rodapé renderiza o selo via `next/image` (h-16) dentro do
card glassy existente, com label + vigência ao lado; itens de `footer.certifications.items` sem
`image` caem no ícone Award (fallback preservado para selos futuros sem arte).
**Alternativas**: (a) JPEG original com fundo claro — retângulo branco destoante no rodapé dark;
(b) tile branco atrás do selo — mais "seguro" de brand guideline, porém visualmente pesado no tema
neon; o selo colorido sobre o card glassy mantém contraste (topo vermelho + texto branco legíveis).
**Impacto**: Risco de compliance CDC do claim GPTW RESOLVIDO (prova com vigência); nome do arquivo
carrega a vigência para forçar revisão na renovação (fev/2027 — substituir asset + notas dos
dicionários). Dicionários: `note` ganha vigência, campos novos `image`/`alt` por locale.

## 2026-08-23 — Carga inicial de imagens de produto: script batch 100% compatível com o fluxo do portal
**Decisão**: A primeira carga das fotos de produto (`docs/PRODUTOS/`, ~745 imagens nomeadas por SKU,
não versionadas) sobe por um script batch novo — `npm run db:import-images`
(`src/db/import/import-product-images.ts`, padrão do `import-catalog`: fora do bundler, clients
Drizzle/S3 próprios, carrega `.env.local`/`.env` sozinho) — que reproduz EXATAMENTE o contrato do
fluxo presign/confirm do portal: chave `products/{sku}/{uuid}.{ext}` (mesma validação de prefixo do
`confirmImageUpload`), INSERT em `product_images` com contentType permitido (png/jpg/webp), teto de
10MB, `altPt`/`altEn` = nome do produto e `sortOrder` da galeria. Assim o time gerencia
(lista/adiciona/substitui/exclui) as imagens seed pelo portal como qualquer upload manual.
Matching: exato por stem === sku + fallback por prefixo numérico (≥3 dígitos) para variantes com
sufixo (`1122_v2`, `1263_01`, ...), que entram como imagens secundárias (arquivo exato = sortOrder 0,
variantes em ordem alfabética). Idempotente por (produto, filename) — re-execução não duplica nem
sobrescreve curadoria posterior do time. Dry-run: 613 imagens → 593 produtos (19 variantes);
132 arquivos sem produto no catálogo atual (faixas 1906–1919, 2237–2280, 3068–3179 ausentes do
import de 2026-08) + 11 com nome livre (BLISTER, CAIXA, Cunha_*, ...) para mapear manualmente.
**Alternativas**: (a) subir via UI do portal (593 produtos × presign manual — inviável); (b) INSERT
com chave própria (ex.: `seed/{sku}.png`) — quebraria a validação de prefixo do confirm e a
exclusão/substituição pelo portal; (c) exigir mapeamento manual dos 132 não casados antes da carga —
atrasa o go-live do acervo; ficam para segunda rodada.
**Impacto**: Comando novo `db:import-images` (package.json); envs R2 reais em `.env.local`/`.env`
(gitignored — bucket `roco-test`). **BLOQUEIO no ato**: as credenciais fornecidas autenticam mas
retornam 403 AccessDenied em TODAS as operações (put/head/list/listBuckets, endpoints padrão e EU) —
token da API R2 sem permissão "Object Read & Write" no bucket, escopo em outro bucket, ou bucket
inexistente. Aguardando correção do token pelo stakeholder; o script roda com um comando depois.
**Pendências ligadas**: `R2_PUBLIC_URL` (habilitar acesso público r2.dev ou domínio custom no
bucket) para o SITE exibir as fotos — entra na CSP `img-src` e no `images.remotePatterns`
(build-arg do Docker); sem ela as páginas caem no placeholder "sem foto" por design.

## 2026-08-23 — Hero slideshow admin (slides configuráveis no /portal/hero)
**Decisão**: A 1ª seção do site sai do hero hard-coded e vira uma coleção
ordenada de slides, cada um com mídia (YouTube OU upload para R2), copy
bilíngue (PT/EN), CTAs, janela de loop opcional, auto-advance opcional,
muted obrigatório para autoplay, agendamento (starts_at/ends_at) e ordem
configurável — gerenciada pelo admin do portal em `/{locale}/portal/hero`.
**Alternativas**: (a) continuar hard-coded no componente (vai contra o
pedido explícito do stakeholder de "configurável por marketing"); (b) usar
JSON estático em `public/config` (só devs editam, sem curadoria); (c)
Contentful/Sanity externo (overkill para 1 seção + acoplamento SaaS).
**Justificativa**: O stakeholder pediu explicitamente "quantos slides for
possível / aceitável" e "configurar até em que parte o vídeo ficará em loop".
A solução precisa de (1) banco (persistência), (2) admin (UX de edição) e
(3) cache (perf). Uma tabela dedicada `hero_slides` cobre os três com
~30 colunas e cache tag "hero" revalidada por mutação.
**Impacto**: Tabela `hero_slides` (migration 0003) + tabela genérica
`site_settings` (migration 0004, abriga `catalog.pdf-url` e futuras
configurações). tRPC `heroSlides` (list/create/update/reorder/delete/presign/
confirm). Admin `/portal/hero` com reorder + dialog tabs. Refatoração do
`home-hero.tsx` para usar `getCachedActiveHeroSlides(locale)` + novo
`HeroSlider` (auto-advance + crossfade + pause-on-hover + indicadores).
`/catalogo` virou direct download (lê `getCatalogPdfUrl()` com fallback DB→env→constante).

## 2026-08-23 — Mautic sai, RD Station entra
**Decisão**: Tracking de marketing migrado do Mautic (que ficou self-hosted
após o incidente ClickFix em 2026-07) para o RD Station, plataforma
anterior que o stakeholder está voltando a usar. Stub desativado por
padrão (`NEXT_PUBLIC_RDSTATION_TRACKING_ENABLED=false`); liga via env quando
as URLs/IDs do RD forem fornecidos.
**Alternativas**: (a) manter Mautic (cripto-vendor sem auditoria recente);
(b) Google Analytics 4 (grátis, mas sem lead scoring integrado); (c) sem
tracking até o jurídico aprovar base legal (perde a atribuição de lead).
**Justificativa**: O stakeholder decidiu voltar ao RD Station em 2026-08-23;
o Mautic foi o plano B técnico após o ClickFix e não tem mais razão de ser.
O RD Station carrega de `/vendor/rdstation.js` self-hosted (mesmo padrão
do antigo `mtc-tracking.js`), mantendo `script-src 'self'` intacto.
**Impacto**: 11 arquivos removidos (componentes Mautic + scripts + helpers
de form/SDK). `next.config.ts` tira `mautic.roco.com.br` de todas as
diretivas CSP (mantém `youtube-nocookie.com` porque o admin pode criar
slide YouTube no carrossel). Stub `RdStationTracking` + flag
`NEXT_PUBLIC_RDSTATION_TRACKING_ENABLED`. Items "contato" da nav viraram
links para `/contato` (página a criar). Banner LGPD stub
(`ConsentBanner` + flag `NEXT_PUBLIC_CONSENT_ENABLED`).

## 2026-08-23 — Sidebar colapsável do portal (persistido por usuário)
**Decisão**: Drawer lateral do `/portal/*` ganha botão de recolher/expandir
no AppBar (só visível em md+; mobile segue com hambúrguer). Estado
persistido por usuário em `localStorage` (`portal_sidebar_collapsed`),
sobrevive a refresh e troca de aba. Largura: 260px expandido, 72px
recolhido.
**Alternativas**: (a) sempre expandido (não atende ao pedido de "menu
lateral colapsável"); (b) collapsed-by-default (atrapalha quem usa 1
item só); (c) per-session em cookie (sobrevive mas exige SSR). Decidi
localStorage: UX consistente entre sessões e SSR-safe via lazy
`useState(() => …)` que evita hydration mismatch e o flash do drawer
expandido.
**Impacto**: `src/modules/portal/components/portal-shell.tsx` ganha estado
+ efeito de persistência. Constantes `DRAWER_COLLAPSED_WIDTH=72` e
`SIDEBAR_COLLAPSE_STORAGE_KEY`. Inicialização lazy em `useState(() => …)`
para cumprir `react-hooks/set-state-in-effect`. Chevron toggle via MUI
`Tooltip` no AppBar (`xs:hidden md:inline-flex`).

## 2026-08-23 — Hardening de segurança (rate-limit fail-closed + proxy.ts exact-match)
**Decisão**: Dois ajustes cirúrgicos em pontos que viraram incidente real
no checklist de 2026-08-12: (1) `checkRateLimit` ganha flag `productionSafe`
nas `RateLimitOptions`; quando `true`, sem Redis o request é NEGADO
(503) em vez de liberado — a escolha de disponibilidade do fail-open
continua válida para `products.list` e `presignImageUpload`, mas rotas de
auth (login/register/webhook) DEVEM passar `productionSafe: true`; (2) `proxy.ts`
troca `pathname.includes("/api")` (substring match, abria buraco para qualquer
path futuro como `/portal/api-docs`) por `pathname.split("/")[1] === "api"`
(match exato de segmento).
**Alternativas**: (a) exigir Redis em produção via guard de boot (fail
loud, mas exige Redis disponível antes do primeiro deploy); (b) Circuit
Breaker que libera quando Redis recupera (overhead, 2 endpoints com
auth não justifica); (c) para o proxy: lista de allowlist de paths
explícita (menos robusto que match de segmento — esquece um e cria
o mesmo buraco).
**Justificativa**: Trade-off explícito disponibilidade vs segurança.
Auth routes NUNCA podem operar sem rate-limit em produção; rota de
produto pode tolerar 5min sem proteção durante deploy. O bug do
proxy é latente (nenhum path bate hoje, mas a primeira página
`/portal/api-docs` nasceria pública silenciosamente).
**Impacto**: `src/server/lib/rate-limit.ts` (assinatura nova, 3 callers
afetados — auth/register/webhook precisam passar `productionSafe: true`
em um commit de hardening de chamadas; este fica aberto como follow-up).
`proxy.ts` linha do gate de sessão. Não muda CSP nem auth.

## 2026-08-23 — Tabela `site_settings` (configurações genéricas chave-valor)
**Decisão**: Tabela `site_settings(key, value jsonb, type, description,
is_public, updated_by, updated_at)` para configurações 1-por-site que
não cabem em env (editáveis pelo admin sem deploy). Primeira chave
usada: `catalog.pdf-url` — o link do PDF de catálogo exibido na landing
`/catalogo`, hoje em `NEXT_PUBLIC_CATALOG_PDF_URL`. O getter
`getCatalogPdfUrl()` lê em camadas: DB → env → constante.
**Alternativas**: (a) colunas dedicadas em `hero_slides` ou nova tabela
por config (inviável para N configs futuras); (b) JSON estático em
`public/config` (só devs editam); (c) feature flags no Redis
(acoplamento operacional desnecessário para um link de PDF).
**Justificativa**: O stakeholder pediu "link configurável pelo admin tb"
para o botão de catálogo. Padrão 1-por-site com `jsonb` cobre o caso
atual (string) e abre para tipos futuros (number, boolean, json) sem
migrations. `is_public = true` é o filtro de UI (admin só expõe chaves
públicas); flags internas continuam por env.
**Impacto**: Migration 0004 + tRPC `siteSettings` (list/set) + helper
`getCachedReadSetting(key)` (cache tag "site-settings", 60s).

## 2026-08-24 — Upload de mídia do hero (sem digitar chaves R2 à mão)
**Decisão**: Trocar os campos de texto cru onde o admin digitava a `r2Key`/`r2PosterKey` do slide
do hero à mão (`src/modules/portal/components/hero/hero-form-dialog.tsx`) por um componente de
upload genérico e reutilizável (`PortalFileUploader`, em `src/modules/portal/components/shared/`)
com seleção de arquivo, barra de progresso e preview — nunca expondo a chave do bucket ao usuário.
Corrigido também um bug real descoberto no backend: `presignUpload`/`confirmUpload` em
`src/server/trpc/routers/hero-slides.ts` só aceitavam tipos de vídeo (`ALLOWED_VIDEO_TYPES`)
mesmo quando o upload era do campo de **pôster** (que deveria aceitar imagem) — passam a existir
`ALLOWED_POSTER_TYPES`/`MAX_POSTER_BYTES` distintos de `ALLOWED_VIDEO_TYPES`/`MAX_VIDEO_BYTES`,
com o limite de tamanho aplicado conforme o tipo do campo (`poster: boolean` no input).
**Alternativas**: (a) manter o `<TextField>` cru — rejeitado, é exatamente a dor relatada pelo
stakeholder ("ninguém vai conhecer a estrutura do bucket"); (b) aceitar qualquer `contentType` sem
diferenciar vídeo de pôster — rejeitado, mantinha o bug de validação e abria a porta para upload
de tipo errado.
**Justificativa**: Pedido explícito do stakeholder.
**Impacto**: Novo componente compartilhado `PortalFileUploader` (usado também pelos materiais do
representante, ver Entrada 2, e pelo campo `uploadFileDirect` de `src/modules/portal/lib/upload-file.ts`
ganha suporte a progresso via XHR). `hero-slides.ts` ganha `ALLOWED_POSTER_TYPES`/`MAX_POSTER_BYTES`.
Nenhuma migration nova.

## 2026-08-24 — Materiais dinâmicos para representantes (linha do tempo, upload obrigatório)
**Decisão**: Nova tabela `materials` (migration `drizzle/0006_materials.sql`, schema
`src/db/schema/materials.ts`) para os materiais de apoio compartilhados com representantes. Campos:
título/descrição bilíngue (pt/en), categoria (texto livre orientado por opções sugeridas no
dicionário: política comercial, logística, contatos, treinamento, outro), `r2Key` **NOT NULL**
(upload é obrigatório — nunca se aceita URL externa colada), `published`/`publishedAt` (a ordenação
do feed é por `publishedAt DESC` — a "lógica de linha do tempo" pedida pelo stakeholder), autoria e
timestamps. Os arquivos são armazenados como **privados** (URL de leitura via
`getPresignedDownloadUrl`, gerada sob demanda a cada consulta — mesmo padrão já usado para os
documentos de onboarding de representante desde 2026-08-09), diferente do `R2_PUBLIC_URL` usado para
produtos/hero: material de vendas não deve ficar publicamente indexável/acessível sem login. CRUD
administrativo em nova rota `/portal/materiais` (permissões novas `materials:{create,read,update,delete}`
no seed), com o item de navegação "Materiais" liberado só para quem tem `materials:create` — assim o
representante (que ganha `materials:read` para poder consultar o feed) nunca cai na tela de CRUD
administrativa. O feed somente-leitura do representante fica embutido na página já existente
`/portal/boas-vindas` (novo componente `WelcomeMaterialsFeed`), **substituindo** os 4 cards estáticos
com CTA desabilitado "Em breve" que existiam ali para Contatos, Política Comercial, Logística e
Biblioteca de vídeos (`welcome.contacts`/`welcome.commercialPolicy`/`welcome.logistics`/`welcome.library`
saem do dicionário — eram promessas sem asset real), e removendo também o botão de CTA (igualmente
desabilitado) do card do Sistema DW — o vídeo do Sistema DW passa a ser só mais um item publicável
no feed de materiais, como qualquer outro. O card "Conheça a ROCO" (`welcome.about`, sem CTA) e o
card do Catálogo (`welcome.catalog`, que já baixa um PDF real de `public/downloads/`) NÃO são
tocados — não são "materiais sem asset", continuam como estavam.
**Alternativas**: (a) permitir colar uma URL externa em vez de upload — **rejeitado explicitamente
pelo stakeholder** ("tudo que é compartilhado com o representante deve ser upado"); (b) segmentar
materiais por representante individual (targeting) — fora do escopo pedido (o pedido é broadcast
para todos os representantes cadastrados); (c) reaproveitar o `R2_PUBLIC_URL` (mesmo padrão de
produtos/hero) — rejeitado, material comercial não deveria ficar acessível publicamente sem login.
**Justificativa**: Pedido explícito do stakeholder.
**Impacto**: Migration `0006_materials.sql` (primeira migration desde a `0005`); router tRPC novo
`src/server/trpc/routers/materials.ts`; `seed.ts` ganha as 4 permissões novas + `representative`
ganha `materials:read` + `sales_manager` ganha `materials:{create,read,update}` (mesma régua já
aplicada a `hero_slides` — sem delete); `nav-items.ts` e `portal-shell.tsx` (`PortalNavKey`) ganham
a chave `materials`; a página de boas-vindas perde 4 seções hardcoded. **Nota operacional**: como o
seed não roda automaticamente no boot (só migrations rodam via `scripts/migrate.mjs`), depois do
deploy é preciso rodar `npm run db:seed` (ou `npm run db:bootstrap-producao -- --so=seed`) em cada
ambiente (hoje `roco-test`; no futuro produção) para as novas permissões existirem de fato.

## 2026-08-24 — Perfis e permissões dinâmicos (roles editáveis, catálogo de permissões continua seed)
**Decisão**: O catálogo de PERMISSÕES (pares `resource:action`, tabela `permissions`) **continua
seed/código** — cada permissão corresponde a uma checagem `permissionProcedure(resource, action)`
hardcoded em algum router tRPC; criar uma permissão nova pela UI não teria nenhum efeito real,
porque nenhum código a verificaria. O que se torna **dado editável** pelo admin, numa nova tela
`/portal/perfis`, é: (1) **ROLES/"perfis"** — criar perfis customizados, editar nome/descrição
(não é permitido reaproveitar tabelas novas: reaproveita-se `roles`/`role_permissions`/`user_roles`,
já existentes desde 2026-08-09 — **nenhuma migration nova** para esta parte); (2) a **matriz
`role_permissions`** de qualquer perfil, inclusive os 4 perfis de sistema (`sales_manager`/
`representative`/`viewer`) — **exceto** `admin`, cuja matriz fica travada/somente-leitura na UI
porque `admin` tem bypass total hardcoded em `hasPermission()` (`src/core/auth/rbac.ts`) e `can()`
(`src/modules/portal/lib/permissions.ts`): editar a matriz do `admin` não mudaria nada, então a UI
nem oferece; (3) atribuição de perfis a usuários (`user_roles`), numa aba "Usuários" com busca.
O **slug** de qualquer perfil (de sistema ou customizado) é **imutável após a criação** — em
especial os 4 slugs de sistema (`admin`, `sales_manager`, `representative`, `viewer`) são literais
de string referenciados fora da tabela de permissões em vários pontos do código (`ADMIN_ROLE_SLUG`
em `rbac.ts`, `REPRESENTATIVE_ROLE_SLUG`/`STAFF_ROLE_SLUGS` em `permissions.ts`,
`INTERNAL_DEFAULT_ROLE`/`EXTERNAL_DEFAULT_ROLE` em `auth/index.ts`, `ADMIN_ONLY_ROLES` em
`proxy.ts`) — renomear um desses quebraria essa lógica silenciosamente. Perfis de sistema não podem
ser excluídos; perfis customizados só podem ser excluídos se não tiverem nenhum usuário atribuído.

Cinco guardas de segurança, implementadas como **funções puras testáveis** em
`src/server/lib/roles-guards.ts` (sem tocar banco — usadas pelo router tRPC): (a) bloquear exclusão
de perfil de sistema ou de perfil com usuários atribuídos; (b) bloquear edição da matriz de
permissões do perfil `admin`; (c) **autolockout**: se quem está editando NÃO tem a role `admin` e o
perfil que está editando é (um) dos seus próprios perfis, e a nova matriz removeria a permissão
`roles:manage` desse perfil, a mutação é bloqueada (evita o admin-delegado se trancar para fora da
própria tela); (d) **último admin**: remover a role `admin` de um usuário é bloqueado se isso
zerasse a contagem de usuários ATIVOS com a role `admin` no sistema; (e) **anti-escalonamento de
privilégio**: conceder a role `admin` a um usuário exige que quem está concedendo JÁ seja `admin` —
não basta ter a permissão genérica `roles:manage` delegada, impedindo que um perfil customizado com
`roles:manage` (mas sem ser admin) crie novos admins por conta própria.
**Alternativas**: (a) permissões totalmente dinâmicas (criar par `resource:action` novo pela UI) —
rejeitado, seria uma permissão "fantasma" sem checagem real em código nenhum; (b) travar também a
matriz dos 3 perfis de sistema não-admin — rejeitado, contraria o pedido explícito do stakeholder
de aplicar permissões "dinamicamente", que inclui recalibrar o que `sales_manager`/`representative`/
`viewer` podem fazer; (c) não implementar guardas de autolockout/último-admin/anti-escalonamento —
rejeitado, é exatamente o cenário clássico de "portal RBAC que ninguém mais consegue administrar"
ou "usuário comum vira admin por engano/abuso", citado como risco explícito no brief desta tarefa.
**Justificativa**: Pedido explícito do stakeholder; risco de auto-lockout e de escalonamento de
privilégio são reais e documentados nesta mesma sessão.
**Impacto**: Nenhuma migration nova (reaproveita `roles`/`permissions`/`role_permissions`/`user_roles`
do RBAC seed desde 2026-08-09). Router tRPC novo `src/server/trpc/routers/roles.ts`; helpers puros
`src/server/lib/roles-guards.ts` (alvo direto de testes unitários de borda). Nova permissão
`roles:manage` no catálogo do seed (só `admin` a recebe por padrão — um admin real pode delegá-la
a um perfil customizado depois, e as guardas (d)/(e) continuam valendo a partir daí). Nova rota
`/portal/perfis`, nova chave de nav `roles`. A revalidação de sessão via JWT já existente (staleness
de 5 min, decisionLog 2026-08-09) propaga mudanças de perfil/permissão automaticamente — nenhum
mecanismo novo de invalidação de sessão foi necessário. **Nota operacional**: mesma observação da
Entrada 2 — a permissão `roles:manage` só existe depois de rodar `npm run db:seed` em cada
ambiente após o deploy.

## 2026-08-24 — Integração RD Station via Conversions API (formulário de contato)
**Decisão**: Página `/contato` envia leads ao RD Station via `POST https://api.rd.services/platform/conversions`
usando a Conversions API (não-OAuth, API Key estática em env `RD_STATION_API_KEY` server-only).
Autenticação: header `Authorization: Bearer <KEY>` — padrão recomendado pelo RD para integrações
internas. Rate limit RD: 120 req/min (irrelevante no volume da ROCO). Sem SDK (pacote abandonado);
implementação via `fetch` nativo + `zod`, padrão já usado em `representative-register.ts`.
Payload: `{ event_type: "CONVERSION", event_family: "CDP", payload: { conversion_identifier,
name, email, personal_phone, company_name, cf_cnpj, cf_produto_interesse, client_tracking_id,
legal_bases } }`. Sucesso = 200 com `event_uuid`; erro validação = 400 com array `errors`.
Campos customizados `cf_cnpj` e `cf_produto_interesse` precisam ser criados UMA VEZ à mão pelo
stakeholder no painel do RD (pesquisa anterior descartou auto-criação via API — caminho seguro).
`conversion_identifier` = `orcamento_produto` quando assunto é "Solicite um orçamento", ou
`contato_geral` para demais. Gera `client_tracking_id` (UUID) no backend a cada submissão
(deduplication nossa — API do RD não é idempotente). Produto opcionalmente resolvido servidor-side
a partir do slug (via `getPublicProductBySlug`, nunca aceito cru do cliente — previne injeção de
texto arbitrário no payload RD).
**Alternativas**: (a) webhook direto ao RD sem fila — perde lead em falha de rede; (b) Zapier/Make —
vendor lock-in + custo variável; (c) ignorar o RD nesta feature e usar só e-mail — rejeita requisito
explícito de integração ao CRM.
**Justificativa**: RD Station é o CRM da ROCO (stakeholder voltou a usar em 2026-08-23); Conversions API
é o contrato padrão da plataforma para eventos de lead. O INSERT em `contact_submissions` (ver entrada 7)
acontecer ANTES do envio garante que falha de rede não perde o lead — não há fila, envio é síncrono.
**Impacto**: Env `RD_STATION_API_KEY` (server-only); novo módulo `src/server/lib/rd-station.ts`
(schema puro testável, similar a `representative-register.ts`); rota `POST /api/contact` (Route Handler).
Não afeta CSP (apenas HTTP POST, sem externa).

## 2026-08-24 — Provedor de e-mail transacional: Resend via fetch nativo
**Decisão**: Formulário `/contato` dispara notificação de e-mail via Resend (`https://api.resend.com/emails`,
header `Authorization: Bearer RESEND_API_KEY`) — fetch nativo, sem novo SDK (padrão "fetch + zod"
já consolidado em representative-register.ts e RD Station). Resend é stateless, sem refresh token,
sem estado de sessão no banco.
Alternativas descartadas: (a) Nodemailer + SMTP — descobre/gerencia credenciais SMTP (operação
penosa, dependência de terceiro desconhecido), TLS/conexão persistente (overhead em serverless);
(b) AWS SES — exigiria credenciais AWS SEPARADAS das do R2 (Cloudflare), verificação de domínio,
saída de sandbox (dias) — mais fricção no go-live que Resend estateless.
Envs novas: `RESEND_API_KEY` (server-only), `CONTACT_FROM_EMAIL` (remetente verificado no painel
Resend), `CONTACT_NOTIFICATION_EMAIL` (destino do time comercial — fallback no código para
`NEXT_PUBLIC_CONTACT_EMAIL` se vazio). Domínio verificado pelo stakeholder antes do go-live
(ex.: `mail.roco.com.br` ou `roco.com.br`).
Padrão de robustez: sem credencial, a função loga WARN e retorna "skipped" (nunca lança). Lead já
foi gravado no banco (Entrada 7) — e-mail é best-effort, falha não apaga contato. Envio acontece
no mesmo request, via `Promise.allSettled` com timeout de 8s (não há fila).
**Alternativas**: (a) sem e-mail (só aviso no dashboard do portal) — perde noção de lead em tempo
real; (b) Mailgun/SendGrid — mais setup, curva operacional equivalente.
**Justificativa**: Stakeholder pediu "notificação de contato" + "best-effort"; Resend combina
simplicidade (stateless, sem gerência de conexão) com confiabilidade (Resend é especialista em
transacional, uptime 99.99%, integração Next.js idiomática).
**Impacto**: Env vars `RESEND_API_KEY` + `CONTACT_FROM_EMAIL` + `CONTACT_NOTIFICATION_EMAIL`;
novo módulo `src/server/lib/contact-email.ts` (schema puro). Não afeta CSP.

## 2026-08-24 — Consolidação do menu (4 itens) + correção do bug de locale em `/contato`
**Decisão**: Menu público **sai de 6 para 4 itens**: Home, Produtos, Portal ROCO, Contato. As 3 intenções
que hoje ocupam 3 linhas do menu ("Ligamos pra você" / "Solicite um orçamento" / contato geral) viram
opções de **dropdown `subject`** dentro do form da página `/contato` (enum: `call_back | quote | general`).
Hoje `navigation.links` usa `isContactLink()` em `src/shared/lib/nav.ts` que renderiza
`<Link href="/contato">` **sem prefixo de locale** — resquício de 2026-07-13 quando o link abria um
modal (removido em 2026-08-23). A correção: `src/core/config/site.ts` ganha `CONTACT_SEGMENT = "contato"`,
`contactPath(locale)` e novo `case "#contato": return contactPath(locale);` em `resolveDestination()`.
Isso torna `isContactLink()` em nav-items.tsx/footer-link.tsx **obsoleta** (removida) — item "Contato"
passa a se comportar como qualquer outro link de nav (fica "ativo" quando a pessoa está em
`/{locale}/contato` — bug atual que nunca acontecia porque o item sempre renderizava sem prefix).
**Alternativas**: (a) manter 6 itens com destinos diferentes — não atende ao pedido explícito "consolidar
o menu"; (b) resolver o bug do locale SÓ em nav-items.tsx — deixaria a lacuna abrir de novo no footer
via footer-link.tsx ou em futura página que use `#contato`, já que o padrão `resolveDestination()` é o
lugar lógico/central para essa lógica.
**Justificativa**: Simplificar navegação (menos visual clutter); centralizar resolve destino como já feito
para `#produtos`/`#representantes` em 2026-07-19.
**Impacto**: `src/i18n/dictionaries/{pt,en}.json` — `navigation.links` reduzido (4 items com `label` +
`href="#contato"` mapeado via `resolveDestination`); `src/core/config/site.ts` ganha `contactPath()`;
`src/shared/lib/nav.ts` remove `isContactLink()`; `src/shared/components/nav/nav-items.tsx` e
`src/shared/components/footer/footer-link.tsx` usam `resolveDestination()` na rota comum, sem
especialização; `src/app/sitemap.ts` ganha entrada `/contato`. Testes de `resolveDestination()` ganham
case `#contato`.

## 2026-08-24 — Nova tabela `contact_submissions` (migration 0007): lead gravado ANTES de qualquer canal
**Decisão**: Tabela `contact_submissions(id, uuid client_tracking_id UNIQUE, name, email, phone,
company_name, cnpj, subject, product_slug, product_name_at_submit, consent_granted BOOLEAN,
consent_at, rd_station_status, rd_station_error, email_status, email_error, ip_address, submitted_at,
updated_at)` — grava o lead da página `/contato` **ANTES** de disparar RD Station ou Resend. Status por
canal (`rd_station_status`: pending/sent/failed/skipped; idem `email_status`) com mensagens de erro para
diagnóstico. `client_tracking_id` = UUID gerado no backend a cada submissão (coluna UNIQUE, nossa chave
de dedupe já que a API do RD não é idempotente). Produto resolvido servidor-side a partir do slug
(via `getPublicProductBySlug`, nunca cru do cliente — previne injeção). `consent_granted` boolean +
`consent_at` timestamp = trilha de auditoria LGPD do consentimento real que a pessoa marcou (checkbox
obrigatório no formulário `/contato`, DISTINTO do `ConsentBanner` que trata de cookies/tracking do site
como um todo — dois mecanismos por finalidade).
**Alternativas**: (a) sem persistência, só dispara RD/e-mail direto — rejeitado, falha de rede perde o
lead permanentemente; (b) reaproveitar a tabela `representatives` — rejeitado, é entidade de negócio
completamente diferente (onboarding com RBAC/aprovação/documentos vs lead transiente de contato).
**Justificativa**: Requisito explícito do pedido ("lead sempre gravado primeiro, canais são best-effort").
**Impacto**: Migration `drizzle/0007_contact_submissions.sql` (executada automaticamente no boot via
`scripts/migrate.mjs`). `src/db/schema/contact.ts` novo. Função de inserção + schema zod em
`src/server/lib/contact-submit.ts` (testável, similar a `representative-register.ts`). Rota `POST /api/contact`
(Route Handler) que (1) insere o lead, (2) dispara os dois canais em paralelo via `Promise.allSettled`, (3)
retorna `201 { ok: true }` ao visitante assim que o INSERT tenha funcionado, independente do resultado
dos canais (ver entrada 8 para detalhe de fluxo síncrono).

## 2026-08-24 — Correção: envio de contato é síncrono na própria requisição, sem fila
**Decisão**: Uma entrada anterior deste mesmo dia registrou por engano uma arquitetura de fila BullMQ
para o envio ao RD Station/e-mail — NUNCA foi decidida e é revertida aqui antes de qualquer
implementação a partir dela. O fluxo real: `POST /api/contact` (Route Handler comum, não tRPC) grava
o lead em `contact_submissions` de forma síncrona; só então dispara `Promise.allSettled` com os dois
canais (RD Station, Resend) em paralelo, cada um com timeout de 8s (via `AbortSignal.timeout(8000)`) e
sem lançar exceção; atualiza a linha com o resultado de cada canal (`rd_station_status`/`email_status`
+ erro se houver); responde ao visitante `201 { ok: true }` uma vez que o INSERT tenha funcionado,
independente do resultado dos canais (ambos são best-effort).
**Justificativa**: O app roda como processo Node persistente (standalone/Docker), não serverless —
esperar ~8s dentro da própria requisição é aceitável para um formulário público de baixo volume;
BullMQ/Redis faz sentido para o `erp-sync` (webhook de alto volume, terceiro), não aqui. Menos
infraestrutura para o mesmo requisito de "lead nunca se perde": a garantia já vem do INSERT
acontecer ANTES de qualquer tentativa de envio. Falha de rede após o INSERT não apaga o contato,
e o admin pode revisar o status dos canais em `contact_submissions` — não há fila/DLQ/retry nova.
**Impacto**: Route Handler `src/app/api/contact/route.ts` com lógica síncrona (sem fila/worker/DLQ
novos). Sem mudanças em migrations ou schema — a tabela `contact_submissions` (entrada 7) e os
envs de RD/Resend (entradas 4–5) permanecem como projetados.


## 2026-08-25 — Rastreio de origem de lead (`?origem=` + UTM), 4 `conversion_identifier`, retry gracioso do RD e volta do formulário no catálogo
**Decisão**: Todo lead que chega ao RD Station passa a carregar DUAS dimensões de aquisição,
complementares e que nunca se sobrescrevem:
1. **ORIGEM** — a seção INTERNA do site de onde partiu o clique (`?origem=`, parâmetro
   `LEAD_ORIGIN_PARAM`), com **lista FECHADA** de 10 valores em `src/shared/lib/lead-origin.ts`
   (`home-hero`, `home-sobre`, `home-categorias`, `home-destaques`, `home-portal`,
   `produtos-listagem`, `produto-detalhe`, `catalogo`, `menu`, `rodape`). Valor fora da lista
   (visitante editou a URL, link antigo, bot) vira `undefined` → NULL no banco: é taxonomia
   nossa, não texto livre de terceiro. Vai ao RD no campo CUSTOMIZADO `cf_origem` —
   deliberadamente NÃO em `traffic_source`, que é território de UTM e colidiria com campanha
   paga de verdade.
2. **CAMPANHA EXTERNA (UTM)** — `utm_source`/`utm_medium`/`utm_campaign` lidos da URL, apenas
   saneados (trim, teto de 120 chars, sem CR/LF/NUL), enviados nos campos **PADRÃO**
   `traffic_source`/`traffic_medium`/`traffic_campaign` da Conversions API, que não exigem
   nenhuma configuração no painel do RD.

O ponto central de anexação é `resolveDestination(href, locale, origin)` em
`src/core/config/site.ts`: a origem só acompanha o destino quando ele é uma das DUAS páginas
internas de captura (`contactPath`/`catalogPath`) — nunca a home, a listagem de produtos ou uma
URL de terceiro vinda de `NEXT_PUBLIC_PRODUCTS_URL`/`NEXT_PUBLIC_CATALOG_URL`, onde vazaria
taxonomia interna e poderia colidir com um parâmetro do destino. `withLeadOrigin` preserva
querystring e fragmento pré-existentes (o CTA do detalhe de produto já chega como
`?produto=slug&assunto=quote`) e é idempotente (o primeiro emissor vence).

**`conversion_identifier` vai a QUATRO valores**, um por intenção de negócio:
`quote → orcamento_produto`, `catalog → download_catalogo`, `call_back → ligamos_pra_voce`,
`general → contato_geral`. Antes `call_back` e `general` colapsavam em `contato_geral`. É string
livre na API (ao contrário dos `cf_*`, não exige cadastro prévio), então separar custa zero e o
funil do RD passa a distinguir as quatro. Nada estava em produção — o RD sequer tem credencial —,
então não há histórico a preservar.

**Retry gracioso do RD** (`rd-station-send.ts`): campo customizado que ainda não existe no painel
faz a API responder 400 e a conversão INTEIRA se perde, não só aquele campo. Como
`cf_cnpj`/`cf_produto_interesse`/`cf_origem` são criados À MÃO pelo stakeholder, esquecer UM
derrubaria TODOS os leads. Num 400 que aparente ser de campo — ou que não dê para classificar
(`classifyRdStationValidationError` → `custom_field` | `unknown`) —, reenviamos UMA vez só com os
campos padrão. O desfecho fica distinguível em `contact_submissions.rd_station_error`
(`validation_retry_ok` / `validation_retry_failed`), gravado MESMO no caminho feliz: é assim que o
time descobre que falta criar um `cf_*` sem perder lead nenhum. Nome, e-mail e telefone valem mais
que os campos extras.

**Formulário volta ao catálogo**: `/{locale}/catalogo` volta a exigir dados antes de liberar o PDF
(comportamento pré-Mautic que o próprio comentário em `site.ts` ainda descrevia). Campos: nome,
e-mail, telefone, empresa (opcional), consentimento LGPD obrigatório e honeypot. Reaproveita
`POST /api/contact` com `subject: "catalog"` — rate limit, gravação e os dois canais de saída já
vivem lá, e uma rota própria seria uma segunda superfície pública para manter em dia. Tailwind
puro (`.form-neon`), como todo o route group `(site)`.

**Banco**: migration `drizzle/0008_contact_origin_utm.sql` — colunas `origin`, `utm_source`,
`utm_medium`, `utm_campaign` (text, nullable) em `contact_submissions` e o valor `catalog` somado
ao enum `contact_subject`. Aplicada limpa num banco que já tinha as 7 anteriores (journal com 9
linhas, incluindo a 0000).

**Alternativas**: (a) mandar a origem em `traffic_source` — rejeitado, sobrescreveria a campanha
real de mídia paga; (b) origem como texto livre — rejeitado, poluiria o CRM e abriria injeção de
conteúdo arbitrário no `cf_origem`; (c) rota `/api/catalog` própria para o formulário do catálogo
— rejeitado, duplicaria rate limit, honeypot e persistência; (d) manter dois
`conversion_identifier` — rejeitado, perde a intenção que o menu antes separava em itens distintos;
(e) falhar alto quando um `cf_*` não existe — rejeitado, o custo é perder 100% dos leads até
alguém notar.

**Impacto**: módulo puro novo `src/shared/lib/lead-origin.ts` (sem `server-only`, sem I/O — é
consumido por schema de servidor, resolução de destino e componentes client) com testes próprios;
`src/modules/catalog/` novo (form client + lógica pura + tipos de dicionário); `contactSchema`
ganha `origin`/`utmSource`/`utmMedium`/`utmCampaign`, todos DESCARTADOS em silêncio quando
inválidos — um parâmetro de rastreio malformado jamais pode impedir a captura de um lead real.
`LEAD_ORIGIN_LABELS` em `contact-email.ts` é um `Record` TIPADO: acrescentar origem sem dar rótulo
quebra o build, em vez de mandar slug cru ao time comercial. **Pendência do stakeholder**: criar
`cf_origem` no painel do RD, ao lado de `cf_cnpj` e `cf_produto_interesse` (documentado no
`.env.example`).

## 2026-08-25 — Achados da revisão adversarial: middleware que nunca rodou, balde global compartilhado, espelho de validação e propagação de UTM
**Decisão**: Quatro correções sobre a feature acima, mais uma quinta descoberta ao verificá-las.

**(0) `proxy.ts` sai da raiz e vai para `src/proxy.ts` — o middleware NUNCA rodou.** Descoberto na
verificação de fumaça desta sessão: `curl /contato` respondia **404** em vez do redirect para
`/pt/contato`, nenhuma resposta trazia o cookie `NEXT_LOCALE`, e
`.next/server/middleware-manifest.json` saía com `"middleware": {}`. O Next procura o proxy "no
mesmo nível de `app/`" — e aqui `app/` mora em `src/app`, então o arquivo na raiz era compilado
mas nunca registrado. Consequências que estavam vivas em produção: (a) toda URL sem prefixo de
locale dava 404 (`/contato`, `/produtos`, `/portal`); (b) a resolução de locale por
Accept-Language/cookie nunca aconteceu; (c) o guard de sessão de `/portal`/`/admin` nunca executou
— o que protegia essas rotas era só o `requireAuth()` dentro das páginas (defesa que seguiu
funcionando, e por isso o problema passou despercebido). Depois da mudança o build imprime
`ƒ Proxy (Middleware)` e o `functions-config-manifest.json` registra o matcher. Verificado:
`/contato` → 307 `/pt/contato`, `/pt/portal` → 307 login, `/pt/portal/login` → 200,
`/api/products` → 200 (o matcher segue pulando `/api`). O arquivo carrega um aviso no topo para
ninguém devolvê-lo à raiz. **Sem isso a correção (4) abaixo seria inerte** — o cookie de UTM nunca
seria gravado.

**(1) Falha NOSSA não pode confiscar o catálogo.** Enquanto `/catalogo` era um `<a download>`, uma
queda de Redis não afetava o download; com o formulário, o único caminho de UI passou a ser
`POST /api/contact`, cujos limites são `productionSafe: true` (fail-closed). Redis fora = 100% das
submissões negadas = CTA de catálogo morto em todos os pontos do site. O painel de erro do
formulário passa a exibir o link do PDF ao lado da mensagem: **perde-se o lead, nunca o download**.
É coerente com a premissa já declarada na própria página — "o gate é de MARKETING, não de acesso;
o arquivo sempre foi público" (o portal interno o linka direto em `/downloads/…`). Alternativa
rejeitada: afrouxar o `productionSafe` de `/contato`, que enfraqueceria uma rota pública de escrita
para resolver um problema do catálogo.

**(2) O balde GLOBAL passa a ser cobrado só de submissão plausível, e sobe para 200/5min.** Os dois
formulários públicos dividem a chave única `contact:global`. A checagem rodava em `Promise.all` com
a de IP e ANTES do parse, então requisição malformada, bot pego no honeypot e request JÁ barrada
por IP incrementavam o contador do mesmo jeito (o `INCR` é incondicional). Reproduzido: 41 POSTs de
corpo vazio de um único IP deixavam o balde em 41 e um lead legítimo de outro IP recebia 429 —
estourar o balde saía mais barato do que usá-lo, e o visitante lia "muitas tentativas em sequência"
sem ter tentado nada. Agora: teto por IP primeiro (é a chave que o abusador não compartilha, então
cobra qualquer request), depois honeypot e `safeParse`, e só então o teto global. Teto de 40 → 200
porque ele virou backstop de DOIS funis, um deles alvo de disparo de e-mail marketing. Verificado:
o mesmo flood de 41 deixa o balde global VAZIO e o lead legítimo responde 201.

**(3) Erro de validação vira erro POR CAMPO, e o espelho client deixa de divergir.** A rota devolve
`{ error: "validation", fields: [...] }` e o array era descartado: qualquer 400 virava "Tente
novamente em instantes" — mensagem de falha TRANSITÓRIA para um erro permanente que só o visitante
podia corrigir, sem marcar campo nenhum. Ele reenviava o mesmo valor e lia a mesma frase. Três
frentes: (a) os dois formulários passam a traduzir `fields` em erro por campo (`aria-invalid` +
`aria-describedby` já derivam desse estado), caindo num banner novo só quando o campo culpado não é
renderizado ali; (b) o regex de e-mail duplicado dá lugar ao PRÓPRIO campo do schema
(`contactSchema.shape.email`) — o espelho aproximado aceitava `joao@empresa.c` e
`user@exa_mple.com`, que o zod reprova, e `contact-submit` já estava no bundle client dos dois
formulários, então não custa nada; (c) `message` deixa de ser bloqueado por CR/LF. Esta última era
a instância de maior frequência: o campo é um `<textarea>` e apertar Enter — o gesto mais natural
ao escrever um pedido de orçamento — reprovava a submissão inteira. `CONTROL_CHARS` (CR/LF/NUL)
continua valendo para `name`/`companyName`/`productSlug`, que são interpolados no cabeçalho
`Subject` do e-mail; `message` só entra no CORPO (escapado, dentro de `<pre>`) e passa a usar
`BODY_CONTROL_CHARS` (só NUL). A fronteira está fixada em teste.

**(4) UTM persistida em cookie de primeira parte.** A UTM só era lida no `searchParams` das duas
páginas de formulário, e nada a propagava durante a navegação: `resolveDestination`/`siteNavLinks`
montam caminhos limpos e o redirect de locale descartava a querystring inteira. Na prática ela só
sobreviveria se o anúncio apontasse DIRETO para `/{locale}/contato` — o sintoma seria `traffic_*`
sempre vazio e o marketing concluindo que a integração está quebrada. Agora o middleware captura os
três parâmetros na URL de ENTRADA e grava `roco_utm` (JSON, `httpOnly`, `SameSite=Lax`, 30 dias,
sem dado pessoal); as páginas de captura leem querystring → cookie nessa ordem (`resolveLeadUtm`,
`src/server/lib/lead-utm.ts`). Último toque vence; URL sem campanha nunca apaga a anterior; cookie
corrompido ou forjado vira objeto vazio e passa pelo mesmo saneamento da querystring. O redirect de
locale passou a preservar `request.nextUrl.search` (`new URL(path, base)` descartava tudo), o que
também conserta `/contato?produto=…` sem locale. Verificado ponta a ponta: pouso em
`/pt?utm_source=google&utm_medium=cpc&utm_campaign=…` → `/pt/catalogo` SEM UTM na URL renderiza a
campanha; visitante com outra campanha vê a dele; visitante sem cookie não vê nenhuma (sem
contaminação cruzada).

**Alternativas**: para (4), `sessionStorage` num client component do layout `(site)` — rejeitado,
poria o cliente como fonte da atribuição, contrariando a doutrina declarada em `contato/page.tsx`
("o cliente nunca é a autoridade"); e propagar a UTM link a link — rejeitado, exigiria enfiar a
campanha em nav, rodapé, hero e CTAs de produto. Para (2), gravar o lead e só pular os canais
quando o teto global estoura — adiado: os dois ajustes já eliminam o lockout reproduzido.

**Impacto**: `src/proxy.ts` (movido, com aviso de localização no topo); `rate-limit.ts` ganha
`RateLimitResult.unavailable` para separar "teto estourado" (429 `rate_limited`) de "limitador fora
do ar" (503 `unavailable`) — sem isso a primeira tentativa de alguém numa janela de instabilidade
do Redis era respondida acusando-o de repetição, e o suporte investigaria a coisa errada;
`contact-submit.ts` ganha `optionalMultilineField`; dicionários ganham
`{contact,catalog}.validation.invalid` e `{contact,catalog}.errors.{validation,unavailable}` (pt/en
em paridade); `lead-origin.ts` ganha `captureUtm`/`readUtmCookie`/`serializeUtmCookie`, que dão a
`UTM_PARAMS` o consumidor de produção que faltava.

## 2026-08-25 — Capacidade: teto de query no pool, teto de corpo no webhook, flag do worker e `/api/health` (com DUAS recomendações REFUTADAS)

**Decisão**: quatro mudanças cirúrgicas de capacidade/observabilidade, derivadas de um teste de
carga real no container local, e o registro explícito de duas recomendações que foram REFUTADAS com
prova e **não devem ser implementadas** (ver seção própria abaixo — não é esquecimento).

**(1) Teto de duração de query no pool** (`src/db/index.ts`): `statement_timeout: 15_000` e
`max: 10` EXPLÍCITO (10 já é o default do `pg-pool`; está escrito para registrar a intenção). Sem o
teto o servidor roda com `statement_timeout = 0` — uma query descontrolada prende um dos 10 slots
indefinidamente. Verificado no `pg` 8.23 (`getStartupConf()` em `pg/lib/client.js`) que a opção é de
fato repassada ao servidor por conexão, e que nenhuma carga longa passa por este pool (`db:seed`,
`db:import-*`, `scripts/migrate.mjs`, `bootstrap-producao` abrem cada um o seu `new Pool`).
⚠️ **O relógio inclui espera por LOCK** — o Postgres conta do momento em que o comando chega ao
servidor. Um `INSERT` trivial parado atrás de um `ACCESS EXCLUSIVE` (um `CREATE INDEX` de migration
no boot de um container novo, com o antigo ainda servindo tráfego) morre com `57014` sem ter feito
trabalho nenhum. Por isso o único ponto que não pode perder a escrita — o `INSERT` do lead em
`POST /api/contact`, cujo `catch` responde 500 e aborta — tenta **uma** segunda vez nesse código
específico (`isStatementTimeout`, `src/server/lib/pg-error.ts`). Sem esse retry, o teto
reintroduziria por uma porta estreita a mesma falha "LEAD PERDIDO" usada para recusar o
`connectionTimeoutMillis`.

**(2) Teto de corpo no webhook do ERP** (`src/app/api/webhooks/erp/route.ts`): Route Handler não tem
limite de corpo e `request.json()` bufferiza tudo antes de qualquer validação. Agora o
`Content-Length` é checado ANTES do parse (10 MB, `checkContentLength`) e a leitura conta bytes e
aborta no teto (`readBodyTextWithLimit`) — garantia válida também quando o header mente ou não vem
(`Transfer-Encoding: chunked`). Header duplicado ("10, 20", assinatura de request smuggling) → 400.
O segredo compartilhado já era verificado ANTES, então o risco coberto é ERP mal configurado, não
atacante anônimo. **NÃO** foi posto `.max(N)` no `products`: o `jobId` é `erp-sync:YYYYMMDDHHMM`
(um job por minuto, throttle deliberado) e o BullMQ descarta em silêncio job com `jobId` existente —
forçar paginação converteria "um job grande" em PERDA SILENCIOSA da segunda página em diante.

**(3) `WORKERS_ENABLED`** (`src/core/queue/{workers-enabled,register-workers}.ts`): desliga o worker
BullMQ in-process apenas com o valor exato "false" (default LIGADO — nenhum ambiente muda por
omissão). Antes, a única forma de não subir worker era não definir `REDIS_URL`, o que também derruba
o rate limit fail-closed de `POST /api/contact` (503) — isto é, "desligar o worker" significava
"desligar a captação de leads". A flag separa as duas coisas. Serve para **isolar CPU** (o worker
processa no mesmo event loop que renderiza página); **não** para evitar "job duplicado", que não
existe (o BullMQ entrega cada job a um único worker).

**(4) `GET /api/health`** (novo): o modo de falha deste sistema é LENTIDÃO SEM ERRO, invisível sem
métrica. Sem token responde só `{ status: "ok" }` + 200; com `x-health-token` (comparado em tempo
constante pelo mesmo helper do webhook) devolve uptime, atraso do event loop, contadores do pool e
estado do worker. `waitingCount` e atraso de event loop são um ORÁCULO DE SATURAÇÃO — por isso são
autenticados. Token errado devolve a MESMA resposta de quem não mandou token (401 confirmaria que
existe segredo e viabilizaria força bruta), com aviso apenas no log do servidor (throttle de 1/min).

**Alternativas**:
- Para (1): deixar sem teto — rejeitado, uma query presa esvazia o pool; teto menor (5 s) —
  rejeitado, encosta demais no trabalho legítimo de lote (`inArray` do `assembleProducts`).
- Para (2): limitar número de itens — rejeitado pelo throttle de `jobId` acima; ler só o header e
  confiar nele — rejeitado, o cliente pode mentir.
- Para (3): exigir container de worker desde já — fora de escopo; deixar `REDIS_URL` como único
  interruptor — rejeitado, derruba a captação de leads junto.
- Para (4): métricas públicas (Prometheus aberto) — rejeitado pelo oráculo de saturação; devolver
  503 sob lentidão — rejeitado, o orquestrador mataria justamente o container ocupado, virando
  lentidão temporária em queda (e crash loop no pior caso).

**Justificativa (números medidos no teste de carga)**: site e portal são UM processo Node, UM event
loop. Renderizar página satura ~1 core: **120% de CPU com 30 requisições SSR concorrentes**, com a
home — que serve com ZERO queries, 100% cacheada — indo de **15–27 ms para p50 122 ms / p90 432 ms**,
e **nenhum erro HTTP**. O Postgres **nunca foi o gargalo**: no máximo 10 conexões, todas com
`active=0`, contra `max_connections=100`, até 500 requisições concorrentes. O endpoint mais caro é
`/_next/image` (sharp em threads nativas): **440% de CPU com 96 otimizações simultâneas** — a maior
alavanca de capacidade é **CDN na frente de `/_next/image`**, que é CONFIGURAÇÃO do stakeholder e
está fora deste pacote.

**⛔ DUAS RECOMENDAÇÕES REFUTADAS — não "consertar" isto depois achando que foi esquecimento**:
1. **`connectionTimeoutMillis` no pool.** O timeout do `pg-pool` é um `setTimeout` cru que corre no
   MESMO event loop saturado: ele dispara por CPU travada, não por pool cheio (reproduzido com o
   pool ocioso). Pior: em `POST /api/contact` o `catch` do INSERT responde 500 e aborta sem retry,
   então isso converteria "lead salvo, resposta lenta" em **LEAD PERDIDO** — e o app não tem nenhum
   `error.tsx`, então o visitante veria a tela de erro crua do Next.
2. **Subir o `max` do pool para 20/50/100.** Sem mecanismo: o banco ficou ocioso até 500
   concorrentes. Mais conexões só colocariam mais trabalho disputando o mesmo core. Capacidade se
   ganha com réplicas e CDN, não com pool maior.

**Impacto**: envs novas `WORKERS_ENABLED` e `HEALTH_METRICS_TOKEN` (ambas opcionais, documentadas no
`.env.example`; sem a segunda as métricas não existem para ninguém). Módulos puros novos e testados:
`server/lib/request-size.ts`, `server/lib/timing-safe.ts` (reaproveitado pelo webhook — nunca
duplicar comparação de segredo), `server/lib/event-loop-metrics.ts`, `server/lib/event-loop-monitor.ts`,
`server/lib/pg-error.ts`, `core/queue/workers-enabled.ts`. `/api/health` está fora do matcher do
proxy — conferido. **O que este endpoint NÃO detecta**: o caminho público é LIVENESS, incondicional
por desenho; ele responde 200 mesmo com MIGRATION QUEBRADA, porque o `CMD` do Dockerfile usa `||` de
propósito para o servidor subir mesmo se `scripts/migrate.mjs` falhar (o incidente
`42P01 relation "products" does not exist` daria 200 aqui). Readiness de verdade exigiria um sinal
do passo de migração — fica registrado como pendência, não como bug.

## 2026-08-25 — Achados da revisão do pacote de capacidade: histograma cego, ping que acusa o banco errado e worker que some em silêncio

**Decisão**: quatro correções sobre o pacote acima, todas verificadas no código real antes de mexer.

**(1) O histograma do `/api/health` era ACUMULADO desde o boot — cego para o incidente EM CURSO.**
Com `resolution` de 20 ms são ~50 amostras/s, ~4,3 milhões em 24 h de uptime (o estado normal de um
container `restart: unless-stopped`); um incidente de 5 min são ~15 mil amostras (0,35%), longe de
mover o p90 (precisa >10%) ou o p99 (precisa >1%). E o `max` acumulado é monotônico: um engasgo de
GC da véspera o deixa alto para sempre, indistinguível de agora. Ou seja, o endpoint criado para
tornar visível a LENTIDÃO SEM ERRO responderia "saudável" no meio dela. Agora são DOIS histogramas:
`window` (zerado por timer `unref`-ado a cada 60 s — é o AGORA, e é por ele que se decide se há
incidente) e `cumulative` (linha de base, e o `maxMs` histórico). O reset é por TEMPO e não por
request de propósito: zerar na leitura faria um chamador estragar a leitura do outro. `window.seconds`
acompanha o valor para o operador saber de quanto tempo é a janela lida. **Verificado no dev server**:
sob 14 requisições SSR concorrentes, `window` foi a p99 70,8 ms / max 160,9 ms; 70 s depois, ocioso,
`window.maxMs` voltou a 12,6 ms (piso do tick do Windows) enquanto `cumulative.maxMs` seguia 160,9 ms
e o `cumulative.p90` já havia diluído de volta para o piso — exatamente a cegueira descrita.

**(2) `?db=1` acusava o BANCO quando o problema era o POOL, e deixava resíduo.** O ping usava
`db.execute` contra um `Promise.race` de 2 s. Como o pool (corretamente) não tem
`connectionTimeoutMillis`, `connect()` empurra o pedido para `_pendingQueue` e ele fica pendente
INDEFINIDAMENTE — não rejeita (verificado no código do `pg-pool`). Resultado: com os slots ocupados
a rota reportava `reachable: false` + 503 com o banco impecável, E deixava uma query órfã na fila a
cada chamada, somando `waitingCount` — o health check inflando a própria métrica que publica como
"sinal de pressão real", e furando a fila na frente de requisição de visitante quando o slot
liberasse. Agora: (a) se o pool está cheio e sem ocioso, nem tenta — responde `pool_saturated`;
(b) a aquisição tem timeout próprio e o client que chega atrasado é devolvido na hora; (c) a query
tem timeout próprio e o `release` mora no `finally` dela, nunca com comando em voo. **Saturação e
timeout respondem 200**; só falha REAL de conexão (recusa/DNS/auth) vira `degraded` + 503 — mesmo
argumento do caminho público. Verificado: 5 polls seguidos com `?db=1` mantiveram `waiting: 0` e
`total: 1`, sem crescimento.

**(3) `WORKERS_ENABLED=false` criava um buraco negro silencioso.** A flag desliga só o CONSUMIDOR:
`POST /api/webhooks/erp` continua enfileirando e respondendo `202 { queued: true }`, o ERP registra
sucesso em todo envio e ninguém processa — o catálogo para de sincronizar sem um único erro, e a
evidência é a ausência de linhas em `sync_runs`, que ninguém monitora. (Com `REDIS_URL` ausente isso
não acontecia: o webhook falhava alto, 503.) Agora o estado é observável: `getWorkerRuntimeState()`
grava em `globalThis` (quem escreve é o `instrumentation.ts`, quem lê é o Route Handler — bundles
diferentes do mesmo processo) e `/api/health` publica `workers: { running, reason }` no ramo
autenticado; o log de boot com a flag desligada virou WARN e diz explicitamente que o webhook segue
respondendo 202. **Verificado**: com `WORKERS_ENABLED=false` a rota devolve
`workers: { running: false, reason: "disabled-by-flag" }`. O texto do `.env.example` também foi
corrigido — ele descrevia *competing consumers* como defeito ("N réplicas = N consumidores
concorrendo"), quando esse é o modo normal e seguro do BullMQ (reivindicação atômica, e ainda há o
`jobId` por minuto deduplicando). O motivo real da flag é ISOLAR CPU, e a receita correta é um
SERVIÇO web com a flag desligada + um SERVIÇO worker dedicado: env é definida por serviço, não por
réplica, então "algumas réplicas com a flag" não existe.

**(4) Falha de autenticação das métricas era indistinguível e o segredo esperado não era trimado.**
O guard usava `expected.trim().length === 0` mas comparava o valor CRU — um `HEALTH_METRICS_TOKEN`
colado em painel de deploy com quebra de linha no fim passava no guard e nunca casaria com header
nenhum (valor de header HTTP não carrega `\n`), deixando a rota mentindo em silêncio. Agora compara
contra `expected.trim()`, e há WARN **no servidor** (throttle de 1/min, nunca registra o valor
recebido) distinguindo "env ausente" de "token inválido". A resposta ao chamador continua idêntica
nos dois casos — log de servidor não é oráculo para quem tenta.

**Improcedente, e por quê**: a recomendação de fazer o caminho PÚBLICO do health reprovar (readiness
de verdade, com marcador de migration falha gravado pelo `CMD` do Dockerfile). O diagnóstico está
certo — o caminho público é uma tautologia e não detecta migration quebrada — mas a correção mexeria
no `CMD` do Dockerfile (que usa `||` deliberadamente para o servidor subir e permitir diagnóstico) e
ela própria admite a alternativa de apenas registrar a limitação. Ficou documentado no `route.ts`, no
`.env.example` e na entrada anterior deste log; a probe da plataforma deve continuar apontando para o
caminho público, que é liveness por desenho.

**Impacto**: `server/lib/event-loop-metrics.ts` ganha `summarizeHistogram` (puro, testado com duplo,
inclusive `percentile()` que LANÇA em histograma vazio — health check nunca pode ser causa de 500);
novo `server/lib/event-loop-monitor.ts` (singleton em `globalThis`, HMR-safe, timer `unref`-ado);
novo `server/lib/pg-error.ts` (`isStatementTimeout`, 15 testes); `register-workers.ts` exporta
`getWorkerRuntimeState()`; `db/index.ts` exporta `DB_POOL_MAX_CONNECTIONS` para o health distinguir
"pool saturado" de "banco fora do ar" sem repetir o número. Testes: 914 → 934.

## 2026-08-30 — Chrome de navegação: escala de nav fixa em 14px, seletor de idioma, login separado de "Portal ROCO" e rodapé em duas bandas

**Decisão**: quatro mudanças na moldura de navegação do site público (`(site)`, Tailwind-only),
mais as correções da revisão adversarial que se seguiu (última seção desta entrada).

**(a) `--type-nav` deixa de escalar e fixa em 14px.** Era
`clamp(0.875rem, 0.82rem + 0.24vw, 1.0625rem)` — 14px em telas pequenas subindo a **17px** no
desktop. Os rótulos da nav são CAIXA ALTA com tracking positivo, e é aí que a conta engana: caixa
alta não tem descendentes nem variação de altura-x, então cada rótulo lê como um bloco de altura
constante, e o tracking multiplica a largura por caractere. 17px em versalete com espaçamento pesa
visualmente muito mais que 17px em caixa baixa — a referência de mercado para nav em caixa alta é
13–14px. O tracking também caiu de 0.06em para **0.04em** pelo mesmo motivo. A escala continua sendo
a FONTE ÚNICA (`:root` → `@theme inline` em `globals.css`): a correção mora no papel `nav`, não num
`className` de tamanho solto no header — que é exatamente o que a arquitetura da escala existe para
impedir. O papel `nav` só é consumido pelo chrome de navegação (barra, painel mobile, seletor de
idioma), então nenhuma página muda fora do header. O MOBILE é papel à parte e NÃO encolheu: o alvo
de toque do painel vem do `py-3.5` (14px × leading 1.25 + 28px = 45,5px, acima dos 44px do WCAG
2.5.5), não do tamanho da fonte — havia inclusive um `text-ui` no painel que nunca se aplicava,
porque `text-ui` e `text-nav` caem no mesmo grupo `font-size` do `cn()` e o segundo descartava o
primeiro em silêncio.

**(b) Seletor de idioma PT ⇄ EN — troca do PRIMEIRO SEGMENTO do pathname.** Não existem rotas
traduzidas: `CONTACT_SEGMENT` é `"contato"` nos dois locales, e `/pt/produtos` e `/en/produtos`
compartilham o mesmo segmento. Logo trocar de idioma é trocar o primeiro segmento e preservar TODO
o resto — caminho, querystring e fragmento (`switchLocalePath`, `src/shared/lib/locale-path.ts`,
com testes próprios). Padrão de UI: USWDS "two languages" — um link que mostra o idioma de DESTINO
no PRÓPRIO idioma de destino ("English" numa página pt), sem bandeira (o W3C é explícito: bandeiras
são países, não idiomas), sem sigla de duas letras (alvo de tradução automática do navegador) e sem
globo (o rodapé já usa o globo do lucide para outra coisa).
Três detalhes que não são estética:
  - **`<a>` cru, navegação de documento inteiro, de propósito.** O `<html lang>` é emitido no root
    layout, ACIMA do segmento `[locale]` e COMPARTILHADO por `/pt/*` e `/en/*`; numa navegação
    client-side do App Router os layouts compartilhados não re-renderizam, então a página trocaria
    de idioma com o `lang` antigo grudado (SC 3.1.1). O `<a>` resolve por construção.
  - **O cookie `NEXT_LOCALE` NÃO é gravado pelo componente** — confirmado lendo `src/proxy.ts`: o
    middleware o regrava na requisição seguinte, e a navegação de documento inteiro garante que
    essa requisição aconteça. Sem isso o seletor precisaria escrever o cookie por conta própria.
  - **Sem `useSearchParams`**, que obrigaria fronteira `<Suspense>` em toda página pré-renderizada.
    O `href` renderizado carrega só o CAMINHO; o clique simples lê a URL VIVA (`window.location`) —
    o que ainda captura o que o `history.replaceState` do explorador de produtos escreveu, invisível
    para `useSearchParams`. Clique com modificador (nova aba) cai no href cru, sem os filtros: é a
    degradação aceitável; o inverso (href com query congelada no SSR) mentiria.

**(c) Acesso ao login do portal, separado do item "Portal ROCO".** O item de nav "Portal ROCO"
aponta para `/{locale}/representantes` — PRÉ-CADASTRO público, que não é login. Quem já é
representante não tinha nenhum caminho para `/{locale}/portal/login` a partir do site. Entra um
botão só de ícone (`LogIn` do lucide) com nome acessível vindo do dicionário
(`navigation.portalLogin`), na barra em TODOS os tamanhos — é destino de tarefa de quem já tem
conta e vale o toque único.

**(d) Rodapé reorganizado em DUAS BANDAS sobre a mesma grade.** Antes: UMA coluna de `1.5fr`
acumulava logo + tagline + telefone + e-mail + endereço da matriz + descrição da filial + redes, ao
lado de três colunas de 1–2 links. Medido com as métricas reais do Inter servido pelo `next/font`,
o desnível era de 291–330px em toda largura — e o pior caso era ao GANHAR espaço: cruzando
1023→1024px a coluna perdia 39% da largura e ficava mais ALTA. Agora: banda 1 = marca + 3 colunas
de links; banda 2 = contato (canais, matriz, unidade fabril, redes), cada bloco com RÓTULO próprio
— a descrição da filial era um parágrafo solto colado sob o endereço da matriz e lia como
continuação dele, ou como erro. Todo bloco de prosa passou a compartilhar a constante `PROSE_BLOCK`
(`max-w-xs`), um teto que não depende do container; antes só a tagline tinha limite, e eram
justamente os dois endereços sem teto que empurravam a coluna para 10 linhas. Desnível final:
42–66px (banda 1) e 27–66px (banda 2). `footer.addressLabel` ("Blumenau e Gaspar — Santa Catarina,
Brasil") era CÓDIGO MORTO desde a entrada dos endereços dinâmicos — nenhum componente o lia — e foi
removido dos dois dicionários.

**Alternativas**: (a) resolver o tamanho da nav com `className` no header — rejeitado, fura a escala
e reabre a divergência que ela existe para fechar; (b) `<select>` nativo de idioma — destoa do tema
dark neon e força um `onChange` com navegação programática, perdendo o "abrir em nova aba"; rotas
traduzidas por locale (`/en/products`) — fora de escopo e exigiria mapa de segmentos + sitemap
duplo; (c) reaproveitar o item "Portal ROCO" para o login — rejeitado, são públicos diferentes
(candidato a representante vs. representante com conta); (d) manter 4 colunas e só apertar a
primeira — rejeitado, o desnível cresce justamente quando há mais espaço.

**Justificativa**: pedido explícito do stakeholder em 2026-08-30 (fonte da nav grande demais,
rodapé quebrando, falta de seletor de idioma e de acesso ao login). `localeNames` já existia em
`src/i18n/config.ts` desde a fundação do projeto e nunca havia sido usado.

**Impacto**: componentes novos `src/shared/components/nav/{language-switcher,portal-login-link}.tsx`
e módulo puro `src/shared/lib/locale-path.ts` (com testes); `site-header.tsx` ganha o bloco de
controles à direita da nav, separado por um divisor; `mobile-menu.tsx` hospeda o seletor de idioma
abaixo de `lg` (ação rara, e a barra de 320px já divide espaço entre logotipo, login e hambúrguer);
dicionários ganham `navigation.language.action`, `navigation.portalLogin` e
`footer.contact.{title,headquartersLabel,plantLabel}`, e perdem `footer.addressLabel`.
**O breakpoint de colapso segue em `lg` (1024px), agora por MEDIDA e não por impressão**: com os
dois controles novos o conjunto (5 rótulos + divisor + seletor + botão) mede 728px em pt e 709px em
en a 1024px, contra 868px disponíveis — folga de 140/159px; a barra só deixaria de caber abaixo de
~900px. Subir para `xl` seria esconder uma barra que cabe.

### Correções da revisão adversarial deste mesmo pacote (2026-08-30)

**(1) O menu mobile trancava a rolagem da página ao cruzar o breakpoint.** `MobileMenu` é escondido
por CSS (`<div className="lg:hidden">` no `SiteHeader`), e `display:none` **não desmonta o React**:
`open` ficava preso em `true`, o cleanup do efeito nunca rodava e o `<body>` seguia com
`overflow:hidden`. Como o botão, o backdrop e o painel estão TODOS dentro do subárvore escondido,
não sobrava nenhum controle visível para destravar — TODA rota de `(site)` ficava sem rolagem.
Reproduz girando um iPad de retrato para paisagem com o menu aberto (1024px é exatamente o iPad Pro
em retrato), ou arrastando a janela do desktop de 1000 → 1100px. Correção: o efeito passa a
observar `window.matchMedia("(min-width: 64rem)")` e fecha o painel ao cruzar. Escolhida em vez de
uma classe `max-lg:overflow-hidden` porque esta dependeria do scanner do Tailwind v4 gerar o
utilitário a partir de um literal em `.tsx`. **A trava de scroll entrou nesta mesma branch**, então
a armadilha inteira é nova em relação à `main` — não é dívida herdada.

**(2) O `aria-label` do seletor de idioma anulava o `<span lang>`.** Pelo algoritmo de nome
acessível, `aria-label` (passo 2C) encerra a computação antes do conteúdo da subárvore (passo 2F):
o `<span lang="en">` nunca era consultado e o nome virava uma string plana no idioma do DOCUMENTO —
"English" pronunciado com fonemas portugueses, exatamente o que o docblock do componente afirmava
ter resolvido. Marcação morta prometendo o que não entregava. Correção: remover o `aria-label` e
deixar o nome vir do CONTEÚDO (`<span class="sr-only">` com a ação + `<span lang>` com o autônimo).
O nome acessível resultante é BYTE-IDÊNTICO ao anterior ("Mudar idioma: English"), então não há
regressão de WCAG 2.5.3 (Label in Name). `aria-labelledby` teria o mesmo defeito — também achata
para string única. O separador vive DENTRO do texto `sr-only` porque dois `<span>` adjacentes são
conteúdo "phrasing" e a composição do nome não insere espaço entre eles.

**(3) O telefone do rodapé abria o WhatsApp com o nome acessível "(47) 3335-2012" e ícone de
telefone.** O mesmo `href` (`wa.me/…`) aparecia DUAS vezes no rodapé com nomes diferentes — uma como
o número (ícone `Phone` do lucide, `aria-hidden`) e outra como "ROCO no WhatsApp" no bloco de redes.
Isso é 3.2.4 (Identificação Consistente) e 2.4.4 (propósito do link pelo nome). A duplicação é NOVA
nesta branch: o `readSetting` anterior fazia `String(v)` sobre o jsonb → `"[object Object]"` → o
`JSON.parse` lançava → `{}`, e o bloco de redes nunca renderizava. Correção: `aria-label` composto
("ROCO no WhatsApp: (47) 3335-2012", reaproveitando `footer.socialNames.whatsapp`, que já existia
nos dois locales) e troca do ícone `Phone` pelo `WhatsappIcon` já desenhado no arquivo. **NÃO virou
`tel:`**: `src/db/seed.ts` descreve `contact.phone` como canal de WhatsApp da matriz, não linha de
voz — discar poderia dar em nada.

**(4) "Ligamos pra você" no RODAPÉ apontava para o mesmo destino de "Fale conosco".** Este pacote
criou o placeholder `#ligamos` justamente porque o caminho literal no dicionário estava quebrado
(404 em EN, sem prefixo de locale em PT), e migrou o item da NAV — o link do RODAPÉ com o rótulo
idêntico ficou em `#contato`. Dois links de rótulos diferentes e destino byte-idêntico, e o de
callback perdia a intenção: o lead chegava ao RD Station como `contato_geral` em vez de
`ligamos_pra_voce`. Correção: `footer.columns[2].links[1].href` → `"#ligamos"` nos dois dicionários.
Aproveitado para uniformizar o rótulo EN, que aparecia como "We call you" na nav e "We'll call you"
no rodapé — mesmo item com dois nomes na mesma página.

**Não corrigido, e por quê**: a descrição da unidade fabril renderiza em PORTUGUÊS na versão em
inglês, sem `lang="pt"` (SC 3.1.2). É real, mas PRÉ-EXISTE a este pacote byte a byte (vem de
`692ae7c`) e não tem correção local: `site_settings` é chave-valor SEM dimensão de locale, então
hoje não existe caminho para traduzir o dado. Fica em `progress.md` como backlog, pelo mesmo
critério com que a revisão de 2026-08-25 recusou o achado do "fail-closed sem Redis".

**Verificação**: TUDO por medida e por HTML servido — **não houve verificação visual nesta sessão**
(a extensão do navegador estava desconectada; ninguém abriu a página). Larguras de barra calculadas
com as métricas reais do arquivo Inter servido pelo `next/font` (hmtx + HVAR em wght 500); o resto
por `curl` + parse dos anchors, cabeçalhos e `<option>` do HTML real. O julgamento estético do
resultado continua PENDENTE DE OLHO HUMANO.

## 2026-08-30 — Carrinho de cotação multi-produto: modelo de dados, RD Station, resolução server-side, hidratação, WhatsApp, nav e rate limit

**Contexto**: pedido do stakeholder — "carrinho basico de montagem de produtos para envio de dúvidas,
que será formatado para enviar ao e-mail/whatsapp/RD Station... de inicio pode ficar em cache no
próprio navegador do usuário, mas que tenha um carrinho no próprio menu tbm". É um carrinho de
COTAÇÃO/DÚVIDAS, não e-commerce: sem preço, sem checkout. A pessoa junta N produtos navegando e
dispara UMA submissão com a lista inteira ao time comercial, reaproveitando o caminho de captura de
lead já construído em `POST /api/contact` (INSERT síncrono ANTES dos canais, RD Station + Resend
best-effort em paralelo, rate limit fail-closed) em vez de inventar um segundo caminho.

**(1) Modelo de dados: tabela filha `contact_submission_items`, não jsonb nem texto livre.**
`contact_submissions` guarda hoje UM produto em três colunas soltas (`product_slug`/`product_name`/
`product_sku`). Para N itens, a decisão é uma tabela filha `contact_submission_items` (id uuid,
`submission_id` FK `contact_submissions.id` com `onDelete: cascade`, `product_slug`, `product_name`
— snapshot resolvido no servidor, nunca cru do cliente —, `product_sku`, `quantity` integer NOT NULL
default 1, `sort_order` integer NOT NULL default 0 para preservar a ordem de montagem do carrinho,
`created_at`). O `contact_subject` enum ganha o valor `"cart"` **no FIM da lista**
(`["call_back","quote","general","catalog","cart"]`) — mesma regra já documentada no comentário de
topo de `src/db/schema/contact.ts` (valor no meio força recriação completa do tipo pelo drizzle-kit).
Migration nova `drizzle/0009_*.sql` (gerada por `npm run db:generate`), aplicada sobre a 0008 mais
recente.
**Alternativas**: (a) coluna `jsonb` com o snapshot da lista inteira — rejeitada: o projeto usa jsonb
em UM único lugar (`site_settings`), e ali é DELIBERADAMENTE genérico (config chave-valor 1-por-site);
para dado transacional e relacional como itens de um pedido de cotação, toda a base do projeto é
tabela relacional normalizada (representatives, materials, hero_slides, contact_submissions em si) —
uma tabela filha é o padrão da casa, não uma exceção; também abre a porta, de graça, a um relatório
futuro (`GROUP BY product_slug` = produtos mais cotados), que jsonb exigiria migrar depois. (b)
serializar a lista dentro de `message` (texto livre) — rejeitada de propósito: perde toda estrutura,
inviabiliza validação de quantidade por item, e o próprio `message` já tem um contrato diferente (é
o corpo livre opcional do formulário, não um payload estruturado).
**Justificativa**: consistência com o restante do schema (tabelas relacionadas, nunca blobs para dado
que tem forma própria); baixo custo (uma tabela pequena, sem índices além da FK); mantém intacto tudo
que já existe para os 4 assuntos atuais (nenhuma coluna de `contact_submissions` muda de sentido).
**Impacto**: `src/db/schema/contact.ts` ganha a tabela + o valor de enum; barrel `src/db/schema/
index.ts` já reexporta `./contact` (sem mudança ali). Nova migration só ADITIVA (nenhuma coluna
existente é alterada/removida).

**(2) RD Station: campo customizado NOVO `cf_produtos_carrinho` (STRING) + `conversion_identifier`
próprio — nenhum limite oficial documentado, ancorado no único número que a API do RD publica perto
do assunto.** Pesquisa dedicada (WebFetch em `developers.rdstation.com/reference/conversao` e
`/reference/post_platform-contacts-fields`) confirmou: a Conversions API não documenta NENHUM limite
de tamanho para o VALOR de um campo `cf_*`; o único `data_type` com suporte a múltiplos valores é
`STRING[]`, mas sem nenhum exemplo de uso via `POST platform/conversions` — arriscado adotar sem
sandbox para validar. Decisão: criar `cf_produtos_carrinho` como `STRING` simples (não `STRING[]`),
populado com a lista concatenada (`"SKU 123 - Produto A (x2); SKU 456 - Produto B (x1)"`), truncada
em **1000 caracteres** com sufixo `"; (+ lista completa por e-mail)"` quando ultrapassa — o teto vem
do único número real que a doc do RD publica nas vizinhanças (`label` do campo tem máx. 1000 chars;
NÃO é prova de que o VALOR aceita exatamente isso, é o ponto de ancoragem disponível). Assunto `cart`
ganha `conversion_identifier: "carrinho_cotacao"` (string livre, sem exigir cadastro prévio — mesmo
padrão dos 4 identificadores existentes em `CONVERSION_IDENTIFIERS`).
**Alternativas**: (a) reaproveitar `cf_produto_interesse` (já existente, single-product) também para
o carrinho — rejeitada: o campo teria semântica inconsistente no painel do RD (às vezes "nome do
produto", às vezes "lista de N produtos separada por ponto-e-vírgula"), dificultando relatório/filtro
de quem consome o CRM depois; (b) `STRING[]` desde já — adiada por falta de exemplo documentado,
reavaliar se o suporte/sandbox do RD confirmar o contrato; (c) não truncar — rejeitada, ausência de
teto documentado é exatamente o motivo de definir um teto de engenharia, não de dispensá-lo.
**Impacto**: `cf_produtos_carrinho` é UM CAMPO NOVO que o stakeholder precisa criar À MÃO no painel do
RD (Configurações > Campos personalizados), ao lado de `cf_cnpj`/`cf_produto_interesse`/`cf_origem`
já pendentes (nenhum dos quatro tem credencial provisionada ainda — RD Station API Key segue
pendente). Baixo risco: o retry gracioso já existente em `rd-station-send.ts` (2026-08-25) já trata
QUALQUER `cf_*` ausente removendo todos e reenviando — o carrinho herda essa proteção sem mudança de
código ali. Números 1000/1900(ver item 5) são de ENGENHARIA, não contrato oficial — registrar para
revisitar se o suporte de qualquer uma das duas plataformas confirmar um teto real.

**(3) O servidor nunca confia na lista do carrinho — resolução em lote, nunca N idas ao banco por
item avulso.** Nova função `getPublicProductsBySlugs(slugs: string[])` em `src/server/lib/
public-products.ts`, reaproveitando `assembleProducts` (o mesmo helper já usado por listagem/detalhe)
com `inArray(products.slug, slugs)` + os mesmos filtros `published && active` — UMA query com `IN`,
não um loop de `getPublicProductBySlug`. `contactSchema` ganha `items: z.array(z.object({ slug:
z.string(), quantity: z.number().int().min(1).max(9999) })).min(1).max(20)`, exigido só quando
`subject === "cart"` (`superRefine`); os demais assuntos continuam com o `productSlug` singular de
sempre, sem nenhuma mudança de contrato. Na rota, slug que não resolve (produto removido, despublicado,
ou forjado) é DESCARTADO em silêncio da lista final — mesmo critério já aplicado ao `productSlug`
singular hoje —, mas se a resolução zerar a lista inteira (todo mundo caiu), a rota responde 400
`{ error: "cart_empty" }` ANTES de gravar qualquer linha: diferente do caso singular (onde um produto
que sumiu só empobrece o contexto de um lead que ainda faz sentido), um carrinho sem nenhum item
resolvido não é um lead, é um formulário vazio. Teto de 20 itens / 9999 unidades por item: bound de
custo da query em lote (mesma ordem de grandeza de UMA página de `/produtos`, que já roda sem limite
dedicado) e do tamanho das mensagens (RD/WhatsApp, ver itens 2 e 5).
**Alternativas**: (a) resolver item a item com `getPublicProductBySlug` em loop — rejeitada, N
round-trips ao Postgres por request quando uma única query com `IN` resolve tudo; (b) aceitar
silenciosamente um carrinho vazio e mandar lead sem produto nenhum — rejeitada, um "orçamento" sem
nenhum produto não ajuda o time comercial e confunde relatório; (c) sem teto de itens/quantidade —
rejeitada, é o mecanismo real de bound de custo (ver item 7, que dispensa um rate-limit dedicado
exatamente por causa deste teto).
**Justificativa**: doutrina já escrita em `contato/page.tsx` — "o cliente nunca é a autoridade";
estende o mesmo princípio de N=1 para N=20 sem introduzir uma classe nova de risco.
**Impacto**: `src/server/lib/public-products.ts` ganha a função em lote; `src/server/lib/
contact-submit.ts` ganha o campo `items` + validação condicional; `POST /api/contact` ganha o ramo de
resolução em lote + INSERT do pai e dos filhos dentro de UMA transação (`db.transaction`), com o MESMO
retry de `statement_timeout` (57014) já existente para o INSERT singular — o comentário de por que o
retry existe (migration com `ACCESS EXCLUSIVE` lock no boot) vale idêntico para a transação do
carrinho.

**(4) Hidratação do badge: estende o padrão de `ConsentBanner`, mas com `subscribe` de verdade — não
um no-op.** O `ConsentBanner` (2026-08-23) usa `useSyncExternalStore` com `subscribe` NO-OP porque o
consentimento é escrito uma vez (aceitar/recusar) e cada instância só lê o próprio estado. O carrinho
muda o tempo todo (adicionar de um card, remover na página do carrinho, zerar) e precisa notificar
MÚLTIPLOS assinantes simultâneos (badge no header, painel/página do carrinho, botões "adicionar" em
cada card) — um `subscribe` no-op deixaria o badge do header desatualizado depois de uma ação feita em
outra parte da árvore. Decisão: `src/shared/lib/cart-store.ts` implementa um singleton de módulo com
(a) estado em memória (fonte de verdade da aba), (b) um `Set` de listeners notificados por `emit()`
toda vez que `add`/`remove`/`setQuantity`/`clear` grava no `localStorage` (chave versionada
`roco_cart_v1` — versionar de propósito: uma mudança de shape futura não precisa migrar dado antigo,
só trocar de chave, mesmo espírito das chaves versionadas já usadas no portal, ex.
`SIDEBAR_COLLAPSE_STORAGE_KEY`), (c) listener do evento `storage` do `window` para sincronizar entre
ABAS abertas do mesmo navegador (bônus de robustez: duas abas do catálogo não divergem em silêncio).
`getSnapshot()` devolve sempre a MESMA referência de objeto até a próxima mutação (regra do "snapshot
estável" do React — sem isso, `useSyncExternalStore` re-renderiza infinito). `getServerSnapshot()`
devolve uma constante `EMPTY_CART` congelada — o badge nasce mostrando "vazio" no HTML do servidor e
reconcilia no primeiro paint do cliente, o MESMO idioma visual que o `ConsentBanner` já usa para nunca
piscar entre servidor e cliente. `localStorage` corrompido/forjado vira carrinho vazio, nunca lança —
mesmo critério defensivo de `readUtmCookie`.
**Alternativas**: (a) copiar o `subscribe` no-op do `ConsentBanner` tal qual — rejeitada, já
demonstrado que não serve para múltiplos escritores; (b) Context API + Provider React — rejeitada,
exigiria um provider novo envolvendo TODO o route group `(site)` só para um dado que já mora fora do
React (localStorage), e o padrão da casa para estado externo já é `useSyncExternalStore`; (c) Zustand/
Redux — rejeitada, dependência nova para um carrinho "básico" com 4 operações.
**Impacto**: `src/shared/lib/cart-store.ts` (store + hooks `useCartItems`/`useCartCount`) — cross-cutting
de propósito (nav no `shared/`, cards de produto no `shared/`, página do carrinho no `modules/cart/`
todos precisam ler o mesmo estado), mesmo critério que já colocou `lead-origin.ts` em `shared/lib`.

**(5) WhatsApp: link `wa.me` continua CLIENT-ONLY (o visitante envia, não a ROCO) e carrega um RESUMO,
nunca a lista inteira.** Pesquisa dedicada (WebFetch em fontes técnicas — não há doc oficial da Meta/
WhatsApp sobre limite de caracteres do parâmetro `?text=` de `wa.me`) encontrou dois números
convergentes de fontes independentes e verificáveis: 2083 caracteres (limite legado Windows/IE,
`support.microsoft.com/en-us/help/208427`) e 2046 caracteres (Chrome falha SILENCIOSAMENTE ao abrir
uma Application Protocol URL maior que isso — exatamente o mecanismo acionado quando `wa.me` é aberto
com o WhatsApp Desktop instalado; fonte: arquivo IEInternals da Microsoft, `learn.microsoft.com/en-us/
archive/blogs/ieinternals/url-length-limits`). Nenhum dos dois é um contrato oficial do WhatsApp — são
os números mais sólidos disponíveis na ausência de um. Decisão: usar **1900 caracteres da URL FINAL
já codificada** (`https://wa.me/<numero>?text=<mensagem>`) como teto rígido de engenharia — abaixo dos
dois números encontrados, com margem. Como acentuação/espaço/quebra de linha inflam a string 2-3x ao
codificar, isso deixa ~600-700 caracteres de texto cru — insuficiente para 10-20 itens detalhados.
Por isso a mensagem do WhatsApp NUNCA lista tudo: mostra contagem total + até os primeiros itens que
couberem no teto + uma frase fixa ("lista completa enviada por e-mail/formulário"), function pura
`buildWhatsappCartMessage` (testável, sem I/O) que remove itens do fim até a URL codificada caber no
teto — mesmo padrão de "resumo + apontar para o canal completo" já usado em e-commerce para
compartilhar carrinho por link. O clique no botão de WhatsApp continua sendo o PRÓPRIO visitante
mandando a mensagem pelo seu WhatsApp (deep link `wa.me`, mesmo mecanismo do `WhatsAppFloat` já
existente) — não uma integração de servidor com a Business API (custo/infra fora de escopo para um
carrinho "básico").
**Alternativas**: (a) confiar no limite de ~65.536 caracteres de mensagem pessoal do WhatsApp
(número de consenso de comunidade, não documentado oficialmente) — rejeitada, esse teto só vale
DEPOIS que a mensagem chega ao composer; a URL falha antes disso; (b) não truncar e deixar o link
falhar silenciosamente em carrinhos grandes — rejeitada, é exatamente o sintoma que a pesquisa
antecipou; (c) integrar WhatsApp Business API para a ROCO enviar a mensagem automaticamente —
rejeitada, fora de escopo ("carrinho BÁSICO", sem infra de Business API hoje).
**Justificativa**: sem contrato oficial, o critério de engenharia precisa ser conservador e
documentado como tal, para ser revisitado se algum dia surgir confirmação oficial.
**Impacto**: `src/modules/cart/lib/cart-whatsapp.ts` (função pura `buildWhatsappCartMessage`, testada
com o teto `WA_ME_MAX_URL_LENGTH = 1900`); o botão de WhatsApp do carrinho é adicional ao envio por
`/api/contact` (que já dispara e-mail + RD Station com a lista completa) — as três "vias" do pedido do
stakeholder (e-mail, WhatsApp, RD Station) ficam cobertas, cada uma pelo canal apropriado: e-mail e RD
recebem tudo (servidor, síncrono, best-effort); WhatsApp recebe um resumo (client-side, o visitante
decide se manda).

**(6) Carrinho no menu: ícone com badge sempre visível na barra (todos os breakpoints) + página
dedicada `/{locale}/carrinho` (não drawer/modal).** O orçamento de largura da barra documentado em
`site-header.tsx` (728px pt / 709px en usados contra 868px disponíveis a 1024px — folga de 140-159px)
comporta um controle a mais: um botão redondo `size-10` (mesmo padrão de `PortalLoginLink`) com um
badge numérico consome ~40-48px, bem dentro da folga registrada — mas a MEDIÇÃO PRECISA SER REFEITA
depois do ícone entrar (não presumida): esta é uma tarefa explícita do `frontend`. O ícone fica no
MESMO grupo de controles sempre visíveis (ao lado de `PortalLoginLink`), em TODOS os breakpoints —
diferente do `LanguageSwitcher`, que só aparece na barra desktop e migra para dentro do painel
hambúrguer no mobile —, porque o carrinho é um indicador de tarefa em andamento que a pessoa quer
conferir a qualquer momento, e enterrá-lo dentro do hambúrguer contrariaria o pedido explícito do
stakeholder ("carrinho no PRÓPRIO menu"). O ícone é um LINK simples para `/{locale}/carrinho` (sem
dropdown/drawer próprio) — mantém o `SiteHeader`/`MobileMenu` sem estado novo de overlay. A página
`/{locale}/carrinho` é uma rota de verdade (com `generateStaticParams` retornando só os locales, como
`/contato` — o CARRINHO em si vive inteiramente no `localStorage` do cliente; só a submissão final
passa pelo servidor), reaproveitando a mesma linguagem visual dos outros formulários (`form-neon`,
glows dual-tone) e o mesmo tratamento de UTM/origem que `/contato`/`/catalogo` já têm
(`resolveLeadUtm`, `normalizeLeadOrigin`). `core/config/site.ts` ganha `CART_SEGMENT = "carrinho"` +
`cartPath(locale)`, entrando também no `capturesLeads` de `resolveDestination` e no `sitemap.ts`, pelo
mesmo padrão de `/contato`/`/catalogo`. `LEAD_ORIGINS` (`shared/lib/lead-origin.ts`) ganha o valor
`"carrinho"` — a origem de um lead de carrinho é o PRÓPRIO fluxo do carrinho (diferente de `/contato`/
`/catalogo`, onde a origem descreve de ONDE a pessoa veio ATÉ a página; aqui o carrinho já é o
funil inteiro, então a submissão é gravada com `origin: "carrinho"` diretamente, sem depender de
querystring). Botões "adicionar ao carrinho" nos cards de produto (`ProductCard`, compartilhado entre
home/listagem/relacionados) e no detalhe são Client Components pequenos (`AddToCartButton`) compostos
DENTRO de `ProductCard`/`ProductDetailView`, que continuam Server Components — o mesmo limite já
praticado no projeto (regra nº 8 do CLAUDE.md: interatividade isolada em `"use client"`, dados/i18n no
server).
**Alternativas**: (a) drawer/painel lateral que abre por cima da página — rejeitada, é o padrão de
overlay que o projeto deliberadamente ABANDONOU em 2026-08-24 (o "Entre em contato" era modal e virou
página própria; a razão registrada foi permitir link compartilhável, SEO e melhor UX mobile — as
mesmas razões valem aqui: alguém pode querer voltar ao carrinho por link direto, ou o time comercial
pode pedir para reabrir); (b) esconder o ícone dentro do hambúrguer no mobile — rejeitada, contraria o
pedido explícito de visibilidade constante; (c) quantidade ajustável já no card da listagem (stepper)
— rejeitada por ora ("carrinho BÁSICO", palavra do próprio stakeholder): adicionar sempre soma
quantidade 1, ajuste fino (incrementar/remover) fica só na página do carrinho, reduzindo a superfície
de interação nos componentes mais reutilizados do site.
**Justificativa**: pedido explícito do stakeholder + consistência com a decisão já tomada (2026-08-24)
de preferir páginas reais a overlays para fluxos de captura de lead.
**Impacto**: novo módulo `src/modules/cart/` (página, formulário de envio reaproveitando o padrão de
`ContactForm`, builders de mensagem); `src/shared/components/cart/` para as peças reusadas pela nav e
pelos cards (`CartNavLink` com badge, `AddToCartButton`); `SiteHeader`/`MobileMenu` ganham o novo
controle; `ProductCard`/`ProductDetailView`/`QuoteCtaButton` ganham o botão de adicionar ao lado do
"Solicitar orçamento" (os dois caminhos continuam coexistindo: pedir orçamento de UM produto
imediatamente, ou juntar vários no carrinho antes de mandar).

**(7) Rate limit: reaproveita os limites já existentes de `/api/contact` — nenhum limitador dedicado
novo.** A submissão do carrinho passa pelo MESMO `POST /api/contact` (mesmo `CONTACT_IP_RATE_LIMIT`
8/10min por IP e `CONTACT_GLOBAL_RATE_LIMIT` 200/5min global, ambos já `productionSafe: true`,
fail-closed). O custo extra de resolver até 20 produtos em lote (item 3) é UMA query com `IN` — mesma
ordem de grandeza de uma única página de `/produtos` (que hoje não tem NENHUM rate limit dedicado e
recebe tráfego bem maior). Avaliado e REJEITADO um limitador específico para o carrinho: o teto de 20
itens/9999 unidades (item 3) já é o mecanismo real que limita o pior caso de custo por request — um
rate-limit adicional resolveria um problema que o teto de itens já resolve, só que com mais uma
chave/janela Redis para operar e depurar, sem modelo de ameaça novo que o justifique (mesmo espírito
das duas recomendações REFUTADAS e registradas em 2026-08-25 para o pool do Postgres — não é
esquecimento, é decisão).
**Alternativas**: (a) limite dedicado mais apertado só para `subject: "cart"` — rejeitada pela
ausência de um custo real diferenciado (ver acima); (b) cobrar o rate limit por item do carrinho (ex.:
`max: 8` vira `max: 8 / itens`) — rejeitada, sobre-penalizaria quem manda MENOS carrinhos mas com MAIS
itens, sem relação com o risco real (abuso é por REQUISIÇÃO, não por item).
**Justificativa**: o teto estrutural (item 3) já bound o custo; um limitador a mais seria superfície
operacional sem ganho de proteção mensurável.
**Impacto**: nenhuma mudança em `src/server/lib/rate-limit.ts` nem nos limites de `route.ts` — só a
validação de `items` (item 3) e o teto de tamanho de mensagem (itens 2 e 5) fazem o trabalho de bound
de custo/abuso para este novo caminho.

## 2026-08-31 — Credencial do RD validada; e a premissa do "400 por campo customizado" está ERRADA

**O que aconteceu**: a integração com o RD Station passou a funcionar de ponta a ponta. A chave
anterior (32 chars hex) devolvia 401 em toda chamada; a nova (36 chars alfanuméricos, gerada em
Integrações → API Keys) responde 200 com `event_uuid`. Verificado nos dois níveis: chamada direta à
`POST https://api.rd.services/platform/conversions?api_key=…` e envio real por
`POST /api/contact` (201 → linha em `contact_submissions` com `rd_station_status = "sent"` e
`rd_station_event_uuid` preenchido). Nenhuma mudança de código foi necessária — o diagnóstico de que
o 401 era da CREDENCIAL, não da integração, se confirmou.

**Contexto de por que a chave errada apareceu**: o painel do RD expõe, em telas diferentes, um par
"token público / token privado" que pertence à **API legada 1.3** (`www.rdstation.com.br/api/1.3/…`)
e uma **API Key** que é a credencial da Conversions API atual (`api.rd.services`). São sistemas de
autenticação distintos, não variações do mesmo segredo — usar o token da 1.3 na Conversions API dá
401 sempre. A criação da API Key exige perfil Gestor ou Proprietário.

**CORREÇÃO da entrada de 2026-08-25 — o retry gracioso resolve um problema que não existe.**
Aquela entrada afirma: "campo customizado que ainda não existe no painel faz a API responder 400 e a
conversão INTEIRA se perde". **Isso não se confirma nesta conta.** Sonda executada em 2026-08-31
enviou cinco conversões, uma para cada um de `cf_campo_que_nao_existe_xyz` (nome deliberadamente
inventado), `cf_cnpj`, `cf_produto_interesse`, `cf_origem` e `cf_produtos_carrinho`: **as cinco
responderam HTTP 200 com `event_uuid`**, inclusive a do campo fictício. A Conversions API não valida
a existência de campo personalizado — ela **descarta em silêncio** o que não reconhece.

Consequências práticas:
1. **Nenhum lead se perde por campo faltando** — o risco que motivou o retry nunca se materializa
   por esta causa. O código do retry NÃO é removido: ele continua sendo a rede de segurança correta
   para um 400 de validação de qualquer outra natureza, e o custo dele é zero enquanto não dispara.
2. **`validation_retry_ok` deixa de ser o sinal de "falta criar `cf_*`"** que a entrada de 2026-08-25
   prometia. Aquela coluna nunca vai acusar campo ausente, porque o RD nunca reclama. O sinal
   REAL de que os campos existem é olhar um contato no painel do RD e ver os valores lá.
3. **Criar os quatro `cf_*` no painel continua obrigatório**, e agora com urgência maior, não menor:
   sem eles, CNPJ, produto de interesse, origem da seção e lista do carrinho são **descartados sem
   deixar rastro em lugar nenhum** — nem erro na API, nem coluna no nosso banco, nem linha de log.
   A falha é 100% silenciosa dos dois lados.

**Limite da verificação**: a API Key só autoriza eventos de conversão — `GET /platform/contacts/…`
responde 401 (`"The access token is missing"`, exige OAuth). Então **não foi possível confirmar por
API quais campos de fato gravaram no contato**. A conferência de que os `cf_*` existem e estão sendo
populados tem que ser feita a olho no painel do RD, abrindo um dos contatos de teste
(`teste-rd-integracao@roco.com.br`, `sonda-campos@roco.com.br`).

**Impacto**: nenhuma mudança de código. `.env` de desenvolvimento com `RD_STATION_API_KEY` válida;
produção ainda precisa da sua. O e-mail transacional segue `not_configured` (Resend sem chave) — o
lead é gravado e vai ao RD de qualquer forma, que é a garantia do desenho.

## 2026-08-31 — `cf_mensagem`: a mensagem escrita pelo visitante passa a chegar ao RD

**Decisão**: o campo livre `message` do formulário de contato passa a ser enviado ao RD Station no
campo personalizado `cf_mensagem`, que **já existia na conta** (o stakeholder listou os campos
cadastrados em 2026-08-31 e ele estava lá, sem consumidor nenhum do nosso lado).

**Por que isto era uma lacuna real, e não um enfeite**: até aqui a mensagem era gravada em
`contact_submissions.message` e interpolada no e-mail de notificação — e só. Como o Resend ainda
está sem credencial (`email_status = "not_configured"` em todo lead), na prática **o texto que a
pessoa escreveu não chegava a ninguém**: ficava numa coluna do Postgres que o time comercial não
abre. Quem trabalha o lead vive no RD, e lá o motivo do contato simplesmente não aparecia.

**Tratamento do valor** (`buildMessageSummary`, pura e testada):
- **Achata espaços em branco** — quebras de linha e espaços repetidos viram um espaço só. O campo
  personalizado do RD é exibido em UMA linha na ficha do contato, e o `<textarea>` produz quebras
  com frequência (`optionalMultilineField` passou a aceitá-las de propósito em 2026-08-25).
- **Teto de 1000 caracteres** (`MESSAGE_MAX_LENGTH`), mesmo número e mesmo raciocínio de
  `CART_SUMMARY_MAX_LENGTH`: o schema aceita até 2000, mas campo de CRM não é corpo de e-mail.
- **Corta no limite de PALAVRA**, nunca no meio dela, com sufixo `"… (mensagem completa por
  e-mail)"` — o texto íntegro continua em `contact_submissions.message` e no e-mail, que não têm teto.
- Omitido do payload quando não há mensagem (mesmo padrão condicional dos outros `cf_*`), e
  derrubado por `stripCustomFields` no retry como qualquer campo customizado.

**Alternativas**: (a) mandar no campo padrão de alguma anotação do RD — não existe slot padrão para
texto livre na Conversions API; (b) preservar as quebras de linha — rejeitado, o campo é de uma
linha e o resultado ficaria com espaçamento estranho na ficha; (c) mandar os 2000 caracteres sem
teto — rejeitado pelo mesmo motivo já registrado para o carrinho (nenhum limite de valor de `cf_*`
é documentado pelo RD, então o teto é decisão de engenharia, não contrato).

**Campos da conta que continuam SEM uso, deliberadamente**: `cf_seu_telefone` e `cf_whatsapp` — o
telefone já vai no campo PADRÃO `personal_phone`, que é melhor (não depende de cadastro e alimenta
os relatórios nativos do RD). `cf_departamento`, `cf_tipo`, `cf_representante`, `cf_bairro`,
`cf_seu_estado` e `cf_aniversario` não têm origem no formulário público. Duplicar dado em campo
customizado só criaria duas fontes de verdade para a mesma informação.

**Impacto**: `rd-station.ts` ganha `buildMessageSummary` + `MESSAGE_MAX_LENGTH` + o campo no tipo do
payload; 9 testes novos (1098 → 1107). Uma fixture de teste precisou de ajuste: o payload "sem
nenhum campo customizado" agora exige zerar também `message`. **Pendência que continua aberta**:
`cf_origem` NÃO existe na conta (é o único dos quatro que o código envia e o painel não tem) —
enquanto não for criado, a origem da seção do site é descartada em silêncio, pelo mecanismo
documentado na entrada anterior.

> Entradas vindas da `main` (linha de produção da landing, com o formulário do Mautic),
> trazidas pelo merge de 2026-09-30 — ver a última entrada deste arquivo.

## 2026-08-31 — Landing envia leads DIRETO ao RD Station, sem tirar o Mautic do caminho

**Decisão**: a landing em produção passa a encaminhar ao RD Station todo lead que o formulário do
Mautic aceitar. O formulário NÃO muda: continua postando para o Mautic exatamente como antes. O que
entra é um observador — quando o Mautic confirma o sucesso, os valores capturados são enviados a
`POST /api/rd-lead`, que fala com a Conversions API do RD do lado do SERVIDOR.

**Por que uma rota, e não um POST do navegador direto para o RD**: a `RD_STATION_API_KEY` é
credencial de servidor. Um `fetch` para `api.rd.services` feito do cliente a publicaria no
código-fonte da página para qualquer visitante. O Route Handler existe para o envio sair "direto ao
RD" sem expor a chave — é a única razão dele.

**O RD NÃO depende do Mautic sobreviver** (corrigido no mesmo dia, após a pergunta certa do
stakeholder: "a main não está mais enviando pro Mautic, correto?"). A primeira versão encaminhava
SOMENTE quando o Mautic confirmava sucesso — o que amarrava a chegada de lead no RD à saúde de uma
plataforma que a ROCO já decidiu abandonar (decisionLog 2026-08-23). No dia em que aquele servidor
fosse desligado, o formulário pararia de dar sucesso e o RD deixaria de receber lead NENHUM, sem
erro em lugar algum, porque o encaminhamento é silencioso por desenho. Agora há um segundo gatilho,
por TEMPO: passados 10 s do submit sem confirmação, o lead segue assim mesmo. Os dois caminhos são
deduplicados por uma ref — vence quem chegar primeiro. TRADE-OFF ACEITO: um envio que o Mautic
REJEITOU (captcha errado) também cai no caminho por tempo e vira lead no RD; é deliberado, porque
quem errou o captcha ainda digitou nome, e-mail e telefone reais, e lead com captcha errado vale
mais que lead nenhum. Verificado em 2026-08-31 que o servidor Mautic segue no ar e aceitando
(`form/generate.js?id=1` responde 200; um submit real redireciona para `/form/message`, que é o
caminho de sucesso dele).

**Por que MANTER o Mautic**: esta landing não tem banco (o `package.json` traz `next`, `react` e
pouco mais — nada de Postgres, Drizzle ou Redis), então não existe aqui o "grava o lead primeiro,
dispara os canais depois" do site novo. Sem o Mautic, uma indisponibilidade do RD faria o lead se
perder de vez. Com ele, o RD é um canal ADICIONAL sobre uma captação que já funciona: se o
encaminhamento falha, o lead continua no Mautic e o visitante nem fica sabendo (a rota responde 202
mesmo quando o RD recusa — o motivo fica só no log).

**Captura no SUBMIT, não no sucesso**: o SDK do Mautic limpa os campos ao concluir. Ler o formulário
dentro do callback de sucesso devolveria strings vazias de forma intermitente — seria uma corrida
contra o reset. Os valores são lidos na fase de CAPTURA do evento `submit`, antes de qualquer coisa
acontecer, e guardados numa ref até a confirmação chegar. A detecção de sucesso reaproveita a dupla
de sinais que `useCatalogDownload` já usava (callback `onResponseEnd` do SDK + classe
`mauticform-post-success` como reserva), sempre ENCADEANDO o handler anterior: a página de catálogo
tem dois observadores no mesmo formulário e nenhum pode apagar o outro.

**Mapeamento de campos**: `nome`+`sobrenome` → `name`; `email` → `email`; `telefone` →
`personal_phone`; `cidade` → `city`; `estado` → `state`; `cnpj` → `cf_cnpj`; `mensagem` →
`cf_mensagem`; a seção → `cf_origem`. `city`/`state` vão nos campos PADRÃO de propósito: a conta tem
um `cf_seu_estado`, mas duplicar num campo customizado o que a API já modela nativamente criaria
duas fontes de verdade e ficaria fora dos relatórios nativos do RD. `conversion_identifier` usa os
MESMOS valores do site novo (`download_catalogo`, `contato_geral`) para o histórico do RD não nascer
partido em dois vocabulários.

**Rate limit em MEMÓRIA**: janela fixa de 10 por IP a cada 10 min, com teto de chaves para IPs
rotativos não fazerem a `Map` crescer sem limite. O site novo usa Redis; aqui não há nenhum, e a
alternativa era deixar SEM limite uma rota pública que cria contato no CRM — spam de lead falso
direto na base comercial. Reiniciar o processo só zera os contadores, falhando para o lado
permissivo, que é o certo quando o custo de um falso positivo é perder lead real.

**Alternativas**: (a) captura automática de formulário do RD (o script de monitoramento já está na
página e o RD integra formulários sozinho) — rejeitada por não ser verificável daqui: o envio do
Mautic é AJAX com o `submit` sequestrado pelo SDK, e não há como confirmar que o tracker o
reconhece; a falha seria silenciosa; (b) substituir o Mautic pelo RD — rejeitada, deixaria a
captação sem rede de segurança numa landing sem banco; (c) portar o `/api/contact` do site novo —
impossível sem Postgres/Drizzle/Redis, que esta base não tem.

**Impacto**: arquivos novos `src/server/lib/{rd-station,rd-station-send}.ts`,
`src/app/api/rd-lead/route.ts`, `src/shared/components/contact-form/use-rd-lead-forward.ts`; props
novas `leadSubject`/`leadOrigin` no `MauticEmbed`; env `RD_STATION_API_KEY` documentada no
`.env.example`. CSP intocada — a chamada é para a própria origem, já coberta por `connect-src 'self'`.
⚠️ **Ao mesclar o site novo nesta branch, os módulos `rd-station*` daqui devem ser DESCARTADOS** em
favor dos de lá (que têm zod, testes e o schema de `contact-submit`), nunca mesclados: são o mesmo
conceito escrito para dois contextos, e esta versão só existe porque a landing não tem backend.

## 2026-09-21 — Pop-ups do RD Station: CSP revisada para renderização + remoção de botão próprio

**Decisão**: Liberar os pop-ups do RD Station (conta 811101) que estavam bloqueados pela CSP.
O loader `rdstation-tracking.tsx` já existia e injeta `https://d335luupugsy2.cloudfront.net/js/rdstation-popups/bricks/rdstation-popup.min.js` (host já em `script-src`). O script busca pop-ups via XHR em `https://popups.rdstation.com.br/popup/show.json`, envia conversões para `https://cta-redirect.rdstation.com/v2/conversions`, autocomplete de cidade usa `https://cidades.rdstation.com.br`, e HTML dos pop-ups carrega Google Fonts — nenhum desses hosts estava em `connect-src` ou `font-src`, criando falhas silenciosas. Mudança em `next.config.ts`: `connect-src` + 3 hosts RD; `style-src` + `https://fonts.googleapis.com`; `font-src` + `https://fonts.gstatic.com`. Auditoria do `rdstation-popup.min.js`: sem eval/`new Function`/iframes; clipboard usado só em botão "copiar cupom". Removido botão flutuante próprio de WhatsApp (`src/shared/components/whatsapp-float/` deletado, chave `whatsapp` dos dicionários), que duplicava a funcionalidade do pop-up flutuante do RD (id=6077326).

**Alternativas**: (a) desativar pop-ups completamente (limita contato); (b) autorizar todo domínio `*` em `connect-src` (contra defesa em profundidade); (c) usar máscara de telefone internacional (exigiria `script-src` com cdn.jsdelivr.net para `choices.js`).

**Justificativa**: Pop-ups do RD já são parte da estratégia de contato; desbloqueá-los melhora conversão. Google Fonts é load-bearing (pop-ups usam tipografia); os 3 hosts RD são específicos e auditáveis. Remover botão próprio de WhatsApp elimina redundância e reduz CSP/dependências.

**Impacto**: (1) `next.config.ts` (constante `RD_STATION_POPUP_HOSTS` + CSP); (2) `src/shared/components/whatsapp-float/` deletado; (3) `src/i18n/dictionaries/{pt,en}.json` sem chave `whatsapp`; `src/core/config/site.ts` `siteLinks.whatsapp` sem uso. (4) Pop-ups ativos: Newsletter (exit_intent, desktop, 1x/dia, id=6072461); WhatsApp (floating_button, desktop+mobile, id=6077326); "teste" (scroll, 1x/dia, id=9325167 — confirmar se deve pausar). (5) **Limitações conhecidas**: pop-up de scroll não dispara em hero (página ≤ 1 tela, sem rolagem); pop-ups reavaliam só no carregamento inicial (SPA não reavalia). (6) Se pop-up usar **máscara de telefone internacional ou campo cidade com autocomplete**, carrega `choices.js` de cdn.jsdelivr.net — exigiria liberar cdn.jsdelivr.net em `script-src` ou manter telefone sem máscara. (7) GA4 nos pop-ups exigiria googletagmanager.com. (8) **Verificado**: build verde; CSP header via `next start` conferido; XHR/img/font não violam política. **Não verificado**: smoke test no navegador (botão WhatsApp renderiza, console sem violação, cookies do RD).

**Decisões abertas**: pop-up "teste" de scroll (id=9325167, link para rds.land) deve ser pausado? Telefone com máscara internacional deve ser suportado?

## 2026-09-30 — Flags de produto "Destaque na home" e "Campeão de vendas"
**Decisão**: Colunas `featured` + `featured_order` + `best_seller` em `products` (migration `drizzle/0010_product_flags.sql`). O selo legado `top` virou a flag `best_seller`: a migration copia `top` → `best_seller` (57 produtos) e só depois apaga as linhas `top` de `product_badges`, na mesma transação. O importador mapeia `@TOP` para `bestSeller` só no INSERT (não desfaz curadoria). Vitrine da home (`getFeaturedProducts`): destaques na ordem do operador → sem destaques, campeões → sem campeões, mais recentes.
**Alternativas**: manter `top` como selo (duas fontes para a mesma informação); vitrine automática sem curadoria.
**Justificativa**: pedido explícito (spec 001, RF04–RF10); flag na própria linha do produto simplifica filtros, contagens e a vitrine.
**Impacto**: `products.setFlags`, `featuredList` e `reorderFeatured` (RBAC `products:update` + audit); filtros "Destaques / Campeões / Sem foto" na tabela do portal; selo com troféu (nome acessível "Campeão de vendas") no card e no detalhe; `GET /api/products?bestSeller=1`.

## 2026-09-30 — Conteúdo da home editável no painel
**Decisão**: Um documento jsonb por seção em `site_settings` (`home.layout`, `home.facade`, `home.about`, `home.categories`, `home.featured`, `home.portal-cta`), com schemas zod compartilhados em `src/modules/home/lib/home-content.ts`. Resolução: texto salvo no idioma da página || padrão do dicionário do mesmo idioma; campo ausente vale vazio (compatível para frente — um campo novo não invalida o que já foi salvo). Ordem e visibilidade das seções editáveis (o hero fica fixo no topo, com editor próprio). Links só via `isSafeHref` (bloqueia `javascript:`, `data:`, `//host`, espaços/controle). Leitura cacheada (tag `home-content`, 300 s) e toda mutação expira a tag na hora (`{ expire: 0 }`). A home chama `connection()` (sempre por requisição — sem isso o `next build` tentava ler o banco).
**Alternativas**: arquivo JSON fixo (só devs editam); uma coluna por campo (migration a cada campo novo); `"max"` na revalidação (a primeira visita após salvar mostraria o texto antigo).
**Justificativa**: pedido explícito ("todo o conteúdo da página principal deve poder ser controlado pelo painel", RF17–RF21); documento por seção evita sobrescrita cruzada entre editores; o dicionário continua sendo a fonte da copy padrão (regra nº 1).
**Impacto**: router `homeContent` (get/update/reset/presignImage/confirmImage; permissões `home_content:read/update`; audit); página `/portal/pagina-inicial` (lista de seções, editor por seção, "Restaurar padrão", gerenciador da vitrine); `src/app/[locale]/(site)/page.tsx` renderiza as seções resolvidas.

## 2026-09-30 — "Carrinho" renomeado para "Orçamento"
**Decisão**: Toda copy visível passa a "orçamento" ("Adicionar ao orçamento", "Meu orçamento", ícone de prancheta); rota `/{locale}/orcamento` com redirect 308 de `/:locale(pt|en)/carrinho`; origem de lead `orcamento` (forçada no servidor para `subject: "cart"`); `conversion_identifier` do RD `orcamento_lista_produtos`. Identificadores técnicos mantidos: `subject: "cart"`, o campo `cf_produtos_carrinho` (já criado na conta do RD) e a chave `roco_cart_v1` do localStorage.
**Alternativas**: renomear também os identificadores técnicos (migraria dados e campos do RD sem ganho para o visitante).
**Justificativa**: pedido explícito (RF22–RF24): o visitante monta um pedido de orçamento, não uma compra.
**Impacto**: dicionários, página do orçamento e ícone do header; itens ganham miniatura (`image` saneado); `sitemap.ts`; rótulos novos no e-mail de notificação.

## 2026-09-30 — Navegação fluida com View Transitions + header persistente
**Decisão**: `SiteHeader` sobe para o layout `(site)` (não remonta entre páginas) e o conteúdo fica num `<ViewTransition>` do React (Next 16.3), com crossfade curto, header ancorado e morph da imagem do card para a capa do detalhe; `prefers-reduced-motion` desliga tudo. Hero com setas laterais (padrão WEG), indicadores de progresso, pausa, teclado e arraste; carrossel genérico (`src/shared/components/carousel`); detalhe com breadcrumb, "voltar" que restaura a listagem (sessionStorage), galeria com setas/miniaturas e produto anterior/próximo da categoria; paginação numerada; "voltar ao topo"; busca no header e no menu mobile.
**Alternativas**: animação de rota com framer-motion (remonta a árvore e o header); sem transições.
**Justificativa**: pedido explícito ("arrows de navegação… navegação mais fluida", RF11–RF16).
**Impacto**: páginas do `(site)` deixam de renderizar o próprio `SiteHeader`; tipos do React canary em `src/types/react-canary.d.ts`.

## 2026-09-30 — Busca pública multi-termo sem acento + filtros laterais
**Decisão**: `matchAllTerms` (`src/server/lib/sql-like.ts`): todas as palavras (até 6), em qualquer coluna (SKU, nome PT/EN), sem acento/caixa via `translate(lower(coalesce(col,'')))` — sem a extensão `unaccent`. `/produtos` ganha barra lateral (gaveta no mobile) com busca ao vivo, categorias com contagem e filtro "só campeões", sincronizados com a URL. Caracteres de controle viram espaço (`?search=%00` dava 500). Espaço de chaves do cache público fechado: categoria desconhecida → lista vazia sem tocar cache nem banco; só `page ≤ 200` e `perPage ∈ {20, 1}` são cacheados; busca livre nunca é cacheada.
**Alternativas**: extensão `unaccent` (migration com privilégio no banco de produção); busca por frase exata (o comportamento anterior — "flexivel gas" não achava "FLEXÍVEL PARA GÁS").
**Justificativa**: pedido explícito (RF25, RF27) e revisão de segurança (chave de cache controlada pela querystring).
**Impacto**: `GET /api/products` aceita `bestSeller`; contagens por categoria e de campeões cacheadas (tag `products`); a busca do portal (`products.list`) usa o mesmo helper.

## 2026-09-30 — Portal do operador: shell reescrito + dashboard + editor da home
**Decisão**: Shell com logo sensível ao tema (duas imagens alternadas por CSS), menu em grupos (Visão geral, Catálogo, Relacionamento, Site, Administração), busca de produtos na sidebar (Ctrl/⌘+K), sidebar recolhível (store externo com `useSyncExternalStore`, sem mismatch de hidratação), `buildPortalShellProps` como ponto único das props do shell e logout voltando ao login no mesmo idioma. Dashboard com indicadores clicáveis (publicados, destaques, campeões, sem foto, cadastros para revisar, solicitações dos últimos 30 dias — cada um conforme a permissão), atalhos, solicitações recentes e saúde do catálogo. Produtos: filtros na URL (fonte da verdade), miniatura, destaque/campeão em um clique, "ver no site / copiar link / WhatsApp", formulário por seções. Caixa de **Solicitações** (`/portal/solicitacoes`, `leads:read`, somente leitura; detalhe auditado como `leads.view`; a lista não devolve e-mail/telefone).
**Alternativas**: manter o shell anterior (props repetidas em cada página); dashboard só com contagens estáticas.
**Justificativa**: pedido explícito ("painel intuitivo e com bons recursos para o operador/representante", RF26, RF28–RF31).
**Impacto**: rotas novas `/portal/pagina-inicial` e `/portal/solicitacoes`; permissão `leads:read`; todo texto do shell e das configurações nos dicionários.

## 2026-09-30 — Foto da fachada da ROCO após o hero
**Decisão**: Seção nova `home.facade` logo após o hero: imagem da fachada, eyebrow, título, texto curto e CTA opcional, tudo editável. Imagem padrão em `public/images/home/fachada-roco.jpg` (recorte do render oficial), trocável no painel por upload para o R2 (`site/home/<uuid>`), servida por `next/image` com `loading="lazy"`.
**Alternativas**: seção fixa no código (não editável).
**Justificativa**: pedido explícito ("seção de fachada da fábrica breve pra dividir o conteúdo", RF17).
**Impacto**: `home-facade.tsx` + `facade-parallax.tsx`; upload pelo mesmo `homeContent.presignImage/confirmImage` das imagens dos cards de categoria (o hero tem fluxo próprio).

## 2026-09-30 — Brand assets: logos 2D/3D, favicon, tema claro do portal
**Decisão**: Logos novas processadas por `scripts/build-brand-assets.mjs` (recorte do alfa, sem padding) para `public/images/logos/`: branca no header, com slogan no rodapé/login, 3D no hero, azul no tema claro do portal. Originais em `docs/marca/logos-originais/`. Favicon e ícone Apple pela convenção de arquivo do App Router (`src/app/icon.png`, `apple-icon.png`).
**Alternativas**: usar os PNGs originais direto (padding e tamanhos inconsistentes); favicon declarado à mão no metadata.
**Justificativa**: pedido explícito (RF01–RF03); script reprodutível para a próxima troca de marca.
**Impacto**: 5 PNGs em `public/images/logos/` + 2 ícones em `src/app/`; o metadata raiz deixou de declarar ícones.

## 2026-09-30 — Atualização de dependências: Next 16.3.0 → 16.3.7, sharp 0.35.3 → 0.35.5
**Decisão**: Atualizar pelos advisories publicados em 2026-09: GHSA-2xp9-vwfh-vxw4 (RCE no otimizador de imagem com AVIF), GHSA-p293-qw3h-jr36 (RCE em servidor Windows) e GHSA-rgj7-g3m4-5g8c (libheif no sharp). `eslint-config-next` acompanhou; `baseline-browser-mapping` 2.11.26 (moderado). `npm audit --omit=dev` = 0.
**Alternativas**: mitigar sem atualizar (bloquear o loader HEIF do sharp e restringir `remotePatterns`).
**Justificativa**: mesma política do upgrade de 2026-08-09 (CVE crítica → atualizar); só patch-level.
**Impacto**: 43 linhas no lockfile, todas desse grupo; build de produção verde com 16.3.7.

## 2026-09-30 — Flag `NEXT_PUBLIC_RDSTATION_TRACKING_ENABLED` desligada nos builds locais
**Decisão**: A flag vira ARG do Dockerfile; `scripts/docker-build.cmd` e `docker-compose.yml` passam `false`; o build de produção sem o arg segue LIGADO (inalterado). Antes, a imagem local carregava o script real da conta ROCO e a navegação de teste entrava no lead scoring do RD.
**Alternativas**: manter como estava (dados de teste na conta real).
**Justificativa**: mesmo raciocínio já aplicado ao Mautic (`NEXT_PUBLIC_MAUTIC_TRACKING_ENABLED=false` no build local).
**Impacto**: build-arg novo; nenhuma mudança em produção.

## 2026-09-30 — Embalagens: todas aparecem, sem "padrão"
**Decisão**: Regra do stakeholder: "as embalagens podem ser compostas, não tem embalagem padrão; todas cadastradas precisam aparecer". Site: cada embalagem no detalhe do produto com descrição gerada de tipo + quantidade ("Blister — 12 unidades por embalagem"; "Peça avulsa — Vendida por unidade"), EAN quando existe, contagem ao lado do título e a nota "Este produto é vendido em todas as embalagens abaixo"; a API pública deixa de expor `isDefault`. Portal: a tabela de produtos lista TODAS (antes só a `is_default`), o checkbox "Padrão" saiu do formulário (a coluna fica como legado do importador, devolvida intacta ao salvar) e o formulário acusa embalagem repetida (tipo + quantidade) antes do banco.
**Alternativas**: texto livre por embalagem editável no portal (exigiria migration e proteção contra a reimportação, que apaga e recria as embalagens) — fica para quando o stakeholder pedir.
**Justificativa**: pedido explícito; a planilha do ERP só traz tipo, quantidade e EAN (1.749 embalagens em 737 produtos), então a descrição é gerada.
**Impacto**: `src/shared/lib/packaging.ts` (`sortPackagings` tipo → quantidade, `describePackaging`); textos em `products.packagingInfo`.

## 2026-09-30 — Cache do catálogo com expiração imediata em edição
**Decisão**: Toda mutação de catálogo feita no portal (criar, editar, excluir, publicar, destaque/campeão, ordem da vitrine, imagens) expira a tag `products` com `{ expire: 0 }` em vez de `"max"`. Com `"max"` a primeira visita depois de salvar mostrava a versão antiga — sintoma relatado: "a embalagem cadastrada não aparece". O sync em lote do ERP continua com `"max"`.
**Alternativas**: manter `"max"` (a mudança só aparece na segunda visita).
**Justificativa**: o operador salva e confere o site em seguida; edição manual é rara.
**Impacto**: `IMMEDIATE_EXPIRY` em `src/server/trpc/routers/products.ts`; a visita seguinte à edição regenera a página de forma bloqueante (custo aceito).

## 2026-09-30 — Painel centralizado em largura única
**Decisão**: O `PortalShell` envolve todas as páginas num contêiner centralizado de até 1280 px (`PORTAL_CONTENT_MAX_WIDTH`). Saíram os `maxWidth: 1200` alinhados à esquerda do painel e das boas-vindas; os formulários do onboarding ficaram centralizados.
**Alternativas**: largura por página (o conteúdo "pulava" de lugar a cada navegação).
**Justificativa**: pedido explícito ("as páginas do painel estão alinhadas à esquerda, centralize o conteúdo").
**Impacto**: só layout; nenhuma mudança de dados.

## 2026-09-30 — Materiais do representante: biblioteca por setor + gestão separada
**Decisão**: `/portal/materiais` é UMA rota com DUAS telas: gestão (CRUD) para `materials:create` e biblioteca somente-leitura para `materials:read`. Biblioteca (`MaterialsLibrary` + `src/modules/portal/lib/materials-library.ts`): busca sem acento, filtro por assunto com contagem, seções na ordem política comercial → logística → contatos → treinamento → outros (categoria vazia ou desconhecida cai em "outros"), cards com tipo, tamanho, data e selo "Novo" (14 dias), faixa "Publicados recentemente" só com 5+ materiais. Menu do representante: Boas-vindas, Materiais, Cadastro, Produtos ("Painel" saiu: só redirecionava). Boas-vindas: "Materiais recentes" (4 últimos + "Ver todos") logo abaixo do hero. Admin: "Ver como representante" (`?visao=representante`). Notícias/comunicados: o stakeholder decidiu não criar agora.
**Alternativas**: duas rotas separadas; manter a lista corrida no fim das boas-vindas (era onde o material "sumia").
**Justificativa**: pedido explícito ("acesso do representante aos materiais… harmonioso e setorizado").
**Impacto**: item "Materiais" no menu de quem só lê; `materials.listPublished` sem URL presignada no payload.

## 2026-09-30 — Link estável de material com rota autenticada
**Decisão**: `GET /api/portal/materials/[id]/download?modo=abrir|baixar` confere sessão + `materials:read` NO CLIQUE (rascunho só para `materials:create`; para os demais, 404), gera URL do R2 de 60 s com `Content-Disposition` seguro (RFC 6266/5987, nome com acento preservado — `src/server/lib/content-disposition.ts`) e responde 303; sem sessão, 303 para o login no idioma do cookie `NEXT_LOCALE`, voltando à biblioteca; `Cache-Control: no-store`. Antes a página embutia URLs presignadas de 5 min, que venciam com a aba aberta — o clique dava erro do R2 e o material parecia não existir.
**Alternativas**: URLs presignadas mais longas (vazam por mais tempo e ainda vencem); refetch periódico da lista.
**Justificativa**: garantir que o representante sempre consiga abrir o material publicado.
**Impacto**: Route Handler novo; testes do `Content-Disposition`; rota verificada no navegador e por curl (303 → R2, sem sessão → login, material apagado → 404).

## 2026-09-30 — Migration 0011: garantia de permissões no boot
**Decisão**: `drizzle/0011_ensure_portal_permissions.sql` (custom, idempotente — `INSERT … ON CONFLICT DO NOTHING`) cria as permissões `materials:*`, `home_content:read/update` e `leads:read` e as concessões que o seed faria (admin: todas; sales_manager: materials create/read/update + home_content + leads:read; representative: materials:read). Como as migrations rodam no boot do container, cada ambiente recebe as concessões uma única vez, no primeiro boot com o código novo, sem depender de alguém rodar `npm run db:seed`. Não remove nada.
**Alternativas**: só o seed manual (já tinha sido esquecido); rodar o seed a cada boot (reescreveria dados do admin e do site a cada deploy).
**Justificativa**: o representante logava e não via os materiais; sem `materials:read` a consulta responde FORBIDDEN. No banco local a permissão existia (sintoma não reproduzido); foram corrigidas as três causas possíveis (permissão ausente, material só no fim da página e sem menu, link vencido). Representante ainda não aprovado continua sem perfil — intencional.
**Impacto**: journal com 12 migrations (0000–0011); testado: grant removido → `drizzle-kit migrate` → grant de volta.

## 2026-09-30 — Upload de imagem da home: presign com tipo/tamanho assinados + HEAD
**Decisão**: O presign das imagens da home (fachada e cards de categoria) assina `content-type` e `content-length` (opt-in `sizeBytes` em `getPresignedUploadUrl`): o R2 só aceita o PUT com exatamente o tipo e o tamanho declarados. No `confirmImage` e no `update` o servidor confere o objeto GRAVADO (HEAD: JPEG/PNG/WebP, extensão da chave, ≤ 10 MB) e apaga o que estiver fora do contrato. A limpeza de imagens órfãs olha todos os documentos da home antes de apagar.
**Alternativas**: validar só o que o cliente declara (o presigner não assina `content-type` por padrão — qualquer arquivo passava).
**Justificativa**: revisão de segurança de 2026-09-30 (RNF02).
**Impacto**: validado contra o R2 real — PUT correto 200; PUT com outro tamanho ou outro tipo recusado; confirm antes do upload → "Imagem não encontrada"; "Restaurar padrão" apaga a órfã. Hero, produtos, materiais e documentos seguem sem a assinatura (backlog).

## 2026-09-30 — Filtros combinados na listagem de produtos, redes sociais por @perfil e "Portal ROCO"
### Parte A: vários filtros ao mesmo tempo em `/produtos`
**Decisão**: pedido do stakeholder — selecionar vários filtros simultaneamente, nas categorias e no
"Buscar no catálogo", com Enter liberando o campo para o próximo termo. Semântica: **categorias em
OU** (produtos de qualquer categoria marcada), **termos de busca em E** (cada termo refina) e os
grupos (busca × categorias × "só campeões") entre si em E. Enter — ou o botão "+" — fixa o texto
como chip; o texto ainda no campo já filtra ao vivo como mais um termo, então fixá-lo não muda o
resultado nem dispara requisição. Na URL, parâmetros repetidos (`?category=a&category=b&search=x
&search=y`) — links antigos com um valor continuam valendo. Até 5 chips (`MAX_SEARCH_CHIPS`),
até 6 valores de `search` na querystring (5 chips + o texto do campo), 80 caracteres por termo.
Na PÁGINA, categoria inexistente na URL é ignorada (link antigo mostra o catálogo inteiro com
"Todos os produtos" marcado, em vez de lista vazia sem filtro visível); na API, se TODAS forem
desconhecidas a lista volta vazia, como antes.
**Alternativas**: (a) termos em OU — fixar o termo digitado mudaria o resultado, e um "filtro" que
amplia a lista confunde; E é a convenção de refinar por palavra-chave; (b) cachear combinações de
categorias — espaço de chaves grande (subconjuntos × páginas), controlado por quem monta a URL;
(c) corrigir a navegação (Parte B) trocando `history.replaceState` por `router.replace` —
re-executaria a consulta no servidor a cada tecla.
**Impacto**: módulo puro `src/modules/products/lib/listing-filters.ts` (30 testes) com a
normalização e `readListingState`, a MESMA leitura da URL no SSR da página e no cliente.
`getPublicProductList` mudou a assinatura para `{ categories?, searchTerms?, bestSeller?, page?,
perPage? }`; termos juntados em `matchAllTerms` com teto de 12 palavras (`MAX_SEARCH_WORDS`, novo;
o padrão de 6 de `MAX_SEARCH_TERMS` segue para o portal); cache só sem busca e com no máximo 1
categoria. `GET /api/products` lê com `getAll`. Componentes: `search-terms-field.tsx` (novo),
`filter-chip.tsx` (extraído), `products-filters.tsx` (categorias como caixas de marcação; a
gaveta do mobile não fecha ao marcar). De passagem: os relacionados do detalhe pediam `perPage` 9,
fora de `CACHEABLE_PER_PAGE`, e rodavam sem cache a cada visita — `RELATED_PRODUCTS_LIMIT` agora é
exportado e 9 entrou na lista cacheável.

### Parte B: a URL como fonte da verdade no explorador (dois bugs pré-existentes)
**Decisão**: achados na verificação no navegador: (1) com filtros aplicados, clicar em "Produtos"
no menu deixava a lista filtrada numa URL limpa — o servidor mandava props de MESMO valor que a
primeira carga e a comparação de props não detectava a navegação; (2) filtrar, abrir um produto e
voltar pelo navegador mostrava a URL filtrada com a lista inteira — em voltar/avançar o roteador do
App Router restaura a renderização em CACHE, anterior às mudanças feitas com `replaceState`.
Correção em `products-explorer.tsx`: os filtros vêm da URL (`useSearchParams` + `readListingState`);
as URLs que o explorador escreve entram numa fila e o eco delas é ignorado; qualquer outra mudança
de URL é navegação externa e é adotada; se a renderização do servidor não corresponde à URL
(`matchesServerRender`; página além do fim conta como a mesma quando o servidor a limitou), busca
os itens certos. A busca de adoção é agendada com `setTimeout` dentro do efeito, por causa da
regra de lint `react-hooks/set-state-in-effect`.
**Alternativas**: chave de remontagem por renderização do servidor — resolveria (1) mas não (2),
porque o voltar restaura props antigas.
**Impacto**: verificado no navegador — "Produtos" no menu limpa; voltar do detalhe restaura filtros
e resultados; `?page=999` cai na última página sem chamada extra à API; console sem aviso de hidratação.

### Parte C: cadastro de redes sociais "o máximo intuitivo" (`/portal/configuracoes`)
**Decisão**: pedido explícito do stakeholder. O bloco "Redes sociais" já tinha quatro campos que só
aceitavam URL completa; agora cada campo aceita o que o operador souber digitar — link (com ou sem
`https://`/`www.`), `@perfil` ou só o nome (Instagram/YouTube), nome da página como aparece no link
(LinkedIn → `/company/<nome>`), número com DDD (WhatsApp; 10–11 dígitos ganham o DDI 55 →
`wa.me`). Função pura `normalizeSocialLink` (`src/modules/portal/lib/site-settings-form.ts`),
usada pela TELA antes de gravar, devolve o link canônico ou o motivo do erro (`invalid`,
`wrongNetwork` — link de outra rede no campo errado —, `invalidPhone`, `tooLong`). O que vai para
`social.links` é o link canônico; formato de armazenamento inalterado, sem migration.
**Alternativas**: gravar o texto cru digitado — o rodapé só entende URL completa; manter só a
validação de URL — exigia do operador montar o link certo de cada rede.
**Impacto**: UI com ícone da rede, placeholder e dica com exemplo, "Link no site: {url}", botão de
testar o link e de apagar, atalho "Usar o telefone do bloco Contato" no WhatsApp vazio e prévia
"Como aparece no rodapé do site"; erro por rede bloqueia o salvar do bloco. Chaves novas em
`portal.settings`: `fields.<rede>.placeholder`, bloco `social.{linkPreview,test,clear,
useContactPhone,footerPreview,footerPreviewEmpty}` e `form.errors.{wrongNetwork,invalidHandle,
invalidWhatsapp,tooLong}`. `site-settings-form.test.ts`: 22 testes (+8). Nada foi salvo durante a
validação (alterações descartadas).

### Parte D: "Força de Vendas" → "Portal ROCO"
**Decisão**: pedido do stakeholder — o nome passa a ser "Portal ROCO" em todo texto visível:
chamada da home (`home.portalCta.headline`, antes "Força de Vendas ROCO" / "ROCO Sales Network"),
rodapé (antes "Portal ROCO — Força de Vendas"), descrição no editor da home e `portal.shell.appName`
em pt (antes "ROCO Portal", vai no título das abas do portal). O botão da chamada, que dizia
"Portal ROCO", virou "Faça seu pré-cadastro" / "Pre-register now" para não repetir o título.
**Impacto**: só dicionários; destino inalterado (`/{locale}/representantes`, pré-cadastro).

## 2026-09-30 — Paginação numerada no portal, imagens do produto no site (exibir/capa) e download dos originais
Pedido do stakeholder (4ª rodada): "adicionar a paginação, carregar mais não é um bom padrão", código
limpo com componentes reaproveitáveis, dados de teste cadastrados, marcar nas imagens enviadas o que
vai para a listagem do site e liberar aos representantes o download de TODAS as imagens dos
produtos sem perda de qualidade.

### Parte A: paginação numerada nas listas do portal
**Decisão**: "Carregar mais" sai de Produtos; as quatro listas do portal (Produtos, Solicitações,
Representantes e Usuários da tela de Perfis) passam a usar o MESMO rodapé, `PortalPagination`
(`src/modules/portal/components/shared/portal-pagination.tsx`): o `TablePagination` do MUI com as
ações trocadas por páginas numeradas (`Pagination`, primeira/última, 1 vizinha; no celular só
primeira/anterior/atual/próxima/última) e "itens por página" 20/50/100. Os textos vêm do locale do
tema (ptBR/enUS) — nenhuma copy no componente — e a conversão 1-based ↔ 0-based fica dentro dele.
Em Produtos, `?page=`/`?perPage=` na URL (fonte da verdade, `history.replaceState` lendo a URL
viva); filtro novo volta à página 1 mantendo o tamanho; o servidor limita a página ao intervalo real
(`clampPage`) e a URL adota a página efetiva; trocar de página rola até o topo da tabela.
`products.list` passou de `limit`/cursor para `page`/`perPage` (1–100, padrão 20) com retorno
`{ items, total, page, perPage }`; os filtros do servidor foram extraídos para
`src/server/lib/portal-product-filters.ts`, compartilhados com o resumo e o ZIP de imagens.
**Alternativas**: (a) manter "Carregar mais" — rejeitado pelo stakeholder: não dá para ir a uma
página específica, a posição se perde ao voltar e a lista cresce sem fim; (b) rolagem infinita —
mesmos problemas; (c) um componente de paginação por tela — duplicaria comportamento e textos.
**Justificativa**: pedido explícito; um componente só para as quatro listas.
**Impacto**: helpers puros `src/modules/portal/lib/pagination.ts` (`PORTAL_PER_PAGE_OPTIONS`,
`DEFAULT_PORTAL_PER_PAGE = 20`, `pageCountOf`, `clampPage`, `parsePaging`, `applyPaging`) com
testes. Representantes: trocar status, região, "incluir desabilitados" ou a busca volta à página 1
(antes ficava numa página que podia não existir); `DEFAULT_REPRESENTATIVES_PER_PAGE` removido.
Verificado no navegador (737 produtos): `?page=3` → "41–60 de 737"; `?page=99` → URL adota
`?page=37`; 50 por página → 15 páginas; "Campeões" ligado na página 2 → página 1 com 50 ("1–50 de 57").

### Parte B: o operador escolhe quais imagens vão ao site e qual é a capa
**Decisão**: coluna `product_images.show_on_site boolean NOT NULL DEFAULT true` (migration
`drizzle/0012_product_images_show_on_site.sql`; todas as imagens existentes continuam no site). O
site (`assembleProducts`, ponto único das consultas públicas) só lista imagens visíveis, na ordem
`sort_order, created_at`; a capa da listagem é a PRIMEIRA visível. No cadastro do produto, cada
imagem tem "Exibir no site" (`products.setImageVisibility`), "Usar como capa"
(`products.setCoverImage`: leva ao início da ordem e marca visível, numa transação), baixar o
original e remover, com chips "Capa da listagem" / "No site" / "Só no portal" (esmaecida). Na fila
de upload, "Exibir no site" é marcável antes do envio (`confirmImageUpload` aceita `showOnSite`,
padrão true). Tudo vale na hora (não espera "Salvar"), com audit (`product_images.setVisibility`,
`product_images.setCover`) e expiração imediata da tag `products`. Permissão nova
`product_images:update` (só admin).
**Alternativas**: (a) apagar a imagem que não deve ir ao site — perde o original que o representante
precisa baixar; (b) uma flag de "capa" separada da ordem — duas fontes de verdade (a ordem já
define a galeria); (c) arrastar para reordenar — mais caro de construir; "Usar como capa" resolve o
pedido (escolher o que vai à listagem).
**Justificativa**: pedido explícito ("as imagens que vão aparecer no site precisam ser selecionáveis").
**Impacto**: tabela de produtos com "{n} no site" sob o total de fotos e chip "Nenhuma no site"
(alerta se publicado); filtro rápido "Sem foto no site" (`hasSiteImage=false`); o indicador
"publicados sem foto" do painel conta só imagens visíveis. **`show_on_site` é curadoria, não sigilo**:
o bucket é público e a URL de toda imagem sai para quem tem `products:read` (ver progress.md, Riscos).
Verificado: ligar a imagem oculta e "Usar como capa" refletiram na hora na API e no detalhe; o
estado original foi restaurado em seguida.

### Parte C: download dos originais (representante, gerente comercial e admin)
**Decisão**: permissão `product_images:download` (admin, sales_manager, representative), no seed E
na migration idempotente `drizzle/0013_product_images_permissions.sql`. Duas rotas autenticadas
(sessão + permissão conferidas NO CLIQUE, helper compartilhado `src/server/lib/portal-route-auth.ts`):
- `GET /api/portal/products/images/[imageId]/download` — 303 para URL do R2 de 60 s com
  `Content-Disposition: attachment` e o nome original do arquivo.
- `GET /api/portal/products/images/zip` — `?product=<uuid>` (arquivos na raiz) ou os filtros da
  listagem (uma pasta por produto `"{SKU} - {nome}"`; sem filtro, o catálogo inteiro de produtos
  ativos). ZIP em streaming com `client-zip` 2.5.1 no modo "store": bytes originais, sem
  recompressão. Arquivos numerados na ordem da galeria; imagem que não abre no R2 vira item de um
  relatório em texto dentro do ZIP. Tetos: 3000 arquivos / 2 GiB (413); 20 ZIPs por 10 min por
  usuário (429); no máximo 2 ZIPs simultâneos por usuário e 5 por processo (429, `download-slots.ts`);
  2 min sem progresso encerram o download. Audit `product_images.download` com escopo, filtros,
  contagens e bytes.
Na tela: botão "Baixar imagens" no topo de Produtos com resumo ANTES de baixar ("617 imagens
originais de 593 produtos (336 MB)") e galeria "Imagens de {produto}" (coluna Fotos ou menu da
linha) com cada original e "Baixar todas (ZIP)".
**Alternativas**: (a) URL presignada na página — vence com a aba aberta (lição de 2026-09-30 nos
materiais); (b) montar o ZIP em memória ou em disco — memória/disco proporcionais ao catálogo;
(c) só download avulso — "baixar todas as imagens" viraria centenas de cliques; (d) recomprimir
para reduzir o ZIP — contraria "sem perder qualidade".
**Justificativa**: pedido explícito; streaming mantém a memória constante.
**Impacto e lições**:
- Um objeto do R2 por vez: o catálogo levava 340 s, quase tudo espera pelo primeiro byte (~0,3 s
  por GET). Com 4 objetos abertos à frente (`PREFETCH_WINDOW`): 35 s (617 imagens, 336 MB, local),
  conferido byte a byte com os originais (sha256).
- `transformToWebStream()` (= `Readable.toWeb`) + cancelamento soltava `uncaughtException
  ERR_INVALID_STATE` a cada download abortado (visto com o `ChecksumStream` do SDK) →
  `src/core/storage/pull-stream.ts` (`toPullStream`, leitura por demanda).
- `pipeThrough(transform, { signal })` não cancela a fonte quando ninguém lê o outro lado (o abort
  espera a escrita pendente) → repasse próprio `cancelOnAbort`. O client-zip não encerra o gerador
  de entradas no cancelamento → a limpeza (arquivo em cópia + abertos à frente) fica num wrapper nosso.
- Verificado como representante (script com login real, dev e container): mutação de visibilidade
  403; avulso 303; ZIPs de produto, de filtro e do catálogo válidos; 3 downloads abortados sem erro.
- **Decisão de produto pendente**: o representante baixa imagens de produtos ativos NÃO publicados
  (coerente com a listagem do portal, onde já os vê).

### Parte D: dados de teste persistentes
**Decisão**: `npm run db:seed:qa` (`src/db/seed-qa.ts`) cria, só em banco local (host localhost,
127.0.0.1, ::1 ou `postgres`; `host`/`hostaddr` na querystring recusados), um representante
APROVADO (`representante.teste@roco.local`; e-mail sempre de domínio `.local`; senha só em
`QA_REPRESENTATIVE_PASSWORD` no `.env.local`), imagens de teste nos SKUs 1000 e 1001 (uma visível,
uma só no portal em 3000 px) e dois materiais publicados "(TESTE)" (PDF e PNG). Idempotente pelo
prefixo `qa-teste-`; `--remover` apaga o que o script criou (R2 + banco + a conta).
**Alternativas**: (a) dados de teste no `db:seed` — iriam para produção; (b) cadastrar à mão pelo
painel a cada validação — lento e sem remoção garantida.
**Justificativa**: pedido explícito ("deixe materiais de testes cadastrados para validar").
**Impacto**: `src/db/script-env.ts` (`repoRoot`, `loadEnvFiles`, `requireEnv`) compartilhado com o
importador de imagens; `.env.example` documenta as duas variáveis (vazias).

### Parte E: revisão de segurança desta rodada
Revisão OWASP pelo agente `security`: 0 crítico, 1 alto, 4 médios, baixos.
- **Corrigido no mesmo dia**:
  - (M) **Zip Slip**: o nome de pasta de reserva era o SKU cru — SKU `"../.."` (ERP ou cadastro)
    gerava `../../01-foto.png`. Agora todo segmento passa pelo saneador e `buildImageZipEntries`
    recusa qualquer caminho inseguro (`isSafeZipPath`).
  - (M) **ReDoS**: `/[.\s]+$/` sobre `namePt` sem limite custava tempo quadrático (medido: 40k
    caracteres → 690 ms por chamada). Agora a entrada é cortada antes de qualquer regex e o recorte
    final é um laço.
  - (M) **ZIPs simultâneos sem teto** esgotavam os 50 sockets do cliente S3 compartilhado (~13 ZIPs
    parados). Agora há teto por usuário/processo em memória — o recurso é local ao processo — e um
    tempo máximo sem progresso.
  - (B) `imagesSummary` sem `includeInactive` (o resumo conta exatamente o que o ZIP leva);
    filtros no audit do ZIP; `seed-qa` endurecido; controles bidi e nomes reservados do Windows
    tratados no saneador.
- **Registrado, não corrigido**:
  - (A, pré-existente e latente) role `representative` concedida no 1º login Google, antes da
    aprovação, e não removida na reprovação — dormente sem `AUTH_GOOGLE_*`; corrigir antes de
    ligar o SSO.
  - (M) `show_on_site` não é sigilo.
  - (B) Pendências menores:
    - download avulso sem audit/rate limit;
    - rate limit do ZIP fail-open (decisão: o teto de simultâneos em memória protege sem Redis);
    - GET do ZIP com efeito colateral;
    - SDK sem timeout de requisição;
    - índice em `product_images(product_id)`.

## 2026-09-30 — Contas: confirmação de e-mail, redefinição de senha por link e Google oculto
Pedido do stakeholder (5ª rodada): ocultar o acesso Google por enquanto e tornar a criação de conta e a
recuperação de senha confiáveis, com links por e-mail e os devidos cuidados de segurança — SMTP com as
variáveis prontas no `.env` para ele preencher. (A discussão das embalagens GS1 foi só documentada:
`memory-bank/specs/002-embalagens-gs1.md`, em espera.)

**Decisão**:
- **Google oculto por flag**: `AUTH_GOOGLE_ENABLED` (liga só com `"true"` E `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET`;
  `src/core/auth/google.ts`). Desligado, o provider nem é registrado (`/api/auth/providers` lista só
  credentials) e o botão some do login. Mantém dormente o achado ALTO da 4ª rodada (role `representative`
  concedida no 1º login Google).
- **Confirmação de e-mail no pré-cadastro**: `POST /api/representatives/register` cria o `user` com
  `emailVerified` nulo e o representante em `draft`; o link sai por e-mail depois da resposta (`after()`).
  Só a confirmação leva o cadastro a `submitted` (fila do admin). O login por senha recusa conta não
  confirmada com aviso próprio (`?error=email_not_verified`, com link de reenvio) — SÓ depois de a senha
  conferir; senha errada segue com o erro genérico.
- **Redefinição de senha por link**: `/{locale}/portal/esqueci-senha` → e-mail → `/{locale}/portal/redefinir-senha`.
  Grava bcrypt 12 e `passwordChangedAt`, invalida os outros links de reset e manda o aviso "Sua senha foi
  alterada". O JWT guarda `authAt`; na revalidação (≤ 5 min) a sessão cai se a senha mudou depois do login.
- **Tokens** (`account_tokens`, migration `drizzle/0014_account_tokens.sql`): 32 bytes aleatórios em
  base64url, só o SHA-256 no banco, validade 24 h (confirmação) / 60 min (reset), uso único por UPDATE
  condicional, e pedir outro link invalida os anteriores. O token vai no FRAGMENTO do link (`#token=`): não
  chega a servidor, log, proxy nem Referer; a página o tira da barra de endereço, confere sem consumir e só
  consome no clique do botão (antivírus e pré-visualização de e-mail que abrem o link não gastam o token).
- **Anti-enumeração**: esqueci-senha e reenviar confirmação respondem igual exista ou não a conta, e o
  e-mail sai depois da resposta (o tempo não denuncia). Limites fail-closed por IP (cobrado ANTES de ler o
  corpo) e por e-mail (hash do e-mail normalizado na chave do Redis).
- **CNPJ compartilhado entre pré-cadastros não confirmados**: vários podem usar o mesmo CNPJ — nenhum apaga
  o outro (`isUnconfirmedPreRegistration`); o primeiro a confirmar entra na fila; os seguintes ficam com o
  e-mail confirmado, fora da fila (`cnpjConflict`), e são avisados para falar com a ROCO. CNPJ de cadastro
  confirmado continua 409. E-mail repetido continua 409.
- **Limpeza sem job agendado**: a cada pré-cadastro (`after()`), `purgeStaleAccountData` apaga as contas de
  pré-cadastros do site que nunca confirmaram em 7 dias (mesmas condições acima + `onboardingStep = 0`) e
  os links usados/vencidos há mais de 30 dias.
- **Política de senha única** (`src/shared/lib/password-policy.ts`, navegador e servidor): NIST SP 800-63B —
  mínimo 8 caracteres, máximo 72 BYTES (limite do bcrypt), sem regra de composição; recusa as mais comuns,
  repetições, sequências e o nome do e-mail ou pedaços dele (separados por `. _ - +`, com 4+ letras).
- **E-mail por SMTP** (`nodemailer` 10.0.10): envs `SMTP_*`, `MAIL_FROM`, `MAIL_REPLY_TO` (criadas vazias no
  `.env` local). Links montados de `AUTH_URL` → `NEXT_PUBLIC_SITE_URL`, nunca do cabeçalho Host. A saudação
  usa só o primeiro nome, só com letras.

**Alternativas**: link mágico sem senha (mudaria o login inteiro); token na querystring (vaza em log,
proxy e Referer); Resend também para as contas (o stakeholder pediu SMTP); manter o CNPJ preso por
cadastro não confirmado (um e-mail digitado errado o prenderia); apagar o pré-cadastro não confirmado ao
chegar outro com o mesmo CNPJ (primeira versão desta rodada — um terceiro poderia apagar o cadastro
pendente de outra empresa; trocado na revisão de segurança); substituir o cadastro pendente com o MESMO
e-mail (trocaria a senha de quem ainda vai clicar no link).
**Justificativa**: pedido explícito; a confirmação impede cadastro com e-mail alheio ou inexistente na fila
do admin, e o reset por link substitui o "fale com a ROCO" de quem esquece a senha.
**Impacto**:
- 5 rotas JSON `POST /api/account/{token, verification/resend, verification/confirm, password/forgot,
  password/reset}` (limites no techContext) e 3 páginas públicas do portal (`confirmar-email`,
  `esqueci-senha`, `redefinir-senha`), liberadas no `src/proxy.ts`.
- Migration 0014: tabela `account_tokens`, coluna `user.passwordChangedAt` e `emailVerified = now()` em
  TODAS as contas que já existiam (ninguém fica trancado no deploy; `emailVerified` já existia, vinda do
  adapter do Auth.js). Seed: o admin nasce confirmado.
- Lista de representantes do admin com o selo "E-mail não confirmado".
- **SMTP é obrigatório em produção**: sem ele o desenvolvimento mostra o e-mail no console, mas a produção
  só registra `[mailer] SMTP não configurado` — ninguém confirma o pré-cadastro nem troca a senha.

### Revisão de segurança desta rodada (agente `security`, 2026-09-30)
0 crítico, 0 alto, 3 médios, 9 baixos, 9 informativos. **Corrigido no mesmo dia**:
- (M1) Pré-cadastro como disparador de e-mail com a marca da ROCO e texto do atacante no nome: o nome aceita
  só letras (acento, espaço, apóstrofo, ponto, hífen; `isValidPersonName`), a saudação usa só o primeiro nome
  higienizado (`greetingName`) e há limite por caixa de destino (3/h, sem o `+tag` — `mailboxRateLimitKey`).
- (M2) Login: o teto GLOBAL (30 tentativas/5 min para todo mundo) travava o login de todos, inclusive do
  admin — trocado por limite por IP (20/5 min); o limite por e-mail (5/5 min) passou a usar o hash do e-mail.
- (M3) Login fail-closed (`productionSafe`); a tela explica "muitas tentativas" e "indisponível"
  (`?error=rate_limited|unavailable`) sem revelar se a conta existe.
- (B1) Conta inexistente/sem senha também roda o bcrypt (hash fixo) — o tempo não denuncia a conta.
- (B3) Substituição destrutiva por CNPJ trocada por cadastros coexistentes + conflito na confirmação + limpeza.
- (B4) `representatives.review` só aprova/reprova cadastro `submitted` com e-mail confirmado.
- (B5) A promoção à fila só acontece quando a confirmação é AGORA, só para o pré-cadastro do site
  (`onboardingStep = 0`) e com CNPJ, telefone e razão social válidos.
- (B6) Logs sem parâmetros: o pré-cadastro loga só o código do erro do banco; o SMTP troca endereços por
  `<e-mail>` (`describeMailError`).
- (B8) Corpo das rotas de conta limitado a 16 KiB (`readJsonBody`); o pré-cadastro passou a exigir JSON e
  cobra o teto global e o por destinatário só depois do parse.
- (I5) `callbackUrl`/caminho do login recusam barra invertida e caractere de controle.
- **Achado na validação**: o tRPC devolvia ao cliente a mensagem ORIGINAL de erro inesperado — com o Drizzle,
  a consulta SQL com os parâmetros. Agora `errorFormatter` troca por `internal_error` só nos erros
  inesperados (`isUnexpectedError`, `src/server/lib/trpc-errors.ts`) e a produção passou a logar path +
  código do banco. E a busca por nome/e-mail da lista de representantes dava 500 (a contagem não fazia o JOIN
  com `user`) — corrigido.
- **Registrado, não corrigido** (ver progress.md, Riscos): 409 de e-mail/CNPJ existente (B2, aceito), IP do
  `X-Forwarded-For` (B7, infra), confirmação de cadastro alheio sem mostrar a empresa (B9), backfill que
  marcou como confirmados pré-cadastros antigos (I1), CSP de `/portal` com `'unsafe-inline'` e CDNs do RD
  (I3), lista curta de senhas comuns (I4), `AUTH_URL` https obrigatório em produção e `NODE_ENV=production`
  em staging (I6/I7), sem MFA (I8), sem auditoria de pedidos de reset/reenvio (I9), rastreio de clique do
  provedor SMTP reescrevendo o link (H5).

## 2026-09-30 — Aviso de "cadastro em análise" no portal
**Decisão**: quem entra no portal SEM nenhum perfil (`isAwaitingAccess`: o pré-cadastro espera a aprovação,
que é quem concede a role `representative`) não vê mais o painel vazio: `/portal` mostra
`PendingAccessPanel` com a situação lida no servidor (`getPendingAccessRecord`) — em análise (data do
envio, empresa, etapas enviado → análise → acesso liberado), aprovado mas a sessão ainda sem o perfil (até
5 min; "saia e entre de novo"), reprovado (com a observação da análise), rascunho (link para concluir),
CNPJ já em análise noutro cadastro (`cnpjConflict`) ou conta sem cadastro. Data por extenso no fuso de
Brasília (`formatSubmittedDate`).
**Alternativas**: banner em todas as páginas do portal (quem não tem perfil só acessa o painel); mandar
e-mail na aprovação (fica como sugestão — não pedido).
**Justificativa**: pedido explícito ("deixe um alerta no acesso dele pra ele não ficar perdido").
**Impacto**: textos em `portal.pendingAccess`; testes de render nos dois idiomas e em todos os estados.

## 2026-09-30 — Área de atuação do representante com a base de localidades do IBGE
**Decisão**: a "região" de texto livre vira ÁREA DE ATUAÇÃO escolhida numa base do IBGE — um campo de busca
único para estados inteiros, regiões (MESORREGIÕES: "Vale do Itajaí", "Oeste Catarinense") e cidades,
quantos precisar (até 60). Escolha do stakeholder entre três modelos (só estados; estados + cidades;
estados + regiões + cidades).
- **Base**: `scripts/build-ibge-localidades.mjs` baixa da API de localidades do IBGE e grava
  `src/shared/data/ibge-localidades.json` (27 estados, 137 mesorregiões, 5.571 municípios; ~200 KB, ~57 KB
  comprimido) — versionado, sem depender da API do IBGE no ar. O navegador a carrega sob demanda (import
  dinâmico, só quando o campo aparece); o servidor a importa para validar.
- **Dado**: tabela `representative_territories` (kind `state|region|city`, código IBGE, UF; migration
  `drizzle/0015_representative_territories.sql`) — o admin filtra por estado pela UF. `representatives.region`
  continua com o resumo legível ("Paraná · Vale do Itajaí — SC · Blumenau — SC"), então as listas e os
  cadastros antigos de texto livre seguem funcionando.
- **Onde**: wizard (passo território), conclusão do cadastro no 1º acesso, edição do admin (a área só vai no
  salvamento se o admin mexer — não apaga o texto livre dos cadastros antigos, que aparece como referência) e
  o filtro "Estado de atuação" da lista (no lugar do "Filtrar por região", que derivava as opções só da
  página carregada). O servidor recusa código que não está na base (`invalid_territory`).
**Alternativas**: chamar a API do IBGE em tempo real (dependência externa na tela e na CSP); regiões
intermediárias de 2017 no lugar das mesorregiões (os nomes do comercial são os das mesorregiões); tabelas
de estados/cidades no banco (migration de ~5.700 linhas sem ganho sobre o arquivo); jsonb no representante
(filtrar por UF ficaria sem índice).
**Justificativa**: pedido explícito ("ter regiões e etc já pré-cadastradas… base de cidades, estados… IBGE").
**Impacto**: `src/shared/lib/territory.ts` (busca sem acento — sigla acha o estado, UF no fim filtra —,
validação, resumo) e `territory-schema.ts`; `src/server/lib/representative-territory.ts`;
`TerritoryPicker` (`src/modules/portal/components/shared/`); textos em `portal.territory`. 14 nomes são
iguais entre mesorregião e cidade ("Campinas — SP"): a sugestão mostra o tipo, o chip da região leva
"· Região" e a chave é o código IBGE. O `db:seed:qa` dá ao representante de teste "Vale do Itajaí — SC ·
Curitiba — PR".

## 2026-09-30 — "Baixar Catálogo" leva sempre ao catálogo online
**Decisão**: Pedido do stakeholder: o botão "Baixar Catálogo" da home deve levar sempre a `https://catalogo.roco.com.br/catalogo-roco`. A constante `ONLINE_CATALOG_URL` (`src/core/config/site.ts`) virou o padrão de `siteLinks.catalog`; `NEXT_PUBLIC_CATALOG_URL` só troca esse endereço. Todo `#catalogo`/`/catalogo` resolvido por `resolveDestination` (CTA do slide do hero, CTA de reserva do hero e o link "Baixar catálogo em PDF" do rodapé) vai para lá, em nova aba (`externalProps`) e sem `?origem=` (a origem só é anexada às páginas internas de captura). A página própria `/{locale}/catalogo` (formulário + PDF) continua no ar e no sitemap, sem botão apontando para ela.
**Alternativas**: (a) só preencher `NEXT_PUBLIC_CATALOG_URL` no build — depende de cada ambiente lembrar da variável; (b) usar a configuração "Catálogo em PDF" do portal (`site_settings` `catalog.pdf-url`) — ela só alimenta o download da página `/catalogo` depois do formulário, não o botão (no banco local ela já apontava para o catálogo online, e o botão continuava indo para `/pt/catalogo`); (c) redirecionar `/catalogo` para o catálogo online — decisão de produto em aberto.
**Justificativa**: O catálogo online da ROCO passa a ser o destino único do botão; a captura de lead do download fica com a página externa.
**Impacto**: A home deixa de gerar leads com `subject: "catalog"` pelo botão (a aba "Catálogo" de Solicitações só recebe envios da página `/catalogo`, agora sem link). O texto do bloco "Catálogo em PDF" em Configurações do Site (`portal.settings.blocks.catalog.description`, pt/en) foi corrigido: o arquivo é o da página de catálogo com formulário; o botão da home e do rodapé leva ao catálogo online. `.env.example` atualizado. Testes: `site-cta.test.ts` e `site.test.ts` cobrem o destino (1745 testes). Pendências de produto: (1) decidir se `/catalogo` redireciona para o catálogo online ou sai do sitemap; (2) logo 3D nos slides com vídeo enviado — hoje oculta por decisão da spec 001 (RF01, `showLogo = current.kind !== "upload"` em `hero-slider.tsx`), stakeholder perguntou por que não aparece.

## 2026-09-30 — Logo 3D em todos os slides do hero
**Decisão**: Pedido do stakeholder ("deixe em todos os slides"): a logo 3D aparece em TODOS os slides do hero — vídeo enviado (upload), YouTube e o slide de reserva. Antes, `hero-slider.tsx` escondia a logo só nos slides com vídeo enviado (`showLogo = current.kind !== "upload"`), uma leitura mais estreita que a RF01 da spec 001 ("quando o slide não traz mídia própria"): o slide do YouTube, que também é vídeo, mostrava a logo, e o do vídeo institucional não — o stakeholder viu a logo num slide e não no outro.
**Alternativas**: (a) esconder a logo em todo slide com vídeo (upload e YouTube), fiel ao texto da RF01 — deixaria o slide institucional sem marca visível: o vídeo traz a marca só no canto superior esquerdo, que o menu fixo cobre, e o título do slide é só para leitor de tela; (b) opção "Mostrar logo" por slide no painel — exige coluna nova, migration e campo no editor; fica para quando o marketing pedir.
**Justificativa**: pedido explícito; comportamento igual em todos os slides.
**Impacto**: `src/modules/home/components/hero-slider.tsx` sem a condição; teste de render novo `src/modules/home/components/hero-slider-render.test.tsx` (logo no slide upload, YouTube, com vários slides e no de reserva) — 1749 testes. A RF01 da spec 001 foi atualizada para "em todos os slides".

## 2026-09-30 — Merge da `main` nesta branch: pop-ups do RD sim, integração da landing não
**Decisão**: Pedido do stakeholder ("no último commit da main ajustamos os scripts… traga isso pra essa
branch"): `main` mesclada em `feat/porta-mais-site` (6 commits de produção desde 2026-08-04). Entraram:
a CSP dos pop-ups do RD (`RD_STATION_POPUP_HOSTS` em `connect-src`; Google Fonts em `style-src` e
`font-src`), a remoção do botão flutuante próprio de WhatsApp (`src/shared/components/whatsapp-float/`
e a chave `whatsapp` dos dicionários — o pop-up flutuante do RD, id 6077326, faz o mesmo e registra a
conversão) e o aviso da chave certa do RD no `.env.example`. Ficaram de fora, como pede a entrada da
`main` de 2026-08-31: os módulos `rd-station*` da landing (vale a versão desta branch, com zod, testes e o
`/api/contact`), o `POST /api/rd-lead` e o `use-rd-lead-forward` (encaminhavam o formulário do Mautic, que
não existe aqui), o formulário do Mautic no catálogo e as cópias em `public/vendor/`. O PDF
`catalogo-roco-2026-OLD.pdf` da `main` é o mesmo arquivo do `catalogo-roco-2026-old.pdf` daqui (mesmo
blob): ficou só o nome em minúsculas, porque os dois nomes colidem no Windows.
**Alternativas**: cherry-pick só do commit dos pop-ups (o merge com a `main` teria de ser feito de
qualquer jeito antes de levar a branch para produção; feito agora, os conflitos ficam resolvidos uma vez).
**Justificativa**: pedido explícito; o site novo passa a ter o mesmo comportamento do RD que a produção.
**Impacto**: sem botão próprio de WhatsApp no site — em produção o do RD aparece com o tracking ligado;
nos builds locais o tracking vem desligado, então não há botão de WhatsApp localmente. Decisões abertas
herdadas da `main`: pausar o pop-up "teste" de scroll (id 9325167)? máscara de telefone internacional nos
pop-ups (exigiria cdn.jsdelivr.net em `script-src`)? Pop-ups só reavaliam as regras no carregamento
inicial (navegação interna não dispara).

## 2026-09-30 — SMTP das contas: Hostinger na porta 587 (STARTTLS), remetente = caixa autenticada
**Decisão**: O e-mail das contas (confirmação, redefinição, aviso de senha alterada) sai pela caixa da
Hostinger configurada pelo stakeholder, na porta 587 com STARTTLS obrigatório e com `MAIL_FROM` igual ao
`SMTP_USER`. Local e homologação configurados e testados.
**Alternativas**: (a) porta 465 com SSL direto — funciona da máquina local, mas o servidor de homologação
bloqueia a 465 de saída (a conexão esgota o tempo); (b) remetente `nao-responda@…` com o login de outra
caixa — a Hostinger recusa (`553 Sender address rejected: not owned by user`).
**Justificativa**: diagnóstico sem enviar e-mail (login + MAIL FROM/RCPT TO seguidos de RSET) e envios reais
pelos fluxos do portal; no console do container de homologação a 587 respondeu `220 ESMTP` e a 465
`ETIMEDOUT`.
**Impacto**: `.env.example` e techContext com as armadilhas. Hoje os e-mails saem do domínio archicode.com.br.
**Para produção**: remetente do domínio da ROCO (caixa própria, ex.: `nao-responda@roco.com.br`, com o login
dela), SPF/DKIM no provedor e `AUTH_URL` https do domínio público.

## 2026-10-12 — Produção: arquivos no MinIO com o domínio `midia.roco.com.br`; banco e Redis próprios
**Decisão**: O ambiente de produção guarda os arquivos no MinIO (imagem `pgsty/minio`, serviço `marketing/minio` do
EasyPanel do servidor de mídias, um servidor separado do site) em vez de um bucket R2 de produção. O app fala com ele pela API
S3 num domínio padrão `*.easypanel.host` (path-style, região `us-east-1`; trocado no mesmo dia — ver a entrada
seguinte); o público acessa por
`https://midia.roco.com.br/<bucket>/<chave>` — CNAME na Cloudflare da ROCO (conta "1 - Fix IT", proxy ligado) e o
domínio ligado ao MinIO no EasyPanel (certificado Let's Encrypt). Dois buckets, ambos com versionamento:
- `roco-site` (site): leitura anônima SÓ em `products/*`, `site/*` e `hero/*`; `materials/*` e `representatives/*`
  ficam privados de verdade (antes era convenção da aplicação num bucket R2 todo público). Um usuário só do app, com
  política restrita a esse bucket (nome e senha só nos arquivos locais).
- `roco-midia` (equipe da ROCO): leitura anônima por link, sem listagem. O usuário da equipe entra no console
  (então num domínio padrão `*.easypanel.host`, depois `painel-midia.roco.com.br`) e só enxerga esse bucket.
Banco e Redis de produção: serviços novos `roco-db` (Postgres 17) e `roco-redis` (Redis 7, com senha) no projeto `whats`
do EasyPanel da Archicode (o mesmo servidor do app `site-roco`), sem porta pública — o app
usa `whats_roco-db:5432` e `whats_roco-redis:6379`.
**Alternativas**: (a) bucket R2 de produção — o stakeholder escolheu o MinIO; (b) só a Cloudflare reescrevendo o Host para
o MinIO (Origin Rule) — troca de Host/SNI é exclusiva do plano Enterprise e a zona é Free; (c) Worker da Cloudflare
repassando para o MinIO — código extra na conta da Fix IT e teto de 100 mil requisições/dia; (d) carregar o banco expondo
a porta do Postgres por alguns minutos — barrado pelo classificador de segurança; (e) reaproveitar o Postgres
compartilhado `tools/evo-ai-postgres` (onde fica a homologação) — exposto na internet e de outro produto.
**Justificativa**: pedido do stakeholder ("colocar as imagens e etc todo no MinIO", "use a cloudflare para domínio",
"ambiente para o time da roco subir mídias e ter acesso público"). O MinIO responde ao mesmo SDK S3 (presign, HEAD, GET em
stream, versionamento) e o banco guarda só chaves, então o código mudou só na configuração do cliente.
**Impacto**: módulo `src/core/storage/s3-config.ts` (envs `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE`; credenciais,
bucket e URL pública seguem em `R2_*`), usado por `r2.ts`, `import-product-images.ts`, `seed-qa.ts` e pela CSP
(`connect-src`); `S3_ENDPOINT`/`S3_FORCE_PATH_STYLE` viraram build-args. Carga inicial feita sem expor o banco: bootstrap
completo contra um Postgres descartável local (as fotos indo direto ao MinIO, com as chaves finais) → `pg_dump` →
aplicado no `roco-db` de dentro da rede privada (console do container `roco-test`), numa transação e recusando destino
não vazio. Resultado conferido: 737 produtos publicados, 16 categorias, 613 imagens, 1.749 embalagens, admin
`admin@roco.com.br`, 4 perfis, 34 permissões, 1 slide do hero (vídeo de 79 MB copiado do R2) e 16 migrations. Variáveis
do `site-roco` gravadas (27). Credenciais em arquivos locais ignorados pelo git (`.env.producao.site-roco.local`,
`.env.credenciais-producao.local`, `.env.producao.local`). **O site novo ainda NÃO está no ar** em `roco.com.br`: falta a
virada (merge da `feat/porta-mais-site` na `main` + deploy do `site-roco`), que depende do stakeholder.

## 2026-10-12 — Tudo pela Cloudflare: nenhum domínio `*.easypanel.host` em uso
**Decisão**: pedido do stakeholder ("não quero nada usando os domínios easypanel, tudo tem que passar pela cloudflare"). O
MinIO passa a responder só por domínios `roco.com.br` com proxy da Cloudflare: `s3.roco.com.br` (API S3, porta 9000 —
`S3_ENDPOINT` do app, scripts e upload presignado do navegador), `painel-midia.roco.com.br` (console, porta 9001, para a
equipe da ROCO) e `midia.roco.com.br` (leitura pública, agora CNAME para `s3.roco.com.br`). `www.roco.com.br` também
passou para o proxy. Os domínios `*.easypanel.host` foram removidos do MinIO e do app `site-roco`. No MinIO:
`MINIO_SERVER_URL=https://s3.roco.com.br`, `MINIO_BROWSER_REDIRECT_URL=https://painel-midia.roco.com.br`, imagem fixada
em `pgsty/minio:RELEASE.2026-08-04T00-00-00Z` e "zero downtime" desligado.
**Armadilhas encontradas**: (1) a Cloudflare converte HEAD em GET para arquivos cacheáveis (`.png`, `.pdf`…) e a
assinatura S3 quebra (403) — o confirm de todo upload do portal falharia; corrigido com a Cache Rule "MinIO - API S3 e
console sem cache" (Ignorar cache em `s3` e `painel-midia`), que também impede cachear download presignado de material
privado. (2) O proxy gratuito recusa corpo acima de 100 MB: o teto de vídeo (hero e materiais) caiu de 200 para 95 MB
(`src/shared/lib/upload-limits.ts`, commit `beea403`). (3) O Let's Encrypt do EasyPanel valida por HTTP-01: o registro
DNS tem de existir ANTES do domínio no EasyPanel, e o proxy só é ligado depois que o certificado sai. (4) A zona está com
nível de segurança "alto": testado de dentro do servidor do app — sem desafio.
**Alternativas**: manter a API num host `easypanel.host` só para o servidor (menos dependência da Cloudflare, mas
contraria o pedido); upload multipart no navegador para vídeos acima de 100 MB (código novo; 95 MB basta hoje).
**Impacto**: conferido por scripts e de dentro do servidor: PUT/HEAD/GET pelo SDK, presign com tipo/tamanho assinados,
CORS de `https://roco.com.br`, material privado 403, equipe só em `roco-midia`, as 613 fotos e o vídeo intactos depois
de reimplantar o MinIO. A `main` foi levada para `beea403`; o deploy do `site-roco` depende do aval do stakeholder.

## 2026-10-12 — Camada de segurança: Turnstile, WAF e limite de taxa na Cloudflare, IP do visitante só pela borda
**Decisão**: a entrada pública ganha três camadas. (1) **Cloudflare Turnstile** (modo Gerenciado) nos formulários públicos
(contato, catálogo, orçamento — a ação depende do assunto de `POST /api/contact` —, pré-cadastro de representante e "reenviar
e-mail" do painel de sucesso) e nas telas de conta do portal (login por senha, esqueci a senha e reenviar confirmação). O
servidor valida o token no siteverify com `TURNSTILE_SECRET_KEY`, confere a ação e recusa quando não recebe resposta confiável.
(2) **Borda da Cloudflare** na zona `roco.com.br` (plano Free): regra de WAF que bloqueia varreduras (`.php`, `/wp-admin`,
`/.env`, `/.git` e afins) só em `roco.com.br` e `www`; a única regra de rate limiting do plano (mais de 10 POST em 10 s por IP
nas rotas de formulário, login e `/api/account/*` → 429); TLS mínimo 1.2. (3) **IP do visitante só pela borda**:
`resolveClientIp` (`src/server/lib/rate-limit.ts`) usa o último item do `x-forwarded-for`, o par TCP do proxy; se esse par for
borda da Cloudflare (`CLOUDFLARE_IP_RANGES`), vale o `cf-connecting-ip`; senão, vale o próprio par. Nunca o primeiro item do
cabeçalho nem o `cf-connecting-ip` sozinho.

**Alternativas**: captcha de outro fornecedor (hCaptcha, citado no backlog desde 2026-08-24) — o Turnstile vem da Cloudflare,
que já termina o TLS do site, e exige só `challenges.cloudflare.com` na CSP. Só honeypot e limite por IP (estado anterior) —
insuficiente: `/api/contact` dependia do honeypot contra bot, e o pré-cadastro podia encher a fila de aprovação. Confirmação de
e-mail antes do INSERT no contato e no catálogo — exigiria um passo a mais do visitante e não barra quem digita um e-mail
válido; no pré-cadastro ela já existe desde 2026-09-30. WAF na zona inteira — rejeitado: `mautic.roco.com.br` ainda usa PHP.
Bloquear varreduras só no app — rejeitado: cada varredura ainda ocuparia o processo Node, e a Cloudflare barra antes da origem.
Usar `cf-connecting-ip` sempre — rejeitado: quem descobre o IP de origem chega direto e escreve o cabeçalho como quiser. Usar o
primeiro item do `x-forwarded-for` — rejeitado (é o risco B7 de 2026-09-30). Bot Fight Mode — desligado de propósito: bloquearia
as chamadas do próprio app ao S3 em `s3.roco.com.br`.

**Justificativa**: o pré-cadastro e o login por senha são as entradas com efeito real (fila de aprovação e bcrypt), e as
varreduras batiam no processo Next. Verificado na borda: 403 nas varreduras com o site em 200; 429 acima do limite; TLS 1.1
recusado. No código: 84 arquivos de teste em `src/` e 1884 testes informados na sessão (antes 1761 em 77). A verificação de
ponta a ponta do widget e do siteverify com as chaves reais depende do deploy.

**Impacto**:
- Envs: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` é build-arg (`Dockerfile`, `docker-compose.yml`, `scripts/docker-build.cmd`; mudar
  exige rebuild) e `TURNSTILE_SECRET_KEY` é runtime. As duas andam juntas: segredo com build sem site key recusa todo envio,
  inclusive o login; site key sem segredo desliga a verificação no servidor, com aviso no log de produção.
- Fail-closed com dois códigos: `captcha` (400) para token ausente ou recusado; `captcha_unavailable` (503) quando a Cloudflare
  não responde em 5 s. É o mesmo trade-off de disponibilidade do rate limit fail-closed: sem Cloudflare, sem lead.
- Código: `src/shared/lib/turnstile.ts`, `src/server/lib/turnstile.ts`, `src/shared/components/turnstile/`,
  `src/modules/portal/components/shared/portal-turnstile-field.tsx`; `authorize` do login em `src/core/auth/index.ts` (campo
  `turnstileToken`, que cobre também `/api/auth/callback/credentials`); CSP em `next.config.ts`.
- `/api/health` com token passa a devolver `client` (`ip`, `viaCloudflare`, `forwardedHops`). Atrás da Cloudflare,
  `viaCloudflare: false` com IP interno significa que algo trocou o IP de origem entre a borda e o app, e todos os visitantes
  dividiriam o mesmo limite. Ainda não conferido em produção nem em homologação.
- Dois bugs achados ao fechar a camada: (a) `instrumentation.ts` estava na raiz do repo, então o worker do ERP nunca subiu na
  imagem standalone (`workers.running: false`, `not-initialized`); movido para `src/` (`9fae93d`). (b)
  `representatives.delete` apagava só o cadastro: a conta mantinha o perfil `representative`, e quem tinha sido desabilitado
  voltava a entrar, porque a trava `disabledAt` mora na linha apagada; agora o perfil sai na mesma transação e o audit traz
  `roleRemoved` (`febc6ab`).
- Status: `9fae93d`, `febc6ab` e `b09a9a9` estão na `feat/porta-mais-site`; a `main` segue em `71744a7`, que é a versão no ar.
  Produção só recebe a camada com o avanço da `main` e o deploy.
- Pendências: incluir cada rota pública nova de formulário na regra de rate limiting da Cloudflare; conferir `client` em cada
  ambiente; decidir o aviso de privacidade do Turnstile (ele envia sinais do navegador à Cloudflare) junto com a decisão LGPD
  em aberto.

## 2026-10-13 — Site pronto para IA (spec 003): SEO técnico, JSON-LD, llms.txt, MCP público e WebMCP
**Decisão**: o site fica legível para buscadores e assistentes de IA sem mudar o conteúdo visível:
(1) idioma pela URL (`<html lang>` pelo header `x-roco-locale` do `src/proxy.ts`), canonical e hreflang (`pt-BR`, `en`,
`x-default`) em todas as páginas públicas; (2) sitemap dinâmico com produtos publicados e categorias, `lastmod` real e
`alternates` por URL; (3) JSON-LD (Organization em todo o site; WebSite + SearchAction e ItemList na home; Product sem
`offers` + BreadcrumbList; ItemList na listagem; ContactPage; AboutPage); (4) `/llms.txt` e `/llms-full.txt` em pt; (5) servidor
MCP público em `/mcp` (somente leitura, cinco ferramentas); (6) WebMCP como aprimoramento progressivo no navegador do visitante
(seis ferramentas, nunca envia formulário); (7) IndexNow em `after()` ao editar ou publicar produto.
Decisões do stakeholder (2026-10-13, "pode liberar e implementar tudo"):
- **D1** robôs de IA liberados, inclusive os de treinamento (grupos explícitos em `robots.ts`).
- **D2** CNPJ fora: não confirmado pela ROCO; não publicado em llms, JSON-LD nem MCP.
- **D3** homônimo citado: a Roco austríaca de ferromodelismo (`ai.organization.homonyms`).
- **D4** FAQ adiada: `/sobre` usa só fatos já publicados; nenhum `FAQPage` sem respostas aprovadas.
- **D5** llms só em pt; as páginas `/en` aparecem no sitemap e nos hreflang.
- **D6** WebMCP agora; sem a API no navegador, nada acontece.
- **D7** `?category=<slug>` sozinho é página indexável (canonical próprio, no sitemap); sem rota nova de categoria.
**Alternativas**: llms.txt estático (rejeitado: endereços, contato e redes vêm de `site_settings`); MCP com SSE ou sessão
(rejeitado: leitura não precisa de estado; Streamable HTTP stateless basta); cache de busca livre no MCP (rejeitado: a chave
viria do usuário; `obter_produto` só aceita slug ou SKU presentes no índice publicado); rota própria de categoria (D7, adiada
até a ROCO aprovar textos da fase 6).
**Justificativa**: a auditoria de partida (playbook "Site pronto para IA" da Archicode, seção 9) deu ≈70/100 em produção:
JSON-LD ausente, llms.txt 404, sitemap sem produtos e `lang` vindo do cookie. Regras herdadas: nada inventado; fonte única
(`getSiteFacts`, `public-products.ts`, dicionários, `site_settings`); tudo exposto é somente leitura, só `published && active`,
sem e-mail ou telefone de pessoa física. Revisão do agente `security`: 0 crítico, 0 alto; 3 médios corrigidos no mesmo dia
(limite do `/mcp` por mensagem e teto global, lote ≤ 10; cache só com slug/SKU do índice e regex; slug com `encodeURIComponent`
nas URLs de llms e MCP).
**Impacto**:
- **Revisa a decisão de 2026-08-11** (sitemap sem produtos): agora ~740 produtos × 2 idiomas + categorias (1.518 URLs no banco
  local), `force-dynamic`, tag `products`. Produto não publicado não entra em sitemap, llms, JSON-LD nem MCP (teste).
- Listagem: uma categoria indexável; busca livre e combinações `noindex, follow`; `/orcamento` noindex; `robots.ts` bloqueia
  `/api/`, portal, admin e orçamento.
- OG padrão 1200×630 (`public/images/og/roco-og.jpg`) e OG por produto com a capa.
- Código: `src/modules/ai/` (lib, server, components), `src/modules/about/`, `src/shared/components/seo/json-ld.tsx`,
  `src/app/mcp/route.ts`, `src/app/llms.txt/`, `src/app/llms-full.txt/`, `src/app/.well-known/`, `src/app/indexnow.txt/`,
  `src/server/lib/indexnow.ts`.
- `checkRateLimit` ganhou a opção `cost` (INCRBY), para cobrar por mensagem do lote. `/mcp` é fail-open (leitura pública).
- `public-products.ts` ganhou `getPublicProductBySku`, `getPublicProductIndex` e o campo `ean`.
- Origens de lead novas: `sobre` e `assistente-ia` (links do MCP e do WebMCP).
- Não commitado e fora de produção. Pendências em `progress.md` › Em Andamento.

## 2026-10-13 — Páginas legais, "Tire dúvidas com IA" e crédito da Archicode no rodapé
**Decisão**: (1) Três páginas legais no site público — `/{locale}/privacidade`, `/{locale}/termos`, `/{locale}/cookies` —
com texto nos dicionários (`legal.*`) escrito a partir do que o site realmente coleta, e marcadores {company}, {address},
{email} e {siteUrl} preenchidos com os dados do rodapé (`site_settings`). Links na faixa final do rodapé de todas as páginas.
(2) Página `/{locale}/ia` ("Tire dúvidas com IA") voltada ao CLIENTE: botões que abrem ChatGPT, Claude e Perplexity com a
pergunta pronta (`?q=`, `src/modules/ai/lib/ask-ai.ts`), explicação de como o orçamento continua sendo enviado pela pessoa
no site e passo a passo para conectar o catálogo (`/mcp`) no Claude e no ChatGPT. Atalho "Tirar dúvida com IA" no detalhe
de cada produto, com nome, código e link. (3) "Desenvolvido por Archicode" (link para archicode.com.br) no rodapé.
**Alternativas**: botões de instalação para Cursor/VS Code/Claude Code — descartados a pedido do stakeholder ("o site não é
para desenvolvedores"); link que já preenche o conector no Claude/ChatGPT — não existe (conferido na ajuda oficial do Claude
em 2026-10-13), por isso o passo a passo com botão de copiar.
**Pontos para revisão jurídica** (os textos não foram revisados por advogado): base legal de interesse legítimo para
segurança; consentimento do RD Station (o banner próprio segue desligado; o RD tem controle próprio); sessão do portal de
até 8 h; foro "da comarca da sede da ROCO" sem cidade; retenção só com os prazos que o código tem (7 e 30 dias). CNPJ e
encarregado (DPO) não aparecem — dependem da ROCO.
**Impacto**: rotas novas no sitemap; dicionários `askAi`, `legal`, `footer.legal`; teste `ask-ai.test.ts`.

## 2026-10-13 — "Conectar ao Claude" com link oficial e exemplos com contexto
**Decisão**: a página `/ia` ganhou o botão **Conectar ao Claude**, que usa o link oficial do Claude para abrir "Adicionar
conector personalizado" já preenchido (`https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=…&
connectorUrl=…`, documentado em claude.com/docs/connectors/building/directory-vs-custom). Testado no claude.ai em 2026-10-13: o
formulário abre com "ROCO" e `https://roco.com.br/mcp`; a pessoa só clica em Continuar. As perguntas de exemplo viraram links
para ChatGPT, Claude e Perplexity com o contexto da ROCO embutido (antes eram texto solto e, coladas sozinhas na IA, perdiam
a referência à ROCO — apontado pelo stakeholder).
**Alternativas**: o ChatGPT não tem link equivalente; o caminho de um clique lá é publicar no diretório de plugins da OpenAI
(revisão manual). No Claude, o caminho com descoberta dentro do produto é o diretório de conectores da Anthropic
(claude.ai/directory/manage, revisão manual). Os dois dependem de conta e aprovação — pendência para a Archicode/ROCO.

## 2026-10-13 — Chamada "ROCO na sua IA" na home e `/ia` com a conexão primeiro
**Decisão**: seção nova da home `aiAssistant` (chave `home.ai-assistant` em `site_settings`), editável no painel como as
demais (selo, título, texto e botão "Ver como funciona" → `/ia`); os três passos e o botão **Conectar ao Claude** (link oficial
de instalação) são fixos, do dicionário. Fica logo após a fachada. `resolveHomeLayout` passou a inserir uma seção que o layout
salvo não conhece LOGO APÓS a sua antecessora na ordem padrão (antes ia para o fim) — assim a chamada aparece no lugar certo
mesmo onde o layout já foi salvo no painel. Origem de lead `home-ia`.
A página `/ia` foi reordenada a pedido do stakeholder: (1) conectar (Claude em um clique; ChatGPT por passo a passo),
(2) perguntas de exemplo que pedem o conector ("Use o conector da ROCO: …"), só para Claude e ChatGPT, (3) orçamento e,
por último, "Prefere não conectar? Pergunte direto" (ChatGPT, Claude, Perplexity com o contexto da ROCO).

## 2026-10-13 — Orçamento montado pela IA (ferramenta MCP `montar_orcamento` + link de orçamento pronto)
**Decisão**: a IA monta a lista pelo MCP e o cliente finaliza no site. A ferramenta `montar_orcamento` recebe produtos (slug
ou SKU) e quantidades, confere cada um no índice público (`getPublicProductIndex`), descarta o que não existe e devolve
`/{locale}/orcamento?itens=slug:2,slug:1` (formato em `src/shared/lib/quote-link.ts`, até 20 itens, 1–9999 unidades). A
página "Meu orçamento" resolve os slugs NO SERVIDOR (nome, SKU e foto do banco, nunca da URL), e o componente
`QuoteImport` coloca os itens na lista do navegador uma vez (`applyImportItems`: item existente fica com a quantidade do
link — abrir o link duas vezes não dobra) e tira `?itens=` da barra. O envio continua o mesmo (formulário, Turnstile,
consentimento). Lead de lista vinda de link da IA grava a origem `assistente-ia` (exceção única à origem fixa `orcamento`
do assunto `cart` em `POST /api/contact`).
**Alternativas**: guardar o orçamento no servidor com um código curto — exigiria tabela, expiração e abriria escrita
anônima pelo MCP; enviar o pedido direto pela IA — dados pessoais passariam pela IA e pularia a verificação anti-robô.
**Impacto**: nada é gravado no servidor antes do envio; a ferramenta continua `readOnlyHint`. Sem teste de rota para a
origem `assistente-ia` no envio (só tipo); testes de `quote-link`, `applyImportItems` e da ferramenta.

## 2026-10-13 — Convite de usuário pelo portal
**Decisão**: Perfis › Usuários ganhou **Convidar usuário** (nome, e-mail, perfil) e **Reenviar convite**. O servidor
(`roles.inviteUser`/`roles.resendInvite`, permissão `roles:manage`) cria a conta SEM senha com o perfil escolhido e manda
o e-mail "Seu acesso ao Portal ROCO" com o link da página de redefinição de senha (mesmo token `password_reset`, validade
de 72 h em vez de 60 min — `INVITE_TTL_MS`). Ninguém define nem vê a senha de outra pessoa; usar o link confirma o
e-mail. Mesmo anti-escalonamento (`canGrantRole`: só admin cria admin); e-mail que já tem conta é recusado; auditoria
`users.invite` e `users.invite_resend`. A lista mostra "Convite pendente" para conta sem senha.
**Alternativas**: o admin digitar a senha da pessoa — rejeitado (senha compartilhada, fora do padrão de segurança das
contas); novo tipo de token no enum do banco — exigiria migration sem ganho, o fluxo de redefinição já faz tudo.
**Impacto**: depende de SMTP no ambiente (sem ele a conta é criada e a tela avisa que o e-mail não saiu). Testado no
ambiente local de ponta a ponta (convite → link → senha → login com o perfil certo); a conta de teste foi apagada.
Ainda falta: desativar usuário pela tela e "alterar minha senha" logado.

## 2026-10-13 — Selos de certificação cadastrados pelo portal
**Decisão**: tabela `certifications` (migration `drizzle/0016_certifications.sql`, a 17ª do journal) com nome,
linha de apoio e texto alternativo em pt/en, imagem (upload `site/certificacoes/<uuid>` no bucket público, ou arquivo de
`public/` para o selo que já existia), link opcional (só https), "válido até", ativo e ordem. A migration já cadastra o
GPTW que era fixo no dicionário (vigência até 2027-02-28, data inferida de "fev 2026 – fev 2027" — a equipe ajusta no
portal). Tela em **Configurações do Site › Certificações** (permissão `users:manage`, a mesma da tela; router
`certifications`: list/create/update/delete/reorder/presignImage/confirmImage com tipo e tamanho assinados e HEAD no
confirm). Site: rodapé, `/sobre`, JSON-LD `award` e MCP `sobre_roco` leem `getPublicCertifications` (cache com tag
`certifications`, expirada na hora a cada mudança). **Vencido sai do site sozinho**: a data é conferida a cada render no
fuso de Brasília (fora do cache); o portal mostra "vence em breve" (60 dias) e "Fora do site · venceu em …".
`footer.certifications.items` saiu dos dicionários (fica só o título).
**Alternativas**: documento jsonb em `site_settings` — sem ordem/vigência por item limpas e sem a limpeza de imagens.
**Impacto**: migration aplicada no boot do container. Testado local ponta a ponta (cadastro com upload, rodapé e Sobre,
vencimento tirando do site, exclusão apagando a imagem).

## 2026-10-13 — Métricas de uso da IA (card "Uso da IA" no painel)
**Decisão**: tabela `ai_usage_daily` (migration `drizzle/0017_ai_usage_daily.sql`; chave dia + métrica + chave, só contadores) com
quatro métricas: `connection` (cada `initialize` do `/mcp`, por IA pelo `clientInfo.name`: claude, chatgpt, perplexity, cursor,
vscode, other), `tool` (cada `tools/call` que deu certo, por ferramenta), `connect_click` (cliques em "Conectar ao Claude", por
página — o botão passou a apontar para `GET /api/ai/conectar-claude?de=home|ia`, que conta e redireciona 302 ao link oficial do
Claude; no máximo 3 cliques contados por IP a cada 10 min) e `quote_link` (link de orçamento da IA aberto com itens válidos em
`/orcamento`). Gravação em `after()`, melhor esforço (falha só vai ao log). O card no dashboard (permissão `leads:read`, procedure
`leads.aiUsage`) mostra os últimos 30 dias e as solicitações com origem `assistente-ia`.
**O que não dá para medir**: quantas pessoas têm o conector instalado. O conector fica na conta do Claude/ChatGPT do cliente, o
`/mcp` é sem login e as chamadas vêm dos servidores da Anthropic/OpenAI (IP não identifica pessoa). O card diz isso ao lado do
número de conversas.
**Alternativas**: contadores no Redis (somem com a expiração e não têm histórico); login no conector (OAuth) para contar pessoas
— rejeitado: atrito para quem só quer tirar uma dúvida. Nenhum IP, id de conversa ou texto de busca é gravado.

## 2026-10-15 — Lead: CNPJ obrigatório, origem fixa por assunto no RD e encaminhamento ao WhatsApp após o envio
**Decisão**: pedido do stakeholder ("deixar apenas no menu o Ligamos pra você", "CNPJ obrigatório em todos os
formulários", "origem sempre personalizada no RD", "encaminhar também pro WhatsApp com mensagem personalizada").
(1) **Menu**: sai o item "Contato" (`#contato`); fica só "Ligamos pra você" (`#ligamos` → `/contato?assunto=call_back`),
nos dois idiomas. O rodapé mantém "Fale conosco".
(2) **CNPJ obrigatório** em `contactSchema` (`src/server/lib/contact-submit.ts`), logo em `POST /api/contact` (contato,
catálogo e orçamento). Os três formulários ganham o campo com máscara e dígito verificador; no contato o rótulo deixa
de dizer "(opcional)". Texto da política de privacidade (`legal`) ajustado para CNPJ não opcional. O pré-cadastro de
representante já exigia.
(3) **RD Station, origem fixa**: `RD_LEAD_SOURCES` em `src/server/lib/rd-station.ts` substitui `CONVERSION_IDENTIFIERS`.
Cada assunto leva um valor fixo que vai no `conversion_identifier` E sempre em `cf_origem`: `call_back` →
`site-contato-ligamos-pra-voce`; `quote` → `site-contato-solicite-um-orcamento`; `general` → `site-contato-fale-conosco`;
`catalog` → `site-catalogo-baixar-catalogo`; `cart` → `site-orcamento-lista-de-produtos`. Antes `cf_origem` levava a
seção do site (menu, rodapé, hero) e só quando havia. A seção continua em `contact_submissions.origin` e no e-mail.
(4) **WhatsApp após o envio**: helper puro `src/shared/lib/lead-whatsapp.ts` (`buildLeadWhatsappUrl`, `openLeadWhatsapp`)
monta um `wa.me` com nome, empresa, CNPJ, telefone, e-mail, produto/itens e mensagem. Teto de 1900 caracteres na URL
final: corta itens do fim e, depois, a mensagem; os dados de contato são sempre mantidos. Contato e orçamento, ao receber
201, abrem o link numa aba nova, e a tela de sucesso mostra o botão com o mesmo link (o navegador pode bloquear a aba
automática, porque a ativação do clique expira durante o fetch). Catálogo: só o botão no painel de sucesso (o download já
ocupa a ação automática). Número: `siteLinks.whatsapp` (`NEXT_PUBLIC_WHATSAPP_NUMBER`). Textos no namespace `leadWhatsapp`.
Quem envia a mensagem é a própria pessoa, pelo WhatsApp dela.
**Alternativas**: não registradas nesta rodada.
**Justificativa**: pedido explícito do stakeholder (2026-10-15).
**Impacto**:
- Revisa, sem apagar, as entradas de 2026-08-25 e 2026-09-30 sobre os identificadores de conversão (`orcamento_produto`,
  `download_catalogo`, `ligamos_pra_voce`, `contato_geral`, `orcamento_lista_produtos`). O histórico do RD guarda as
  conversões antigas com esses nomes; as novas usam os valores `site-*` acima.
- `cf_origem` continua pendente de criação no painel do RD; a API descarta campo inexistente em silêncio, então sem ele o
  valor novo não aparece em lugar nenhum.
- `.env.example` atualizado. Sem migration nem mudança de schema.
- Verificação: tsc ok, lint 0 erros (6 warnings pré-existentes), 2116 testes em 97 arquivos (novo `lead-whatsapp.test.ts`;
  testes de `contact-submit`, `catalog-form`, `rd-station` e `turnstile-render` ajustados), `next build` verde.
  **Não testado no navegador.** Não commitado e não implantado.

## 2026-10-26 — SKU de produto excluído pode ser reaproveitado; erro interno do portal só com referência
**Decisão**: (1) "Excluir" produto continua desativando (`active = false`). Quando um cadastro ou edição usa o SKU ou o slug de
um produto EXCLUÍDO, o excluído cede o valor na mesma transação: SKU vira `DEL-` + 16 caracteres do id e o slug ganha
`-excluido-<id>` (`releaseFromDeletedProducts`, `products.ts`); o audit registra `releasedFromDeleted`. Produto ativo nunca é
tocado: o conflito com ele segue como CONFLICT. (2) O Drizzle 0.45 embrulha o erro do `pg` em `DrizzleQueryError` (código em
`cause`), então `translateDbError` nunca reconhecia o `23505` e todo SKU repetido virava 500 genérico. Agora há um leitor único,
`pgErrorCode` (`src/server/lib/pg-error.ts`), usado também no retry por timeout do contato e na edição de representante.
(3) Erro interno do tRPC: o cliente recebe só `data.errorRef` (8 caracteres) e a tela mostra "Código do erro: XXXX"; o log do
servidor grava a mesma referência com rota e SQLSTATE, nunca a consulta nem os parâmetros (`errorRefOf`, `trpc-errors.ts`).
(4) `unitsPerPack` com teto de 1.000.000 no zod.
**Alternativas**: reativar o produto excluído com os dados novos (traria de volta as imagens antigas); mostrar ao operador que o
SKU é de um produto excluído (rejeitado: o stakeholder quer que o SKU excluído não seja problema).
**Justificativa**: o cliente recebia "Falha ao criar o produto." ao recadastrar o SKU 123123123 de um produto que havia excluído;
reproduzido em produção em 2026-10-26.
**Impacto**: sem migration. O importador (upsert por SKU) passa a criar produto novo para um SKU liberado.

## 2026-11-05 — "Baixar Catálogo" volta para a página `/{locale}/catalogo`; PDF enviado pelo portal; download por rota pública
**Decisão**: (1) Os CTAs "Baixar Catálogo" (`#catalogo`, `/catalogo`) voltam a levar à página própria `/{locale}/catalogo`
(formulário de captura + download), com `?origem=` anexado. Reverte a decisão de 2026-09-30 ("Baixar Catálogo leva sempre ao
catálogo online"). `ONLINE_CATALOG_URL` removida; `siteLinks.catalog` passa a ser `NEXT_PUBLIC_CATALOG_URL || ""`. A env só
manda o botão a outro endereço, sem captura de lead. (2) O PDF é enviado pelo portal em Configurações do Site › Catálogo em PDF
(`src/modules/portal/components/settings/catalog-file-manager.tsx`, permissão `users:manage`), no lugar do campo de texto
"Link do catálogo". Procedures `siteSettings.catalogFile`, `presignCatalogFile` e `confirmCatalogFile`: tipo e tamanho assinados
no presign, HEAD no confirm; o confirm publica na hora e apaga o arquivo anterior; audit `site_settings.catalog_file`. Campo de
upload `catalogPdf` em `upload-limits`: só PDF, até 95 MB (limite do proxy da Cloudflare). Chave `site/catalogo/<uuid>.pdf`.
Setting nova `catalog.file` (json), deliberadamente fora de `ALL_PUBLIC_SETTING_KEYS`. Módulo puro
`src/modules/catalog/lib/catalog-file.ts`. Sem migration. (3) Rota pública `GET /api/catalog/download` (`CATALOG_DOWNLOAD_PATH`):
303 para URL assinada de 60 s com `Content-Disposition: attachment` e o nome original. Sem arquivo enviado, cai em
`getCatalogPdfUrl` (legado `catalog.pdf-url` → env → `/downloads/catalogo-roco-2026.pdf`); em falha de banco ou armazenamento,
cai no PDF da imagem. A página `/catalogo` e o card de catálogo das boas-vindas do portal usam essa rota. O gate continua sendo de
marketing: a rota é pública. (4) Bug corrigido em `getCatalogPdfUrl`: caminho `/downloads/...` recebia o prefixo de `R2_PUBLIC_URL`
e daria 404. (5) RD Station: `RD_LEAD_SOURCES.catalog` passou de `site-catalogo-baixar-catalogo` para `catalogo-roco` (vai em
`conversion_identifier` e em `cf_origem`). Revisa a entrada de 2026-10-15; o histórico do RD mantém o nome antigo. CNPJ já era
obrigatório e validado no cliente e no servidor; nada mudou nisso.
**Alternativas**: não registradas na sessão. Os motivos técnicos da rota ficam registrados: a URL assinada na página venceria, e
entre domínios o navegador ignora o atributo `download`.
**Justificativa**: pedido de 2026-11-05. O motivo do retorno ao formulário não foi registrado na sessão; a pendência de destino de
`/catalogo` (aberta desde 2026-09-30) fica resolvida.
**Impacto**: o botão da home deixa de mandar ao catálogo online; leads com `subject: "catalog"` voltam a vir do botão. Verificação:
tsc de `src/` ok, lint 0 erros, testes verdes (2133 em 98 arquivos). `next build` verde em cópia limpa da árvore (na pasta local, `.next/dev/types` ficou corrompida pelo dev server encerrado: apagar `.next/dev` antes de buildar ali). Ponta a ponta contra o bucket de homologação
`roco-test`: links da home, CNPJ inválido/ausente 400, válido 201, upload real, PUT adulterado 403, não-PDF e >95 MB 400, sem
sessão 401, `Content-Disposition` correto, troca apaga o anterior; dados de teste removidos. No navegador: página, erro de CNPJ,
tela de sucesso e disparo do download (clique interceptado). **NÃO verificado**: envio real ao RD com a origem nova (só payload em
teste de unidade, sem chave no teste); download até o fim no navegador; tela do portal no navegador (só teste de render).
Pendências: enviar o PDF atual após o deploy; conferir slides do hero com link direto de `catalogo.roco.com.br`; `cf_origem` segue
faltando no painel do RD.

## 2026-11-05 — Catálogo só sai como arquivo; nenhum caminho leva ao catálogo online
**Decisão**: revisa a entrada anterior do mesmo dia. `GET /api/catalog/download` entrega só o arquivo enviado pelo portal ou, sem ele, o PDF da imagem (`/downloads/catalogo-roco-2026.pdf`, com `Content-Disposition: attachment` em `next.config.ts`). Saíram `getCatalogPdfUrl`, a chave `catalog.pdf-url` de `ALL_PUBLIC_SETTING_KEYS` (a linha antiga no banco fica sem efeito, sem migration), `NEXT_PUBLIC_CATALOG_URL` e `NEXT_PUBLIC_CATALOG_PDF_URL`. Link digitado para `catalogo.roco.com.br` em slide ou CTA passa a levar a `/{locale}/catalogo` (`RETIRED_CATALOG_URL`, `site.ts`). Na página, o círculo com recorte do `hero-stage.jpg` deu lugar às seis famílias de produtos (arte da home); chave `catalog.familiesTitle` no lugar de `catalog.sceneAlt`.
**Causa**: a entrada anterior manteve o fallback para o valor legado, e `catalog.pdf-url` guardava `https://catalogo.roco.com.br/catalogo-roco`. Sem PDF enviado, quem concluía o formulário era redirecionado ao catálogo online. O teste de 2026-11-05 usou um PDF enviado e não passou por esse caminho.
**Alternativas**: manter o legado aceitando só `.pdf` (rejeitado: o pedido é só baixar, e o arquivo agora vem do portal).
**Justificativa**: pedido do stakeholder: "preciso matar isso e somente conseguir baixar o catálogo".
**Impacto**: 2136 testes em 99 arquivos; `next build` verde em cópia limpa. Reproduzido com o valor legado no banco local e sem PDF enviado: a rota responde 303 para o PDF, e um `fetch` no navegador termina em `application/pdf` no mesmo domínio. O download não foi salvo em disco, e o formulário não foi reenviado neste build (rastreador real do RD ativo). Um PDF antigo que estivesse em `catalog.pdf-url` deixa de valer: envie o atual pelo portal.

## 2026-11-11 — Meta Pixel no site + API de Conversões (CAPI) para leads
**Decisão**: O site envia os leads à Meta por dois caminhos, com o mesmo `event_id`: o navegador (Pixel) e o servidor (CAPI, dentro de `POST /api/contact`). A venda (`Purchase`) não sai do site. Ela vai pelo RD Station, na integração nativa "Integrações › Facebook › API de Conversões", que só envia vendas marcadas no lead. A configuração dessa integração é da ROCO. Cada evento sai de um lugar só. A Meta casa lead e venda por e-mail e telefone.
Eventos com `Lead` (orçamento `quote`, catálogo `catalog`, lista de orçamento `cart`) e `Contact` (`call_back`, `general`): saem do navegador e do servidor com o mesmo `event_id`, que é o `client_tracking_id` do lead. `POST /api/contact` devolve esse valor no 201 como `eventId`. A Meta deduplica. `content_name` usa os mesmos nomes de `RD_LEAD_SOURCES`.
Só no navegador: `PageView` (inclusive na troca de pathname), `ViewContent` (detalhe do produto), `Search` (termos fixados como chip), `AddToCart` ("Adicionar ao orçamento"), `CompleteRegistration` (pré-cadastro de representante, sem dado pessoal) e o evento personalizado `ContinuarNoWhatsApp` (aba automática e botão). O portal não tem rastreamento.
**Alternativas**: n8n/Zapier para a CAPI (rejeitado: só o site tem IP, user agent, `_fbp`/`_fbc` e o `event_id` do Pixel). Enviar leads pela integração do RD Station (não suporta: só vendas). "Píxel de Industria Roco" (519246473218662, de 2022, com histórico e públicos), descartado por decisão do stakeholder em 2026-11-11: fica o conjunto "Site Roco", sem eventos até agora e dedicado ao site.
**Justificativa**: Lead e venda saem de lugares diferentes para não contar duas vezes. A CAPI cobre eventos que o navegador pode não entregar. O `event_id` igual permite a deduplicação na Meta.
**Impacto**:
- `src/shared/lib/meta-pixel.ts` (eventos; `trackMeta` não lança sem Pixel), `src/shared/components/analytics/meta-pixel.tsx` (snippet oficial via `next/script` no layout `(site)`) e `meta-view-content.tsx`.
- `src/server/lib/meta-capi.ts` (função pura: SHA-256 de e-mail e telefone com DDI 55, primeiro e último nome sem acento, país `br`, `external_id` = hash do e-mail, IP por `resolveClientIp`, user agent, `_fbp`/`_fbc` saneados, `event_source_url` pelo Referer; itens da lista em `contents`) e `meta-capi-send.ts` (POST em `graph.facebook.com/{versão}/{dataset}/events`, token no corpo, timeout de 8 s, nunca lança). Roda no `Promise.allSettled` junto com RD Station e e-mail.
- Migration `drizzle/0018_contact_meta_capi.sql`: `contact_submissions.meta_capi_status` (sent/failed/skipped; default pending) e `meta_capi_error`. Journal com 19 entradas.
- `src/proxy.ts`: `?fbclid=` grava o cookie `_fbc` (`fb.1.<ms>.<fbclid>`, 90 dias, SameSite=Lax, não httpOnly para o Pixel ler). Mesmo clique não regrava.
- CSP (`next.config.ts`): `connect.facebook.net` em `script-src`; `www.facebook.com` e `connect.facebook.net` em `img-src` e `connect-src`.
- Envs: `NEXT_PUBLIC_META_PIXEL_ID` (build-arg; vazio = Pixel desligado), `NEXT_PUBLIC_META_PIXEL_ENABLED` (`false` desliga), `META_CAPI_ACCESS_TOKEN` (runtime, segredo; vazio = status `skipped`), `META_DATASET_ID` (vazio = ID do Pixel), `META_CAPI_TEST_EVENT_CODE` (só teste), `META_GRAPH_API_VERSION` (padrão v23.0). Produção: conjunto 581081397147905, "Site Roco", portfólio Industria Roco (escolha do stakeholder em 2026-11-11). Documentado no `.env.example`.
- Páginas legais (pt/en): Meta citada como operadora na privacidade; `_fbp`/`_fbc` e o script da Meta na política de cookies. Texto ainda para revisão jurídica.
- Verificação: tsc ok, lint 0 erros, 2151 testes em 101 arquivos (novos `meta-pixel.test.ts` e `meta-capi.test.ts`), `next build` verde. Smoke no build de produção local: CSP com os hosts; `Set-Cookie: _fbc=fb.1.<ms>.…` em `/pt?fbclid=…`; ID do Pixel no bundle do cliente; `POST /api/contact` 201 com `eventId`; Graph API respondeu 400/190 ao token falso e `meta_capi_status = failed` foi gravado (lead de teste apagado).
- NÃO verificado: Pixel no navegador (para não enviar eventos de localhost ao conjunto real) e envio com token real.
- Risco: o Pixel carrega sem gate de consentimento. O banner do RD Cookie Control só controla os scripts do RD. Decisão LGPD pendente.
- O "Píxel de Industria Roco" (2022) recebe PageView de fora do site (o site em produção não tinha `fbq`). Ele segue separado; públicos e histórico dele não passam para o "Site Roco".
- Pendências: gerar o token no Gerenciador de Eventos e gravar `META_CAPI_ACCESS_TOKEN` (runtime) e `NEXT_PUBLIC_META_PIXEL_ID` (build-arg, rebuild) no `site-roco`; conferir em "Eventos de teste" com `META_CAPI_TEST_EVENT_CODE` e depois remover; conferir a deduplicação no painel; verificar o domínio roco.com.br na Meta (TXT na Cloudflare); a ROCO configura a integração de vendas no RD Station.

## 2026-11-27 — Selo "Multimarcas", EAN só no blister e filtro de qualidade dos leads (não commitado, não implantado)
**Decisão**: três ajustes pedidos pelo stakeholder.
(1) **Selo "seguro"** passa a exibir "Multimarcas" (pt) / "Multi-brand" (en), e "MULTIMARCAS" no portal. Só troca de texto em `products.badges.seguro` e `portal…badges.seguro`. O valor do enum `seguro` (`@SEGURO` no importador) foi mantido de propósito, para não exigir migration.
(2) **EAN só na embalagem blister.** `showsPackagingEan` (`src/shared/lib/packaging.ts`) decide quais embalagens mostram o código de barras; é aplicado em `assembleProducts` (`src/server/lib/public-products.ts`), então vale para o detalhe, o JSON-LD e o MCP. Motivo: o EAN das caixas é outro código e aparecia duplicado. O dado continua no banco e no portal. O EAN do próprio produto (`products.barcode_ean13`, gtin no JSON-LD) não mudou.
(3) **Qualidade dos leads.** Chegou lead lixo (nome "sdfsdfs sd", e-mail "dkfhhfjdshf@gmail.com") com Turnstile já ativo em produção. Novo módulo puro `src/shared/lib/lead-quality.ts` (`looksLikeGibberishName`, `looksLikeGibberishEmail`, `isPlausiblePhoneBR`). Regras: palavra de 3+ letras sem vogal (exceto jr/sr/mr/mrs/ms/dr/srta); sequências de teclado de 4 letras (linhas asdf e zxcv, mais qwer/uiop; "wert" e "erty" ficam de fora por causa de nomes reais); trecho repetido ou trecho só de consoantes repetido; mesma letra 3 vezes. No e-mail: trecho de 7+ letras sem vogal, teclado ou repetição. Telefone: DDD em uso, celular de 9 dígitos começando em 9, fixo começando de 2 a 5, sem dígito único repetido. Aplicado no servidor em `contactSchema` (contato, catálogo e orçamento; o nome também passou a aceitar só letras, como no pré-cadastro) e em `registerSchema` (pré-cadastro), e espelhado nos formulários do site.
**Alternativas**: não registradas na sessão. Próximo passo possível, não feito: consultar o CNPJ numa base pública (ex.: BrasilAPI) e recusar CNPJ inexistente ou baixado.
**Justificativa**: pedido do stakeholder após lead lixo chegar mesmo com Turnstile.
**Impacto**: filtro heurístico. Não detecta lixo plausível nem CNPJ válido de outra empresa. Sem migration. Verificação: tsc ok, 2195+ testes verdes, eslint nos arquivos tocados ok. `next build` não rodado; não testado no navegador.

## 2026-12-07 — Header abaixo da faixa fixa do RD Station; contato pode ficar em branco
**Decisão**: (1) A faixa de topo dos pop-ups do RD (posição "embedded_top", usada no aviso de férias coletivas) é fixa, com
z-index 99998, e cobria o menu. O script do RD grava `top` inline no header com a altura errada (105px para uma faixa de 216px,
medida antes de a imagem carregar) e não desfaz ao fechar, deixando o menu solto no meio da tela. Agora `useTopBarOffset`
(`src/shared/components/nav/use-top-bar-offset.ts`, lógica pura em `src/shared/lib/top-bar-offset.ts`) mede a faixa visível
(MutationObserver no body + ResizeObserver na faixa) e grava `--top-bar-offset` no `<html>`; a regra `[data-site-header]` do
`globals.css` usa `top: var(--top-bar-offset) !important`, que vence o inline do RD. O painel do menu mobile soma o mesmo valor.
Teto de 60% da altura da tela. (2) Telefone, e-mail, endereço da matriz e unidade fabril em Configurações do Site podem ficar
vazios (vazio = some do rodapé, do Sobre e dos dados para IA); a unidade fabril só entra no JSON-LD quando cadastrada.
**Alternativas**: pedir à ROCO para não usar faixa de topo (fica como recomendação: a arte de 216px ocupa ~23% da tela).
**Impacto**: verificado em roco.com.br injetando a mesma regra e lógica na aba (faixa aberta: menu a 216px; fechada: menu no
topo). Celular não testado no navegador. 2202 testes, `next build` verde.
