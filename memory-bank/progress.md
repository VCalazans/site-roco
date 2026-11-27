# Progress — ROCO

## ✅ Concluído
### Site Institucional (MVP landing)
- [x] Concepção da estrutura (padrão espelhado de `site-autotec` / `archicodesite`)
- [x] Base Next.js 16 + TS + Tailwind v4 + i18n (pt/en) + SEO (robots/sitemap)
- [x] Extração de assets do `.psd` (hero, logo, wordmark) e novo PSD nav `docs/Novos ícones_OK.psd`
- [x] Página "Em breve" fiel ao layout (desktop + mobile)
- [x] "Entre em contato" → modal com formulário Mautic (id=1) embutido (lazy load)
- [x] Infra de IA (CLAUDE.md, AGENTS.md, memory-bank, `.claude/`, `.github/`, `.mcp.json`)
- [x] Docker (standalone) + headers de segurança
- [x] Refatoração: `coming-soon-hero.tsx` → `hero-layout.ts`, `nav-items.tsx`, `cta-hotspot.tsx`, `mobile-menu.tsx`
- [x] Nova nav com 4 itens + ícones lucide-react (PhoneCall, Headset) + textos i18n
- [x] Resolução centralizada de destino: `resolveDestination()` em `src/core/config/site.ts`
- [x] Validação de CNPJ + enhancement client-side do form Mautic (`cnpj.ts`, `use-mautic-enhancements.ts`)
- [x] Suporte alfanumérico de CNPJ (Receita Federal jul/2026) + bloqueio de submit inválido
- [x] Tracking de visitantes (Mautic `mtc.js`) — cópia self-hosted verificada + pageview por rota,
      CSP mantendo `script-src 'self'` (`src/shared/components/analytics/`)

### Portal Interno/CRM (2026-08-09 a 2026-08-10)
- [x] Schema Drizzle (18 tabelas + 4 enums) + migrations 0000-0001 em `./drizzle`
- [x] Seed idempotente (roles: admin, sales_manager, representative, viewer; permissões resource:action)
- [x] Auth.js v5 + Google SSO + Credentials provider + DrizzleAdapter + JWT revalidação staleness (5min)
- [x] proxy.ts (renomeado de middleware.ts): Node runtime, guardas sessão/role /portal/* /admin/*
- [x] Portal UI: MUI v9 + tema centralizado dark/light (tokens ROCO: cyan + amber AA 4.7:1)
      + InitColorSchemeScript (sem FOUC) + unlayered (sem enableCssLayer)
- [x] Route groups: (site) com tracking; (internal) sem tracking
- [x] Login Google + Credentials (e-mail/senha) + validação callbackUrl (anti-CSRF)
- [x] Shell (AppBar + Drawer): nav por permissão, representantes vs admin
- [x] Onboarding wizard (5 passos): autosave com guard booleano (hidrata uma vez), uploads presigned
- [x] Review representantes: aprovar/rejeitar com anti-auto-aprovação + audit log
- [x] Boas-vindas do representante (homepage): welcome-hero/sections/closing/status-alert,
      copy ROCO oficial, CTA catálogo PDF, materiais "Em breve" como Chip (não Tooltip)
- [x] tRPC v11 routers: products, representatives, sync (type-safe, withRBAC procedures)
- [x] REST público `/api/products` + `/api/products/[slug]` (unstable_cache + revalidateTag)
- [x] Cloudflare R2 presigned PUT/GET: imagens públicas, documentos privados (2-step validation)
- [x] BullMQ 6 + Redis: fila erp-sync in-process (instrumentation singleton), retry 3x backoff, DLQ
- [x] Webhook `/api/webhooks/erp` (secret timing-safe, 202 + fila)
- [x] Importador catálogo: SheetJS via CDN, 769 produtos + variantes, normalizações, idempotente
- [x] CRUD produtos: busca/filtros/cursor pagination + paginação real (total, page, perPage),
      form embalagens/badges/categorias, R2 uploads (hoje, desde 2026-09-30: paginação numerada
      com `PortalPagination` — ver 4ª rodada)
- [x] Validação CNPJ/telefone + masking em uploads representantes
- [x] Dashboard: products.stats (total, published, active) + representatives.stats (draft, submitted, etc.)
- [x] Vitest 4: 226 testes, 100% cobertura lógica pura; 18 testes novos para rate limiting
- [x] Rate limiting Redis: login 5/5min + 30/5min global, webhook 60/min, /api/products 120/min,
      presigns 30/5min (fail-open sem REDIS_URL)
- [x] Segurança: Next 16.3.0 (CVEs), CSP R2, audit logs, callbackUrl validation, npm audit 0 vulns
- [x] ESLint: flat config nativo
- [x] i18n Portal: namespace `portal` (~156 chaves) pt/en idênticas
- [x] Bug fixes (7 reais encontrados em teste manual):
      (1) sx via CSS vars (não função em Server Components)
      (2) Tooltip em disabled REMOVIDO (hydration + chip visível)
      (3) Guard booleano hidratação onboarding (form = fonte verdade)
      (4) draftField preprocess ""→undefined (min validação só submit)
      (5) enableCssLayer REMOVIDO (MUI unlayered vence layers por route groups)
      (6) Light mode bgcolor background.default + minHeight 100dvh em (internal) layout
      (7) Processo órfão dev Windows: taskkill antes de restart

### Aquisição de Representantes (2026-08-11)
- [x] Página pública `/{locale}/representantes` (pré-cadastro, CNPJ obrigatório) + nav
      "Força de Vendas" reativada + sitemap + namespace i18n `representatives` pt/en
- [x] `POST /api/representatives/register`: rate limit (5/10min IP + 30/5min global), honeypot,
      dedupe e-mail/CNPJ, transação user+representative(`submitted`)+audit, bcrypt 12
- [x] Primeiro acesso pós-aprovação: `completeProfile` + wizard "modo conclusão"
      (território+documentos), presign/confirm liberados p/ `approved`, alerta nas boas-vindas
- [x] Link "Faça seu pré-cadastro" no login do portal; phone helpers movidos p/ `shared/lib`
- [x] 10 testes novos (registerSchema) → 236 total

### Infra Local (2026-08-11)
- [x] Stack Docker completa sempre no ar: web (localhost:3000) + postgres (host 5433) +
      redis (host 6380), `restart: unless-stopped`; dados preservados no volume (737 produtos)
- [x] `scripts/docker-build.cmd`: build via tar/stdin (bug BuildKit Windows com `[locale]`/`(site)`)
      + `docker compose up -d --no-build web`
- [x] Build-args `NEXT_PUBLIC_*` no Dockerfile — tracking Mautic OFF no bundle da imagem local
- [x] Smoke tests no container: site 200, /api/products com dados, guard do portal 307,
      login credentials E2E (302 + cookie de sessão)

### Site Institucional Completo (2026-08-11 parte 3)
- [x] Home reformulada: hero cinematográfico + institucional "Quem é a ROCO" (dados reais verificáveis)
      + vitrine categorias reais + produtos destaque + CTA Portal ROCO + footer
- [x] `/{locale}/produtos` (listagem): grid + busca (debounce 350ms) + filtro por categoria + paginação
      SSR cacheado via `unstable_cache` (tag "products", revalidate 300s), sem `generateStaticParams`
- [x] `/{locale}/produtos/[slug]` (detalhe): galeria R2 + `next/image`, nome/código/categorias/embalagens/
      badges, CTA "Solicite um orçamento" (modal Mautic), produtos relacionados por categoria
- [x] `SiteFooter` (`src/shared/components/footer/`): rodapé completo em (site) layout.
      Namespace `footer` (~20 chaves pt/en)
- [x] Funções novas: `getPublicProductList`/`getPublicCategoryList` (src/server/lib/public-products.ts)
- [x] 90 testes novos (produtos explorer, detail, funções puras) → suite verde
- [x] `next.config.ts` + Dockerfile/docker-compose suportam `R2_PUBLIC_URL` como build-arg
- [x] Revisão OWASP: nenhum achado crítico/alto novo introduzido

### Upload de mídia, materiais dinâmicos e RBAC editável (2026-08-24)
- [x] Upload de mídia do hero: bug fix `presignUpload`/`confirmUpload` (aceitava só vídeo mesmo para pôster)
- [x] Helper puro `src/server/lib/upload-limits.ts` (validação centralizada tipo/tamanho por campo)
- [x] Componente genérico `src/modules/portal/components/shared/portal-file-uploader.tsx` (dropzone, progresso, validação)
- [x] Schema `materials` (migration 0006) + router tRPC materials (CRUD + presign/confirm 2-step)
- [x] Admin CRUD `/{locale}/portal/materiais` + nav item gate `materials:create`
- [x] Feed somente-leitura em boas-vindas `welcome-materials-feed.tsx` (substitui 4 cards estáticos)
- [x] Arquivos sempre privados (presigned GET sob demanda, nunca `R2_PUBLIC_URL`)
- [x] Permissões novas: `materials:{create,read,update,delete}` no seed
- [x] 5 guardas puras RBAC: canDeleteRole, canEditRolePermissions, wouldSelfLockout, wouldRemoveLastAdmin, canGrantRole
- [x] Router tRPC routers/roles (listRoles/listPermissionsCatalog/createRole/updateRoleMeta/deleteRole/updateRolePermissions/listUsers/assignUserRole/unassignUserRole)
- [x] Tela `/{locale}/portal/perfis` (3 abas: Perfis CRUD, Matriz de permissões, Usuários)
- [x] Permissão `roles:manage` (admin only); perfil `admin` travado em UI
- [x] Slug de perfil imutável pós-criação (coluna `slug` no schema roles)
- [x] 137 testes novos (roles-guards.test.ts 51, upload-limits.test.ts 86) → 485 total
- [x] Segurança: 2 achados ALTOS corrigidos (gate `materials.list`, r2Key omitido do JSON)
- [x] i18n: 408 chaves portal.* verificadas programaticamente (paridade pt/en), bug `site`→`welcome` corrigido

### Página `/contato` e fluxo de recebimento de orçamento (2026-08-24 parte 3)
- [x] Rota pública `/{locale}/contato` (Server Component, resolve produto no servidor via `getPublicProductBySlug`)
- [x] Form com campos: nome/e-mail/telefone obrigatórios, empresa/CNPJ opcionais, assunto (dropdown: call_back/quote/general),
      mensagem opcional, chip de contexto de produto (somente-leitura, removível), checkbox consentimento LGPD obrigatório, honeypot
- [x] Route Handler `POST /api/contact` (síncrono, sem fila): (1) rate limit IP+global `productionSafe: true` (fail-closed),
      (2) INSERT `contact_submissions`, (3) Promise.allSettled RD Station + Resend paralelo (timeout 8s, best-effort),
      (4) responde `201 { ok: true }` assim que INSERT funciona, independente dos canais
- [x] Tabela `contact_submissions` (migration 0007): name, email, phone, company_name, cnpj, subject, product_slug,
      product_name_at_submit, consent_granted + consent_at, rd_station_status/error, email_status/error, ip_address, submitted_at
- [x] UUID client_tracking_id UNIQUE = nossa dedupe (RD API não é idempotente)
- [x] RD Station Conversions API: `event_type` CONVERSION, custom fields `cf_cnpj`/`cf_produto_interesse` (criar à mão no painel RD)
- [x] Resend (e-mail transacional): notificação para `CONTACT_NOTIFICATION_EMAIL` (fallback `NEXT_PUBLIC_CONTACT_EMAIL`)
- [x] Consolidação do menu: 6 → 4 itens (Home, Produtos, Portal ROCO, Contato); 3 intenções agora opções em dropdown `subject`
- [x] Bug corrigido: link "Contato" agora prefixado com locale via `resolveDestination("#contato")`
- [x] Segurança anti-header-injection: CONTROL_CHARS regex bloqueia `\r\n\0` em name/companyName/message/productSlug
- [x] 139 testes novos (contact-submit.test.ts, rd-station.test.ts, contact-email.test.ts) → 623 total

### Rastreio de origem do lead + formulário do catálogo (2026-08-25)
- [x] Módulo puro `src/shared/lib/lead-origin.ts`: lista FECHADA de 10 seções do site (`LEAD_ORIGINS`),
      `LEAD_ORIGIN_PARAM = "origem"`, `normalizeLeadOrigin` (valor forjado → `undefined` → NULL),
      `withLeadOrigin` (preserva querystring/fragmento, idempotente, sem `decodeURIComponent`)
- [x] `resolveDestination(href, locale, origin)` anexa `?origem=` SÓ nas duas páginas internas de
      captura (`/contato`, `/catalogo`) — nunca home, listagem ou URL externa de env
- [x] Todas as CTAs cobertas: nav, rodapé, hero, vitrines da home, listagem/detalhe de produto
      (incl. `quote-cta-button.tsx`, que montava a URL à mão)
- [x] UTM (`utm_source`/`utm_medium`/`utm_campaign`) saneada → campos PADRÃO `traffic_*` do RD
      (sem configuração no painel); origem = seção INTERNA, UTM = campanha EXTERNA
- [x] 4 `conversion_identifier`: `orcamento_produto`/`download_catalogo`/`ligamos_pra_voce`/`contato_geral`
- [x] Retry gracioso do RD: 400 de campo customizado → reenvia UMA vez sem os `cf_*` e marca
      `rd_station_error = validation_retry_ok` (lead entra; time descobre que falta criar `cf_*`)
- [x] `/{locale}/catalogo` volta a ter formulário de captura (nome/e-mail/telefone/empresa +
      consentimento LGPD + honeypot), reaproveitando `POST /api/contact` com `subject: "catalog"`
- [x] Migration `0008_contact_origin_utm.sql`: colunas `origin`/`utm_source`/`utm_medium`/`utm_campaign`
      + valor `catalog` no enum `contact_subject` (aplicada limpa sobre as 7 anteriores)

### Correções da revisão adversarial (2026-08-25)
- [x] **Middleware nunca rodou** — `proxy.ts` estava na RAIZ, mas o Next o procura no nível de `app/`
      (aqui `src/app`). Movido para `src/proxy.ts`. Antes: `/contato`/`/produtos`/`/portal` sem locale
      davam 404, `NEXT_LOCALE` nunca era gravado e o guard de sessão de `/portal`/`/admin` não
      executava (só o `requireAuth()` das páginas protegia). Build agora imprime `ƒ Proxy (Middleware)`
- [x] Painel de erro do formulário do catálogo exibe o link do PDF: falha nossa (Redis fora, 5xx)
      perde o lead, nunca o download — antes o CTA de catálogo morria junto com o Redis
- [x] Teto global de `/api/contact` cobrado só após honeypot + `safeParse`, e 40 → 200/5min
      (é backstop de DOIS funis). Flood de lixo não derruba mais lead legítimo de outro IP
- [x] `RateLimitResult.unavailable` separa 429 `rate_limited` (teto estourado) de 503 `unavailable`
      (limitador fora do ar) — a primeira tentativa numa queda de Redis não é mais tratada como repetição
- [x] 400 de validação vira erro POR CAMPO nos dois formulários (`fields` deixou de ser descartado)
- [x] Espelho de e-mail client usa `contactSchema.shape.email` (fim do regex paralelo divergente)
- [x] `message` aceita quebra de linha (`optionalMultilineField`, só NUL bloqueado) — é `<textarea>`;
      `name`/`companyName`/`productSlug` seguem fechados a CR/LF (vão ao header `Subject`)
- [x] UTM persistida em cookie de primeira parte `roco_utm` (httpOnly, SameSite=Lax, 30d) gravado pelo
      middleware na URL de ENTRADA e lido pelas páginas de captura (`resolveLeadUtm`); redirect de
      locale passou a preservar a querystring

### Contato dinâmico + footer completo + nav "Ligamos pra você" (2026-08-25)
- [x] Schema: 5 chaves `site_settings` (contact.phone, contact.email, contact.address.matriz,
      contact.address.filial, social.links)
- [x] Server lib: `getContactInfo()` e `getSocialLinks()` cacheados (revalidate 60s) — rodapé público
- [x] tRPC router `siteSettings` expõe `list` (admin) e `set` (com validação de chave permitida)
- [x] Footer: telefone com `wa.me`, e-mail, endereço matriz + filial, ícones Instagram/LinkedIn/YouTube
      (SVG inline) + WhatsApp (Globe lucide) — cada ícone só aparece se link existir no banco
- [x] Nav: "Ligamos pra você" como 5o item em pt/en, link `/contato?assunto=call_back&origem=menu`
- [x] Portal `/portal/configuracoes`: admin-editable, 5 campos (MUI v9 Grid v2), seed idempotente
- [x] Seed: `npm run db:seed` agora também upsert dos dados ROCO (não sobrescreve edição do admin)
- [x] Ícones sociais: SVG inline Instagram/LinkedIn/YouTube (não existem em lucide-react)
- [x] Bug fix em `site-settings.ts`: `cachedReadSetting()()` → `cachedReadSetting` (invocação duplicada)

### Capacidade e observabilidade (2026-08-25)
> Origem: teste de carga real no container. UM processo Node, UM event loop — renderizar página
> satura ~1 core (120% de CPU com 30 SSR concorrentes; home de 15–27 ms para p50 122 ms / p90 432 ms,
> ZERO erro HTTP). Postgres nunca foi gargalo (máx. 10 conexões, todas `active=0`, contra
> `max_connections=100`, até 500 concorrentes). Maior alavanca: CDN na frente de `/_next/image`
> (440% de CPU com 96 otimizações simultâneas) — pendente do stakeholder.
- [x] `statement_timeout: 15_000` + `max: 10` explícito no pool (`src/db/index.ts`); verificado no
      `pg` 8.23 que a opção chega ao servidor. Scripts pesados abrem pool próprio, não são afetados
- [x] `INSERT` do lead em `/api/contact` tenta uma 2ª vez no SQLSTATE `57014`: o `statement_timeout`
      conta espera por LOCK, então um `CREATE INDEX` de migration no boot mataria o lead
- [x] Teto de 10 MB no corpo do webhook do ERP, ANTES do parse (header + leitura contada);
      sem `.max(N)` em `products` — o `jobId` por minuto descartaria a 2ª página em silêncio
- [x] `WORKERS_ENABLED` desliga o worker BullMQ sem tirar o `REDIS_URL` (que também é o rate limit
      fail-closed de `/api/contact`). Default LIGADO; só o valor exato `false` desliga
- [x] `GET /api/health`: sem token só `{status:"ok"}` + 200 (liveness); com `x-health-token`
      (tempo constante) uptime, atraso do event loop em JANELA de 60 s + acumulado, contadores do
      pool e `workers: {running, reason}`. `?db=1` opcional distingue `pool_saturated` (200) de
      falha real de conexão (503) e não deixa waiter residual no pool
- [x] Duas recomendações REFUTADAS e registradas no decisionLog para ninguém "consertar" depois:
      `connectionTimeoutMillis` no pool (dispara por CPU travada e viraria LEAD PERDIDO) e subir o
      `max` do pool (banco ocioso em toda a bateria — mais conexões só disputam o mesmo core)

### Chrome de navegação: escala da nav, seletor de idioma, login do portal e rodapé (2026-08-30)
> ⚠️ NENHUMA verificação VISUAL nesta sessão — a extensão do navegador estava desconectada e
> ninguém abriu a página. Tudo foi medido: métricas reais do arquivo Inter servido pelo
> `next/font` para as larguras, e `curl` + parse do HTML servido para o resto. O julgamento
> estético continua PENDENTE DE OLHO HUMANO.
- [x] `--type-nav` deixa de escalar e fixa em **14px** (era clamp 14→17px); tracking 0.06em → 0.04em.
      Caixa alta + tracking pesa mais que o mesmo corpo em caixa baixa — referência de mercado para
      nav em versalete é 13–14px. Corrigido NO PAPEL da escala (`globals.css`), nunca por `className`
      solto no header. O papel `nav` só é consumido pelo chrome de navegação: nenhuma página muda fora dele
- [x] Mobile NÃO encolheu junto: o alvo de toque do painel vem do `py-3.5` (45,5px > 44px do WCAG
      2.5.5), não do corpo da fonte. Removido um `text-ui` que nunca se aplicava ali (mesmo grupo
      `font-size` do `cn()` — `text-nav` descartava em silêncio)
- [x] Seletor de idioma PT ⇄ EN (`language-switcher.tsx` + módulo puro `shared/lib/locale-path.ts`):
      troca o PRIMEIRO segmento do pathname preservando caminho, query e fragmento — não há rotas
      traduzidas (`/pt/produtos` e `/en/produtos` compartilham o segmento). Padrão USWDS "two
      languages": autônimo do idioma de DESTINO, sem bandeira, sem sigla, sem globo
- [x] `<a>` cru (navegação de documento inteiro) de propósito: o `<html lang>` mora no root layout,
      ACIMA de `[locale]`, e não re-renderizaria numa navegação client-side (SC 3.1.1). Confirmado
      em `src/proxy.ts` que o cookie `NEXT_LOCALE` é regravado pelo MIDDLEWARE na requisição
      seguinte — o componente não precisa escrevê-lo
- [x] Sem `useSearchParams` (evita fronteira `<Suspense>` em toda página pré-renderizada): o `href`
      renderizado leva só o CAMINHO e o clique lê a URL VIVA. Verificado: `/pt/produtos?...` renderiza
      `href="/en/produtos"`, e `switchLocalePath` executada com query+hash preserva os dois
- [x] Botão de login do portal (`portal-login-link.tsx`) → `/{locale}/portal/login`, com nome
      acessível do dicionário. É OUTRO destino que o item de nav "Portal ROCO", que vai para
      `/representantes` (pré-cadastro público) — quem já tem conta não tinha caminho nenhum
- [x] Breakpoint de colapso MEDIDO e mantido em `lg` (1024px): 5 rótulos + divisor + seletor + botão
      medem 728px (pt) / 709px (en) contra 868px disponíveis; só deixaria de caber abaixo de ~900px
- [x] Rodapé em DUAS BANDAS sobre a mesma grade (antes: uma coluna `1.5fr` acumulava logo, tagline,
      telefone, e-mail, os dois endereços e as redes). Desnível cai de 291–330px para 42–66px
      (banda 1) e 27–66px (banda 2); pior caso antigo era ao GANHAR espaço — cruzando 1023→1024px a
      coluna perdia 39% da largura e ficava mais ALTA
- [x] Todo bloco de prosa do rodapé passa por `PROSE_BLOCK` (`max-w-xs`): antes só a tagline tinha
      teto, e eram os dois endereços sem limite que empurravam a coluna para 10 linhas
- [x] Matriz e unidade fabril ganharam RÓTULO próprio (`footer.contact.{headquartersLabel,plantLabel}`)
      — a descrição da filial era parágrafo solto sob o endereço da matriz e lia como erro
- [x] `footer.addressLabel` removido dos dois dicionários: era código morto desde a entrada dos
      endereços dinâmicos (nenhum componente o lia)

### Correções da revisão adversarial do pacote acima (2026-08-30)
- [x] **Menu mobile trancava a rolagem ao cruzar o breakpoint** (alta): `lg:hidden` é `display:none`,
      que NÃO desmonta o React — `open` ficava preso, o cleanup nunca rodava e o body seguia com
      `overflow:hidden`. Botão, backdrop e painel estão todos no subárvore escondido, então não
      sobrava controle visível para destravar: TODA rota de `(site)` ficava sem rolagem. Reproduz
      girando um iPad com o menu aberto ou arrastando a janela de 1000→1100px. Corrigido com
      `matchMedia("(min-width: 64rem)")` fechando o painel. A trava de scroll é DESTA branch — a
      armadilha inteira é nova em relação à `main`
- [x] **`aria-label` do seletor anulava o `<span lang>`**: `aria-label` (passo 2C do accname) encerra
      a computação antes do conteúdo (2F), então o autônimo era lido com os fonemas do idioma errado
      — exatamente o que o docblock do componente afirmava ter resolvido. Nome passa a vir do
      CONTEÚDO (`sr-only` + `<span lang>`); string resultante byte-idêntica, sem regressão de 2.5.3
- [x] **Telefone do rodapé abria WhatsApp chamando-se "(47) 3335-2012"** com ícone `Phone`: o MESMO
      href aparecia duas vezes no rodapé com nomes diferentes (3.2.4) e sem propósito determinável
      pelo nome (2.4.4). Ganhou `aria-label` composto com `footer.socialNames.whatsapp` e o
      `WhatsappIcon` do próprio arquivo. NÃO virou `tel:` — o seed descreve o número como canal de
      WhatsApp, não linha de voz. A duplicação é nova: o `readSetting` antigo derrubava o bloco de
      redes com `String(v)` sobre o jsonb
- [x] **"Ligamos pra você" no RODAPÉ apontava para o mesmo destino de "Fale conosco"**: a migração
      para o placeholder `#ligamos` cobriu a nav e esqueceu o rodapé, então o lead chegava ao RD
      Station como `contato_geral` em vez de `ligamos_pra_voce`. Verificado depois da correção que
      `/pt/contato?assunto=call_back&origem=rodape` renderiza `<option value="call_back" selected>`.
      Rótulo EN uniformizado ("We call you" na nav vs "We'll call you" no rodapé)

### Carrinho de Cotação Multi-Produto (2026-08-30)
- [x] Store client-side singleton (`useSyncExternalStore`, `localStorage` chave `roco_cart_v1`)
      em `src/shared/lib/cart-store.ts` com suporte a múltiplos assinantes simultâneos
- [x] Ícone com badge na nav (`cart-nav-link.tsx`), tratamento visual equivalente ao login portal
- [x] Botão "Adicionar ao Carrinho" (`add-to-cart-button.tsx`), Client Component isolado usado em
      `ProductCard` (reestruturado: botão como irmão do `<Link>`, não aninhado) e detalhe de produto
- [x] Página dedicada `/{locale}/carrinho`: listagem com stepper de quantidade, remover, esvaziar,
      botão WhatsApp (mensagem resumida, client-only) e formulário de envio (nome/e-mail/telefone/empresa
      + consentimento LGPD + honeypot) no padrão visual de `/contato`/`/catalogo`
- [x] Backend: reaproveita 100% rota `POST /api/contact` — novo `subject: "cart"` + validação
      `.superRefine` do array `items: {slug, quantity}[]` (obrigatório só para "cart")
- [x] Tabela `contact_submission_items` (migration `drizzle/0009`) para persistir itens da cotação
- [x] Resolução em lote via `getPublicProductsBySlugs` (servidor, nunca confia no client),
      INSERT pai+filhos numa transação, nomes/SKUs resolvidos do banco
- [x] RD Station: novo `conversion_identifier: "carrinho_cotacao"`, campo customizado `cf_produtos_carrinho`
      (pendente criação manual no painel), e-mail lista itens por linha
- [x] `origin` gravado sempre como `"carrinho"` (valor novo em `LEAD_ORIGINS`, lista fechada)
- [x] Sem rate limit dedicado novo — reaproveita limites de `/api/contact` (query cost é mesmo
      independente de 1 ou 20 itens)
- [x] 122 testes novos (cart-store 28, product-card 18, cart-page 44, contact-submit/cart-cases 32)
      → 1098 total. Build detectou 2 erros TS em testes, corrigidos. Lint: 0 erros novos.
- [x] Revisão de segurança: 3 achados (1 Médio pré-existente, 2 Baixo/informativos novos)

### Spec 001 — Site ROCO v2: marca, vitrine e painel (2026-09-30)
- [x] Logos novas (2D branca, 2D com slogan, 3D; azul no tema claro do portal), favicon e ícone Apple em `public/images/logos/` e `src/app/`
- [x] Migration 0010: flags de produto `featured` + `featured_order` + `best_seller` (57 produtos migrados de `top`)
- [x] Conteúdo da home editável: 6 seções por `site_settings` jsonb (layout, fachada, sobre, categorias, destaques, CTA portal)
- [x] Navegação fluida: header persistente em layout + `<ViewTransition>` React nativa (crossfade, prefers-reduced-motion)
- [x] Hero com setas WEG (padrão, indicadores, pausa, teclado ←/→, arraste); carrossel genérico de destaques
- [x] Galeria de produtos: setas + miniaturas + anterior/próximo + breadcrumb + "voltar" restaurando filtros + "ao topo"
- [x] Busca multi-termo sem acento: `matchAllTerms` em `sql-like.ts` (até 6 palavras, `translate` SQL); `%00` como espaço
- [x] Barra lateral de filtros (`<aside>` desktop / gaveta mobile): busca ao vivo + contagem por categoria + "só campeões"
- [x] Orçamento (ex-Carrinho): rota `/{locale}/orcamento`, redirect 308 de `carrinho`, miniatura do produto no card, `origin: "orcamento"`
- [x] Portal reescrito: logo sensível ao tema (CSS) + nav agrupada (5 grupos) + busca Ctrl/⌘+K + drawer colapsável (localStorage)
- [x] Dashboard com indicadores clicáveis (publicados, destaques, campeões, sem foto, representantes, solicitações 30d)
- [x] Tabela de produtos: miniatura + flags `featured`/`best_seller` em 1 clique + "ver no site / copiar link / WhatsApp"
- [x] Formulário de produto por seções (Info, Categorias, Badges, Embalagens, Imagens); nulo em campo opcional LIMPA coluna
- [x] Editor da Página Inicial: upload 2-step presigned (tipo/tamanho ASSINADOS + HEAD no confirm) + fallback para dicionário
- [x] Solicitações (`leads.list`/`byId`): somente-leitura; lista sem e-mail/telefone (só detalhe + auditado); filtro por `subject`
- [x] 1544 testes em 52 arquivos (+446 vs baseline); lint 0 erros (6 warnings pré-existentes); `npm audit --omit=dev` = 0
- [x] Next 16.3.7 + sharp 0.35.5 (CVEs: GHSA-2xp9-vwfh-vxw4, GHSA-p293-qw3h-jr36, GHSA-rgj7-g3m4-5g8c)
- [x] Tracking RD Station desligado em builds Docker locais (ARG + `docker-compose.yml`)
- [x] Validação no navegador: site + portal com 3 perfis de teste (admin, `sales_manager`, só-read); dados de teste revertidos
- [x] Imagem Docker local reconstruída (Next 16.3.7) e container no ar; o smoke no container achou e corrigiu o redirect absoluto `0.0.0.0` da rota de download (agora `Location` relativa)
- [x] Upload REAL de imagem da home contra o R2 — assinatura de tipo/tamanho aceita, PUT adulterado recusado (2026-09-30)
- [x] RF07 conferido: com 0 destaques a vitrine mostra 8 campeões com troféu (2026-09-30)
- [x] Permissões `home_content:*`, `leads:read` e `materials:read` do representante chegam pela migration 0011 no boot (o seed continua válido)

### Revisão pós-entrega da spec 001 (2026-09-30)
- [x] **Embalagens**: todas cadastradas aparecem no site (sem "padrão"). Descrição gerada de tipo + quantidade ("Blister — 12 unidades por embalagem", "Peça avulsa — Vendida por unidade"), EAN quando existe, contagem ao lado do título. API deixa de expor `isDefault`. Portal mostra todas (antes só `is_default`); o formulário acusa embalagem repetida (tipo + quantidade) antes do banco.
- [x] **Cache imediato**: toda edição de produto no portal expira com `{ expire: 0 }` (antes `"max"` servia a versão antiga na primeira visita). Sintoma resolvido: "embalagem cadastrada não aparece".
- [x] **Painel centralizado**: largura única 1280 px em container wrapper (`PORTAL_CONTENT_MAX_WIDTH`) — saíram os `maxWidth: 1200` alinhados à esquerda.
- [x] **Materiais: biblioteca por setor** + gestão separada. Rota `/portal/materiais` unificada: tela (1) Gestão para `materials:create`, (2) Biblioteca para `materials:read` (busca sem acento, filtro/contagem por assunto, cards com tipo/tamanho/data/"Novo" 14d). Menu do representante: Boas-vindas, Materiais, Cadastro, Produtos (Painel saiu).
- [x] **Link estável de material**: rota privada `/api/portal/materials/[id]/download` (autenticada, sessão + `materials:read`), gera presignada R2 60s com `Content-Disposition` RFC 6266/5987 (nome com acento). Sem sessão: 303 para login em idioma do cookie. Antes: URL vencia com aba aberta → erro.
- [x] **Migration 0011**: idempotente, garante permissões `materials:*`, `home_content:*`, `leads:read` + concessões por role (admin, sales_manager, representative) no boot — representante não vê mais "sem permissão".
- [x] **Upload home com assinatura**: presign com `content-type` + `content-length` ASSINADOS (o R2 recusa PUT com outro tipo/tamanho); confirm e update conferem o objeto gravado por HEAD (tipo real, extensão, ≤ 10 MB). Imagem órfã é apagada.
- [x] 1571 testes em 55 arquivos (baseline 1098); lint 0 erros; `npm audit --omit=dev` = 0; `next build` de produção verde.
- [x] Validação ponta a ponta: admin publica 2 materiais → representante vê "Materiais recentes" e biblioteca setorizada → abre PDF pela rota (303 → R2) → sem sessão login no idioma → material apagado 404. Upload home com tipo/tamanho assinados aceito, PUT adulterado recusado.

### Filtros combinados, redes sociais por @perfil e "Portal ROCO" (2026-09-30, 3ª rodada — commit `cc8423e`)
- [x] "Força de Vendas" → "Portal ROCO" em todo texto visível (pt/en); botão da chamada da home
      virou "Faça seu pré-cadastro"; `portal.shell.appName` (pt) = "Portal ROCO".
- [x] `/produtos` com vários filtros: categorias em OU, termos de busca em E (Enter ou "+" fixa o
      termo como chip e libera o campo; até 5 chips); parâmetros repetidos na URL; categoria
      inexistente na URL é ignorada. `getPublicProductList({ categories, searchTerms, … })`.
- [x] Bugs de navegação pré-existentes: "Produtos" no menu com filtros aplicados e voltar do
      detalhe pelo navegador — URL passou a ser a fonte da verdade no explorador.
- [x] Relacionados do detalhe do produto em cache (`perPage` 9 estava fora da lista cacheável).
- [x] Redes sociais no painel: aceita @perfil, nome da página, número de WhatsApp ou link;
      grava o link canônico; ícone, link final, testar link, atalho do telefone do Contato,
      prévia do rodapé; erro por rede bloqueia salvar.
- [x] Testes: +30 `listing-filters.test.ts` (novo), +8 `site-settings-form.test.ts` (22 no
      total), +1 `sql-like-match.test.ts`.

### Paginação numerada, imagens editáveis e download de originais (2026-09-30, 4ª rodada)
- [x] **Paginação numerada em 4 listas do portal** (Produtos, Solicitações, Representantes, Usuários):
      componente reaproveitável `PortalPagination` com primeira/última + 1 vizinha; 20/50/100 itens/página;
      URL como fonte da verdade (`?page=`/`?perPage=`); mudar filtro volta à página 1. Helpers puros
      (`pageCountOf`, `clampPage`, `parsePaging`, `applyPaging`) com testes. Trocar página rola ao topo
      da tabela; `keepPreviousData` mantém conteúdo anterior enquanto carrega.
- [x] **Imagens editáveis no portal** (migration 0012 `product_images.show_on_site`): operador marca
      visibilidade por imagem, "Usar como capa" (leva ao início + marca visível na transação), chips
      "Capa da listagem"/"No site"/"Só no portal". Site: só mostra visíveis, primeira é capa da listagem.
      API pública e detalhe refletem na hora (`{ expire: 0 }`). Aviso se publicado sem foto no site.
- [x] **Download de imagens originais** (permissão `product_images:download`, migration 0013):
      `GET /api/portal/products/images/[id]/download` (individual, 303 → R2 com `Content-Disposition`);
      `GET /api/portal/products/images/zip` (bulk com filtros, streaming `client-zip` 2.5.1, 3000
      arquivos / 2 GiB max, rate limit 20/10min, no máximo 2 ZIPs simultâneos por usuário e 5 por
      processo, encerra após 2 min sem progresso). ZIP com pastas por produto, nomes saneados, arquivo
      de erros se houver. Prefetch de 4 objetos do R2 reduz catálogo de 340 s → 35 s (617 imagens,
      336 MB). Cancelamento fecha as conexões sem erro no log.
- [x] **Dados de teste persistentes** (`npm run db:seed:qa`, só banco local): representante aprovado
      `representante.teste@roco.local` (e-mail sempre `.local`; senha só no `.env.local`), imagens de
      teste nos SKUs 1000/1001 (uma visível, uma só no portal em 3000 px), dois materiais "(TESTE)".
      Idempotente; `--remover` desfaz. `src/db/script-env.ts` compartilhado com o importador de imagens.
- [x] **Componentes e libs reaproveitáveis novos**: `PortalPagination`, `ActionIconButton` (nome
      acessível; tooltip só habilitado; vira link com `href`), `ProductImageTile` (mesmo bloco no
      cadastro e na galeria), `ProductImagesDialog`, `ProductImagesBulkDownloadDialog`;
      `src/server/lib/download-slots.ts` (vagas por usuário/total), `src/core/storage/pull-stream.ts`;
      `formatFileSize` movido para `src/shared/lib/file-size.ts` (com GB).
- [x] **Revisão de segurança OWASP desta rodada** (agente `security`): 0 crítico; 1 alto (pré-existente,
      latente — ver Riscos); 4 médios — 3 corrigidos no mesmo dia (Zip Slip pelo nome de pasta de
      reserva, ReDoS no saneador de nomes, ZIPs simultâneos sem teto), 1 documentado (`show_on_site` não
      é sigilo); baixos: `imagesSummary` sem `includeInactive`, filtros no audit do ZIP, guarda do
      `seed-qa` (host na querystring, e-mail `.local`) e caracteres bidi — corrigidos; o resto em Riscos.
- [x] **Testes**: 7 arquivos novos (51 testes) — `pagination` 7, `product-images` 8,
      `zip-entry-names` 17, `file-size` 3, `product-images-zip` 7, `pull-stream` 5, `download-slots` 4.
- [x] **Container reconstruído com o código final e conferido** (boot com 14 migrations; páginas 200;
      API pública só com imagens visíveis; ZIP sem sessão → 303 relativo). Como representante (login
      real por script): visibilidade 403, avulso 303, ZIPs de produto/filtro válidos, filtro vazio 404;
      2 ZIPs simultâneos abertos → o 3º recebe 429 "busy" (`Retry-After: 30`) e, abortados os dois, o
      próximo passa; 2 ZIPs parados sem leitura → vagas devolvidas sozinhas em 120 s (log do servidor
      registra "Download sem progresso há 120 s"); downloads abortados sem exceção no log.

### Contas, aviso de cadastro em análise e área de atuação com o IBGE (2026-09-30, 5ª rodada)
- [x] **Google oculto** por `AUTH_GOOGLE_ENABLED` (só `true` + credenciais ligam; o provider nem é registrado).
- [x] **Pré-cadastro com confirmação de e-mail**: conta com e-mail não confirmado + cadastro em rascunho;
      só o link leva à fila do admin. Login antes de confirmar: aviso próprio (só depois da senha
      conferir) com link de reenvio; tela de sucesso com "Reenviar e-mail" (espera de 60 s).
- [x] **Esqueci/redefinir senha por link** (60 min): senha nova (bcrypt 12), `passwordChangedAt`, aviso
      "Sua senha foi alterada"; sessões antigas caem na revalidação (≤ 5 min, `authAt` no JWT).
- [x] **Tokens**: fragmento do link (`#token=`), só SHA-256 no banco, uso único atômico, 24 h / 60 min,
      novo pedido invalida os anteriores; confirmação exige clique (antivírus não gasta o link).
- [x] **5 rotas `POST /api/account/*`** (só JSON até 16 KiB, fail-closed) e 3 páginas públicas do portal;
      esqueci-senha e reenviar com resposta genérica e envio em `after()` (anti-enumeração).
- [x] **Política de senha única** (NIST SP 800-63B, navegador e servidor): mín. 8 caracteres, máx. 72 bytes,
      recusa comuns, repetições, sequências e o nome do e-mail ou pedaços dele.
- [x] **CNPJ compartilhado entre pré-cadastros não confirmados** (nenhum apaga o outro; o primeiro a
      confirmar entra na fila; os demais recebem o aviso de conflito) + **limpeza** dos nunca confirmados
      em 7 dias e dos links velhos (`purgeStaleAccountData`, a cada pré-cadastro).
- [x] **SMTP** (nodemailer 10.0.10); envs vazias no `.env` local; links de `AUTH_URL`, nunca do Host.
- [x] **Migration 0014**: `account_tokens`, `user.passwordChangedAt` e `emailVerified = now()` nas contas
      que já existiam; seed cria o admin já confirmado; selo "E-mail não confirmado" no admin.
- [x] **Revisão de segurança** (agente `security`: 0 crítico, 0 alto, 3 médios, 9 baixos): corrigidos M1
      (nome só com letras + saudação só com o primeiro nome + limite por destinatário), M2 (login sem teto
      global — por IP), M3 (login fail-closed com mensagens próprias), B1, B3, B4, B5, B6, B8 e I5 — ver
      decisionLog. Os demais em Riscos.
- [x] **Aviso "cadastro em análise"** no `/portal` para quem entra sem perfil (em análise com data e
      etapas; aprovado com a sessão ainda sem perfil; reprovado com a observação; rascunho; CNPJ em
      conflito; sem cadastro) — `PendingAccessPanel`.
- [x] **Área de atuação com a base do IBGE** (27 estados, 137 mesorregiões, 5.571 municípios, versionada):
      busca única no wizard, na conclusão do cadastro e na edição do admin; tabela
      `representative_territories` (migration 0015); filtro "Estado de atuação" na lista do admin; resumo em
      `region`; código fora da base recusado; o `db:seed:qa` dá áreas ao representante de teste.
- [x] **Bugs achados na validação e corrigidos**: senha com PEDAÇO do e-mail era aceita; o texto do link
      "já utilizado" não cobria o link trocado por um mais novo; o tRPC devolvia ao cliente a consulta SQL
      com os parâmetros em erro inesperado (`errorFormatter`); a busca por nome/e-mail da lista de
      representantes dava 500 (contagem sem JOIN com `user`).
- [x] **Validação**: fluxo de contas ponta a ponta no navegador + capturador SMTP (cadastro → e-mail →
      confirmação; login antes de confirmar; esqueci a senha com senha fraca/confirmação diferente
      recusadas; sessão derrubada após troca por fora; 429 no 4º pedido; e-mail inexistente sem e-mail;
      nome com frase de golpe recusado; saudação "Olá, Ana!"; dois cadastros com o mesmo CNPJ → o segundo
      a confirmar fica fora da fila; 6ª tentativa de login → "Muitas tentativas"); aviso nos estados em
      análise, aprovado e conflito; área de atuação (busca, chips, conclusão salva com 3 áreas e resumo);
      admin pela API (filtro por UF, troca de áreas, código inválido 400, editar notas mantém as áreas,
      busca por e-mail). Contas e auditoria de teste apagadas. Container conferido.
- [x] Testes: 12 arquivos novos → 1744 em 75 arquivos (antes 1660 em 63).

### Pós-5ª rodada (2026-09-30)
- [x] **"Baixar Catálogo" → catálogo online** (`https://catalogo.roco.com.br/catalogo-roco`): padrão de `siteLinks.catalog` via `ONLINE_CATALOG_URL`; vale para o CTA do slide do hero, o CTA de reserva e o link do rodapé (nova aba, sem `?origem=`). Página `/catalogo` segue no ar, sem link. **(Revertido em 2026-11-05: ver decisionLog.)**
- [x] Texto do bloco "Catálogo em PDF" (Configurações do Site) corrigido em pt/en — não é mais o arquivo do botão da home.
- [x] Manual de uso do sistema com 48 telas reais (site, acesso, equipe, representante) e resumo de entregas para o cliente publicados como artifacts privados: manual https://claude.ai/artifact/RWXamY1MKBeUWhBiqa6BeD · resumo https://claude.ai/artifact/Y8PMi7dqU4u1vtwHtDWGno. Capturas feitas no container local com contas temporárias (apagadas ao final) e nomes reais mascarados.
- [x] **Merge da `main`** (6 commits de produção): pop-ups do RD liberados na CSP (hosts dos pop-ups em
      `connect-src`, Google Fonts em `style-src`/`font-src`) e botão próprio de WhatsApp removido (o pop-up
      flutuante do RD o substitui); módulos `rd-station*`, `/api/rd-lead` e formulário do Mautic da landing
      descartados em favor dos daqui — ver decisionLog.
- [x] **Logo 3D em todos os slides do hero** (upload, YouTube e reserva) — antes ficava oculta no slide de vídeo enviado; teste de render novo (`hero-slider-render.test.tsx`), 1749 testes.
- [x] **SMTP das contas funcionando** (Hostinger): local e homologação configurados. Achados: o remetente
      tem de ser a caixa do login (553), a homologação bloqueia a 465 (usar 587 + STARTTLS), senha com `#`
      entre aspas e o container local precisa ser recriado para ler o `.env`. Envios reais de redefinição e
      de confirmação aceitos pelo servidor — ver decisionLog e techContext.

### Ambiente de produção preparado (2026-10-12)
- [x] **Patch de segurança**: Next 16.3.7 → 16.3.8 e source-map-js 1.2.2 — o `npm audit --omit=dev` tinha voltado a
      acusar 2 altas (SSRF no otimizador de imagens, cache poisoning SSG/ISR self-hosted etc.); agora 0.
- [x] **Armazenamento S3 compatível** (`src/core/storage/s3-config.ts`, 12 testes): `S3_ENDPOINT`, `S3_REGION`,
      `S3_FORCE_PATH_STYLE`; cliente único para app, scripts e CSP (antes o endpoint do R2 estava fixo em 3 lugares).
- [x] **MinIO**: buckets `roco-site` (leitura pública só em `products/`, `site/`, `hero/`) e `roco-midia` (equipe da ROCO),
      versionamento, um usuário do app e um da equipe, com políticas restritas; permissões, presign e CORS testados.
- [x] **`midia.roco.com.br`**: CNAME na Cloudflare da ROCO (proxy) + domínio no EasyPanel do MinIO (Let's Encrypt).
      Público 200 com cache, privado 403, listagem 403, HTTP → HTTPS.
- [x] **Banco e Redis de produção** (`whats/roco-db`, `whats/roco-redis`), sem porta pública; banco carregado (737
      produtos, 613 imagens, admin, perfis, hero) sem expor o Postgres; 613 fotos + vídeo do hero no MinIO.
- [x] **Variáveis de produção** gravadas no `site-roco` (27); a landing atual seguiu no ar.
- [x] **Tudo pela Cloudflare** (pedido do stakeholder): `s3.roco.com.br`, `painel-midia.roco.com.br` e `midia.roco.com.br`
      com proxy; `www` no proxy; domínios `*.easypanel.host` removidos do MinIO e do app; Cache Rule sem cache para a API
      e o console (HEAD → GET quebrava a assinatura S3); vídeos até 95 MB (limite de 100 MB do proxy, commit `beea403`).
- [x] **Deploy** (2026-10-12): commit `71744a7` implantado no `site-roco`; site novo no ar em `roco.com.br`. Smoke ok: páginas
      200, fotos pelo MinIO, login do portal e banco ok.

### Camada de segurança (2026-10-12)
- [x] **Turnstile** (`b09a9a9`): verificação anti-robô nos formulários públicos (contato, catálogo, orçamento, pré-cadastro e
      "reenviar" do painel de sucesso) e nas telas de conta (login por senha, esqueci a senha, reenviar confirmação).
      Fail-closed (`captcha` 400; `captcha_unavailable` 503), token de uso único, siteverify com timeout de 5 s, ação conferida
      no servidor. Sem `TURNSTILE_SECRET_KEY` fica desligado (aviso no log de produção).
- [x] **IP do visitante** (`resolveClientIp`, `src/server/lib/rate-limit.ts`): `cf-connecting-ip` só com o par TCP em borda da
      Cloudflare (`CLOUDFLARE_IP_RANGES`); `/api/health` com token devolve `client` para conferência.
- [x] **Cloudflare (zona `roco.com.br`, Free)**: WAF de varreduras em `roco.com.br`/`www` (testado: 403, site 200); rate
      limiting de mais de 10 POST em 10 s por IP nas rotas de formulário, login e conta (testado: 429); TLS mínimo 1.2 (1.1
      recusado); Bot Fight Mode desligado de propósito (bloquearia as chamadas do app ao S3).
- [x] **Dois bugs achados ao fechar a camada** (ver "Resolvido em 2026-10-12"): worker do ERP fora da imagem standalone
      (`9fae93d`) e exclusão de representante sem tirar o perfil (`febc6ab`).
- [ ] **Ainda fora de produção**: `9fae93d`, `febc6ab` e `b09a9a9` (ver "Em Andamento").

### Ajustes do fluxo de lead (2026-10-15, não commitado)
- [x] Menu: "Contato" removido; fica "Ligamos pra você" (`/contato?assunto=call_back`). Rodapé mantém "Fale conosco".
- [x] CNPJ obrigatório em `contactSchema` (contato, catálogo e orçamento), com máscara e dígito verificador; política de
      privacidade ajustada.
- [x] RD Station: `RD_LEAD_SOURCES` (`site-contato-ligamos-pra-voce`, `site-contato-solicite-um-orcamento`,
      `site-contato-fale-conosco`, `site-catalogo-baixar-catalogo`, `site-orcamento-lista-de-produtos`) no
      `conversion_identifier` e sempre em `cf_origem`.
- [x] WhatsApp após o envio (`src/shared/lib/lead-whatsapp.ts`): contato e orçamento abrem `wa.me` numa aba e mostram o botão
      de fallback; catálogo só o botão. Teto de 1900 caracteres na URL.
- [x] 2116 testes em 97 arquivos (novo `lead-whatsapp.test.ts`). tsc ok, lint 0 erros, `next build` verde. Não testado no navegador.

### Catálogo: página própria com formulário e PDF enviado pelo portal (2026-11-05, na `main`, não implantado)
- [x] "Baixar Catálogo" (`#catalogo`, `/catalogo`) volta para `/{locale}/catalogo` (formulário de captura, `?origem=`). Reverte
      2026-09-30 (catálogo online). `ONLINE_CATALOG_URL` removida; `siteLinks.catalog` = `NEXT_PUBLIC_CATALOG_URL` (vazio = página própria).
- [x] PDF enviado em Configurações do Site › Catálogo em PDF (`catalog-file-manager.tsx`, `users:manage`): presign com tipo e tamanho
      assinados, HEAD no confirm, publica na hora, apaga o anterior; audit `site_settings.catalog_file`. Só PDF, até 95 MB. Sem migration.
      Campo de texto "Link do catálogo" removido.
- [x] `GET /api/catalog/download` (303 para URL de 60 s com nome original; fallbacks legado → env → estático; falha → PDF da imagem).
- [x] Bug corrigido: `getCatalogPdfUrl` prefixava `R2_PUBLIC_URL` em caminho `/downloads/...` (daria 404).
- [x] RD Station: `RD_LEAD_SOURCES.catalog` = `catalogo-roco` (em `conversion_identifier` e `cf_origem`).
- [x] Verificação: tsc de `src/` ok, lint 0 erros, testes verdes (2133 em 98 arquivos); `next build` verde em cópia limpa da árvore (na pasta local, `.next/dev/types` ficou corrompida pelo dev server encerrado: apagar `.next/dev` antes de buildar ali). Ponta a ponta contra o bucket de
      homologação `roco-test`: links da home, CNPJ inválido/ausente 400, válido 201, upload real, PUT adulterado 403, não-PDF e
      >95 MB 400, sem sessão 401, `Content-Disposition` correto, troca apaga o anterior. Dados de teste removidos. No navegador: página,
      erro de CNPJ, tela de sucesso e disparo do download (clique interceptado, sem baixar o arquivo).
- [x] Corrigido no mesmo dia: sem PDF enviado, a rota redirecionava ao catálogo online (valor legado de `catalog.pdf-url`). Agora só entrega arquivo; link digitado para `catalogo.roco.com.br` leva a `/{locale}/catalogo`; círculo com recorte do hero trocado pelas seis famílias de produtos. Cada card da família leva a `/produtos` já filtrado (mesmos destinos do dicionário da home, via `resolveCategoryCardHref`; banco fora do ar leva à listagem completa, sem derrubar o formulário).
- [ ] NÃO verificado: envio real ao RD com a origem nova (só payload em teste de unidade; RD sem chave no teste); download até o
      fim no navegador; tela do portal no navegador (só teste de render).

### Qualidade
- [x] `npm run build` verde (incluindo `tsc` completo)
- [x] `npm run test` e `npm run test:coverage` funcionando (1744 testes em 75 arquivos; +84 sobre os 1660 da 4ª rodada) — 1761 em 77 arquivos em 2026-10-12; 1884 em 84 arquivos com a camada de segurança (2026-10-12)

## 🔄 Em Andamento
- [ ] **Selo "Multimarcas", EAN só no blister e qualidade dos leads** (2026-11-27, Médio, não commitado/não implantado):
      selo `seguro` vira "Multimarcas"/"Multi-brand" (só texto, enum mantido); EAN das caixas oculto no site (`showsPackagingEan`),
      dado preservado; `src/shared/lib/lead-quality.ts` recusa nome, e-mail e telefone com cara de lixo no servidor
      (`contactSchema`, `registerSchema`) e nos formulários. Implementado com testes (2195+ verdes), tsc e eslint ok; `next build`
      não rodado; não testado no navegador. Pendente opcional: consultar CNPJ numa base pública (BrasilAPI) para recusar CNPJ
      inexistente ou baixado. Heurística: não pega lixo plausível.
- [ ] **Meta Pixel + API de Conversões** (2026-11-11, Alto, não commitado/não implantado): código pronto (Pixel no navegador,
      CAPI no `POST /api/contact`, migration 0018, CSP). Falta: token CAPI (`META_CAPI_ACCESS_TOKEN`, runtime) e ID do Pixel
      (`NEXT_PUBLIC_META_PIXEL_ID`, build-arg com rebuild) no `site-roco`; teste com `META_CAPI_TEST_EVENT_CODE` (depois remover);
      deduplicação no painel; domínio roco.com.br na Meta (TXT na Cloudflare); smoke do Pixel no navegador; ROCO configura a venda
      no RD Station. Decisão em `decisionLog.md` (2026-11-11).
- [ ] **Catálogo — pós-deploy** (2026-11-05, Alto, na `main`, não implantado): (1) enviar o PDF atual em Configurações do Site
      depois do deploy; sem isso vale o PDF da imagem; (2) `cf_origem` continua faltando no painel do
      RD (a origem segue no `conversion_identifier`); (3) revisão do `security` ainda não feita para `GET /api/catalog/download` e
      para o upload `catalogPdf`.
- [ ] **Ajustes do fluxo de lead** (2026-10-15, Alto, não commitado/não implantado): implementado; falta smoke no navegador
      (contato, orçamento e catálogo: CNPJ obrigatório, aba do WhatsApp e botão de fallback, origem no RD). Criar `cf_origem`
      no painel do RD (sem ele o valor `site-*` por assunto é descartado em silêncio). Ver decisionLog 2026-10-15.
- [ ] **Spec 003 — deploy** (Alto, junto com a camada de segurança; depende da `main` e do aval): em produção conferir
      "AI Crawl Control"/"Block AI bots" na Cloudflare (podem bloquear sem aparecer no robots.txt), gerar `INDEXNOW_KEY` e
      registrar o origin trial do WebMCP para `roco.com.br` (`WEBMCP_ORIGIN_TRIAL_TOKEN`).
- [ ] **Spec 003 — indexação** (Médio): Search Console e Bing Webmaster (sitemap, pedido de indexação de home, produtos e
      categorias); Rich Results Test e validator.schema.org na home, listagem e 3 produtos.
- [ ] **Spec 003 — conector MCP** (Médio): conectar `/mcp` no Claude como conector personalizado e testar 3 perguntas reais.
      `initialize`, `tools/list` e `tools/call` (`buscar_produtos`) já testados por curl e MCP Inspector em build local.
- [ ] **Spec 003 — WebMCP** (Baixo): não testado no navegador (API inativa no Chrome local). Conferir as seis ferramentas com o
      trial e zero erro no console quando a API não existe.
- [ ] **Spec 003 — Cloudflare** (Baixo): avaliar `/mcp` na regra de rate limiting (hoje só o limite do Redis).
- [ ] **Spec 003 — conteúdo** (Médio, depende da ROCO): CNPJ e data de fundação (D2, fora do site até confirmar); FAQ real
      (D4; `FAQPage` só com respostas aprovadas); descrições de produto faltando em pt/en; nomes de categoria do ERP em caixa
      alta (ex.: HIDRO_LATÃO) que aparecem em llms e `/sobre`; textos de categoria (fase 6, se D7 mudar).
- [ ] **Spec 003 — medição** (Baixo, fase 7): origem "assistente de IA" nos leads (referrer ou `utm_source=chatgpt.com` no
      `roco_utm`, como valor de `traffic_source`, sem dado pessoal).
- [x] **Página `/contato` e fluxo de recebimento — CONCLUÍDA 2026-08-24 parte 3**: site não tinha forma
      real de receber pedidos. Entregue rota + form + integrações RD Station + Resend + rate limit +
      segurança. 139 testes, 0 regressão. Pendências do stakeholder: provisionar RD Station API Key
      e campos customizados, Resend domínio verificado.
- [x] **Carga inicial de imagens de produto — CONCLUÍDA 2026-08-23**: token corrigido pelo
      stakeholder; `npm run db:import-images` subiu 613 imagens (336 MB) para 593 produtos no
      bucket `roco-test`, 0 falhas, chaves/registros no formato do portal; re-execução pula tudo
      (idempotência verificada); objeto amostrado byte-idêntico ao original; container web
      recriado com as envs R2 (portal apto a presign/confirm/delete).
- [x] **`R2_PUBLIC_URL` — RESOLVIDO 2026-08-23**: stakeholder habilitou o r2.dev
      (`https://pub-a1a98630b8f4417ebc7e9d2098e8c2f9.r2.dev`); URL gravada em `.env`/`.env.local`
      e imagem Docker rebuildada com os build-args R2_PUBLIC_URL + R2_ACCOUNT_ID. Verificado:
      listagem/detalhe servem as fotos reais via next/image (otimizador 200), CSP img-src com o
      host. Em produção, avaliar domínio custom no lugar do r2.dev (cache/branding).
- [ ] Segunda rodada de fotos: mapear 132 arquivos sem produto (faixas 1906–1919, 2237–2280,
      3068–3179 ausentes do catálogo + 11 nomes livres) e 144 produtos sem foto.
- [ ] Smoke test portal (login, RBAC, uploads, presigned URLs, webhook ERP)
- [ ] **Provisionar infra prod** (Alto): Postgres, Redis e armazenamento (MinIO, com prefixos privados) **feitos em
      2026-10-12** (ver "Ambiente de produção preparado"). Pendentes: Google OAuth (oculto por `AUTH_GOOGLE_ENABLED`), RD
      Station API Key de produção + campos customizados, Resend domínio verificado e SMTP do domínio da ROCO. O Redis segue
      obrigatório: sem ele `/api/contact` responde 503 e nenhum lead entra.
- [ ] **Deploy da camada de segurança** (Alto, aguarda o stakeholder): avançar a `main` até `b09a9a9` e implantar o
      `site-roco`. Sem isso, produção segue sem o worker do ERP e sem Turnstile.
- [ ] **Chaves do Turnstile** (Alto): `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (build-arg, exige rebuild) e `TURNSTILE_SECRET_KEY`
      (runtime) no `site-roco` e no `roco-test`, do mesmo widget.
- [ ] **Conferir o IP do visitante** em produção e homologação (`GET /api/health` com `x-health-token`:
      `client.viaCloudflare: true` e IP público).
- [ ] **Regra de rate limiting da Cloudflare**: incluir cada rota pública nova de formulário (hoje: contato, pré-cadastro,
      login e `/api/account/*`).
- [ ] **RD Station: criar `cf_origem` no painel** (Alto, stakeholder — atualizado 2026-08-31): dos
      cinco `cf_*` que o código envia, a conta já tem `cf_cnpj`, `cf_produto_interesse`,
      `cf_produtos_carrinho` e `cf_mensagem`; **falta só `cf_origem`**, em Configurações > Campos
      personalizados. A API Key não cria campo (só OAuth).
      ⚠️ **A redação anterior deste item estava errada** e prometia um alarme que não existe: ela
      dizia que faltar um `cf_*` gravaria `validation_retry_ok` em `rd_station_error`. Sonda de
      2026-08-31 provou o contrário — a Conversions API respondeu **HTTP 200 até para um campo
      deliberadamente inventado**, ou seja, DESCARTA EM SILÊNCIO o que não conhece. Não há 400,
      não há retry, não há coluna acusando nada. Sem os campos criados, CNPJ, produto, origem e
      lista do carrinho simplesmente somem, sem rastro dos dois lados. A única conferência possível
      é abrir um contato no painel do RD e olhar (a API Key não autoriza `GET /platform/contacts`).

## 🗺️ Roadmap Estratégico (avaliação multi-agente 2026-08-23)
Análise de 5 áreas (conversão, portal/CRM, dados/integrações, SEO, segurança/LGPD) sobre o código
real — 29 oportunidades ancoradas em arquivo/rota. Artefato completo publicado para o stakeholder
(claude.ai/code/artifact/de6b6f9c-4ef2-4563-8e94-e1a40818e1ef). Síntese em 3 fases:
- **Fase 0 (pré-launch)**: rate-limit fail-closed + IP confiável; canonicalização www→apex (resolve
  CORS Mautic + SEO); Turnstile no register; LGPD (banner consentimento + /privacidade); curadoria
  em LOTE de published no admin (destrava go-live); ficha técnica B2B (EAN/NCM/embalagens já no
  banco, não exibidos); nav "Produtos" + /sobre + /contato; 2ª carga de fotos (132 órfãs via
  planilha de mapeamento); SEO fundação (sitemap dinâmico de produtos — reverter parcialmente
  decisão 2026-08-11 com cache por tag, hreflang/canonical, fix <html lang> via cookie, OG por
  produto, malha de links rastreável, facade do YouTube p/ LCP).
- **Fase 1 (quick wins)**: busca unaccent+multi-termo+categoria; orçamento com contexto do produto
  (prefill Mautic + WhatsApp contextual); JSON-LD Product/Breadcrumb/Organization; notificações
  WhatsApp (MCP configurado, zero uso no código — ciclo do representante + alerta de lead);
  gestor de materiais de venda no admin (mata os 6 "Em breve").
- **Fase 2 (salto de valor)**: full-sync ERP com preço+estoque (DESTRAVADOR — priceCents é coluna
  morta); catálogo comercial do representante; badge dinâmica pronta-entrega; carrinho de cotação
  multi-item no site; cotação estruturada do representante → fila interna; upload de imagens em
  massa no admin; ciclo de vida de documentos (deleteDocument + retenção LGPD).
Tese: 4 movimentos — tirar atrito do funil de cotação → portal com motivo de uso semanal →
catálogo vivo via ERP → cotação como dado estruturado.

## 📋 Backlog MVP / Pós-MVP
### Infra (pré-launch — decisão stakeholder)
- [x] **Virada do site novo** (2026-10-12): `main` em `71744a7` implantada no `site-roco`; smoke ok. Passo a passo e rollback
      em techContext ("Ambiente de Produção").
- [ ] **Backup automático do `roco-db`** (2026-10-12): EasyPanel › Cópias de segurança com destino S3 (bucket no MinIO).
- [x] **Fixar a versão da imagem do MinIO** (2026-10-12): `pgsty/minio:RELEASE.2026-08-04T00-00-00Z` (era `:latest`).
- [ ] **E-mail de produção** (2026-09-30): remetente do domínio da ROCO (caixa própria, ex.:
      nao-responda@roco.com.br), SPF/DKIM e `AUTH_URL` https. Hoje local e homologação enviam pela caixa
      da Archicode.
- [ ] **Bucket R2 separado para conteúdo privado** (Alto, infra): criar bucket sem acesso público para
      materiais/documentos de representante (hoje compartilhado com bucket público hero/produtos).
      Mitiga risco de exposição via r2.dev — ver Riscos de Segurança (TOCTOU e bucket compartilhado).
      → Em produção resolvido em 2026-10-12: no MinIO, `materials/` e `representatives/` são privados por política do bucket. Vale ainda para a homologação (R2 `roco-test`).
- [ ] **CDN na frente de `/_next/image`** (Alto, MAIOR alavanca de capacidade, 2026-08-25): é o
      endpoint mais caro do sistema — 440% de CPU com 96 otimizações simultâneas (sharp em threads
      nativas), no MESMO container que renderiza página. Cache de borda resolve; é CONFIGURAÇÃO do
      stakeholder (Cloudflare já está no caminho), não código.
- [ ] **`HEALTH_METRICS_TOKEN` em produção** (2026-08-25): sem a env, `/api/health` não expõe métrica
      nenhuma a ninguém — o incidente de saturação volta a ser invisível. Gerar um segredo e apontar
      o monitoramento para `GET /api/health` com o header `x-health-token` (o healthcheck da
      PLATAFORMA continua sem token, no caminho de liveness).
- [ ] **Serviço worker dedicado antes de escalar para 2+ réplicas web** (2026-08-25): a receita é
      SERVIÇO web com `WORKERS_ENABLED=false` + SERVIÇO worker com a flag ligada. Env é por serviço,
      não por réplica. Desligar a flag sem ter consumidor em lugar nenhum é falha SILENCIOSA (o
      webhook do ERP segue respondendo 202) — conferir `workers` em `/api/health` depois de mexer.
- [ ] **Readiness de verdade (migration quebrada)** (2026-08-25, Médio): `/api/health` sem token é
      LIVENESS incondicional e responde 200 mesmo com o banco sem tabela — o `CMD` do Dockerfile usa
      `||` de propósito para o servidor subir mesmo com `scripts/migrate.mjs` falhando (foi o
      incidente `42P01`). Um sinal do passo de migração (marcador em disco lido pela rota) fecharia
      isso; hoje a checagem é olhar as linhas `[migrate]` no log do container.

### Portal (pós-launch inicial)
- [ ] **Rate limiting** (ALTO): webhook, presign, /api/products, login via @upstash/ratelimit
- [ ] Confirmar assunções negócio: N categorias por produto? Preço sincronizado? Universo ERP
      vs só catálogo? Badges oficiais?
- [ ] Contrato full-sync ERP (worker trata webhook; full-sync = not_implemented)
- [ ] deleteDocument endpoint (UI não tem remover documento confirmado)
- [ ] E2E + component tests; /portal/produtos com next/image (hoje <img> cru)
- [ ] Uploads órfãos no R2 (presign sem confirm) — job de limpeza futuro
- [ ] **Ação do admin para cadastro sem confirmação** (2026-09-30): reenviar o link ou confirmar
      manualmente — hoje só a própria pessoa reenvia (tela de sucesso, login ou `/portal/confirmar-email`).
- [ ] **E-mail avisando a aprovação/reprovação do cadastro** (2026-09-30, sugestão): hoje o representante
      descobre ao entrar no portal (aviso "cadastro em análise"/"aprovado").
- [ ] **Se o Google SSO voltar** (2026-09-30): corrigir antes a concessão automática de `representative`
      (Riscos) e decidir o `emailVerified` das contas criadas pelo Google.
- [ ] **Spec 002 — Embalagens no padrão GS1** (2026-09-30, EM ESPERA): discussão documentada em
      `memory-bank/specs/002-embalagens-gs1.md`, com 4 decisões pendentes do stakeholder.
- [x] **Convite de usuário pelo portal** (2026-10-13): Perfis › Usuários › Convidar usuário (link para definir a senha, 72 h).
- [ ] **Alterar minha senha (logado) e desativar usuário pela tela** (2026-10-13): ainda não existem.
- [ ] **Gerente comercial (`sales_manager`) sem envio e remoção de fotos** (2026-10-12): hoje só baixa; confirmar com o
      stakeholder se é a intenção.

### Site (pós-MVP home/produtos)
- [ ] **Pop-ups do RD** (vindos da `main`): smoke test no navegador em produção (botão de WhatsApp do RD
      visível, cookies `rd_*`, console sem violação de CSP); decidir se o pop-up "teste" de scroll
      (id 9325167) deve ser pausado e se o telefone terá máscara internacional (exigiria liberar
      cdn.jsdelivr.net em `script-src`). Os pop-ups só reavaliam as regras no carregamento inicial.
- [x] **Página `/catalogo` sem link** (2026-09-30) — **RESOLVIDO 2026-11-05**: a página voltou a ser o destino do "Baixar Catálogo" (formulário + PDF enviado pelo portal). Ver decisionLog 2026-11-05.
- [ ] **Dados de `site_settings` não têm dimensão de locale** (2026-08-30, Médio): os endereços e a
      descrição da unidade fabril vêm do banco em PORTUGUÊS e renderizam assim na versão em inglês,
      sem `lang="pt"` (WCAG SC 3.1.2, "Language of Parts") — o rodapé está em toda página de `(site)`.
      Não tem correção local: a tabela é chave-valor sem coluna de idioma. Opções: chaves por locale
      (`contact.address.matriz.en`) ou valor `jsonb` `{pt, en}` com fallback. Achado da revisão
      adversarial de 2026-08-30, REFUTADO como regressão daquele pacote (é byte-idêntico desde
      `692ae7c`) e registrado aqui como dívida.
- [ ] **Item de nav ativo distinguido só por matiz** (2026-08-30, Baixo): o único diferencial do
      item ativo é o tom ciano (1,20:1 contra o inativo) — 1.4.1 pede um segundo canal. Sugestão:
      filete/underline sob o item ativo, que já existe como linguagem no filete dual-tone da barra.
      Não bloqueia: `aria-current="page"` já cobre leitor de tela.
- [ ] **Endereços do banco sem `overflow-wrap`** (2026-08-30, Baixo): um token muito longo colado no
      admin (URL, CEP grudado) estouraria a coluna de prosa do rodapé. `PROSE_BLOCK` limita a
      MEDIDA, não quebra palavra — só o e-mail tem `break-words` hoje.
- [ ] **Vídeo do hero: trocar embed YouTube por MP4 self-hosted** (2026-08-12): pedir o arquivo ao
      stakeholder; remove youtube-nocookie da CSP `frame-src`, elimina tracking de terceiro (LGPD)
      e o player em conexões lentas. Avaliar `prefers-reduced-motion` (pôster já cobre fallback).
- [x] **Endurecer `/api/contact` contra bot** (2026-08-24): **Turnstile em 2026-10-12** (ação por assunto). Pendente, se o
      spam em lote aparecer: confirmação de e-mail antes do INSERT.
- [ ] **Endurecer register contra enumeração/spam** (revisão 2026-08-12): **Turnstile em 2026-10-12** barra o robô antes do
      schema e do banco; pré-cadastros que não confirmam ficam fora da fila (desde 2026-09-30) e são apagados em 7 dias.
      Segue aberto o oráculo `email_exists`/`cnpj_exists` (B2), agora atrás do desafio.
- [ ] Busca por nome de categoria na listagem `/produtos` (revisão 2026-08-12): a busca cobre
      nome (pt/en) + SKU; categoria só via filtro select. Placeholder já ajustado para não
      prometer o que não faz — implementar se o stakeholder quiser busca unificada.
- [ ] Smoke test tracking RD Station no navegador (pixel, tracking, CSP clean)
- [x] ~~Confirmar certificação/selo GPTW~~ **RESOLVIDO 2026-08-23**: arte oficial com vigência
      fev 2026 – fev 2027 recebida e no rodapé (ver Riscos de Segurança)
- [ ] Liberar `https://www.roco.com.br` nas "CORS Valid Domains" do Mautic (hoje só `roco.com.br`),
      ou canonicalizar host — senão visitas via `www` não amarram ao contato
- [ ] Decidir política consentimento (LGPD) para tracking Mautic
- [ ] Subir PDFs das seções do site (catálogo, notícia técnica, brochura) na rota de download
- [ ] Metadata/SEO definitiva + favicon/OG oficiais (home e páginas de produtos)
- [ ] Blog/Notícias (backlog futuro quando CMS/fonte de conteúdo definida)
- [ ] Newsletter integrada (backlog futuro quando infra de e-mail definida)

## 🐛 Débitos Técnicos
- **3 advisories altos só em dependências de desenvolvimento** (2026-09-30): `brace-expansion`,
  `browserslist` e `js-yaml` (transitivas de tooling). `npm audit --omit=dev` = 0 — não vão para a imagem.
- **Log `[auth][error] CredentialsSignin` a cada login recusado** (2026-09-30, Baixo): é o logger padrão do
  Auth.js (com stack); ruído no log de produção. Dá para filtrar com `logger` na config do Auth.js.
- **Miniaturas do portal carregam original** (2026-09-30): cadastro + galeria do produto usam `<img>`
  cru da original (não `next/image`). Pesa em arquivos grandes; débito pré-existente já marcado
  "/portal/produtos com next/image".
- **`npm run db:migrate` não funciona do host** (2026-09-30): o `drizzle.config.ts` não carrega o
  `.env.local` e o comando sai com código 1 sem mensagem. Contorno: `node --env-file=.env.local
  scripts/migrate.mjs`. Correção possível: carregar `.env.local` no próprio `drizzle.config.ts`.
- **Node 20 local será incompatível jan/2027** (2026-09-30): o AWS SDK avisa que as versões
  publicadas a partir da primeira semana de janeiro de 2027 exigem Node ≥ 22; o Docker já usa
  node:22-alpine. Atualizar o Node local para 22.
- **Erro do ZIP aparece como página de texto** (2026-09-30, Baixo/UX): a rota não é página, então
  429/413/404 aparecem como texto cru no navegador. O resumo prévio já barra vazio e grande demais;
  melhoria possível: checar a rota antes de disparar o download.
- **Retenção de `contact_submissions` (LGPD)** (2026-08-24): tabela contém dados pessoais (ip_address);
  sem policy de retenção hoje (indefinida). Recomendação: definir prazo (ex.: 1 ano) e job de limpeza automática.
- **PDFs + vídeo das boas-vindas** (contactos, política comercial, logística, Sistema DW) —
  atualmente disabled; links precisam de upload/asset públicos.
- **Funções puras não exportadas** (2026-08-11): `categoryName` em `products-explorer.tsx`
  e outras em `public-products.ts` não são módulos testáveis isoladamente — testáveis só via componente.
  Refatorar para `src/server/lib` quando escala de testes crescer. (`interpolate` já migrou para
  `src/shared/lib/interpolate.ts` com testes próprios — 2026-08-12.)
- ~~SiteHeader não sticky/fixed~~ **RESOLVIDO 2026-08-12**: header virou faixa fixa translúcida
  padrão WEG (backdrop-blur, fundo sólido ao rolar, filete dual-tone) com painel mobile full-width
  (backdrop + trava de scroll). `.nav-glass` removida do globals.css (histórico no git).
- **Seções "Notícias" e "Newsletter" omitidas** (2026-08-11): padrão WEG não replicado (sem CMS/e-mail
  marketing hoje). Backlog pós-MVP quando houver fonte de conteúdo real.
- **Processo órfão dev server Windows**: taskkill manual necessário antes de `npm run dev` restart
  (mitigado 2026-08-11: teste contínuo agora roda no container Docker; dev server só para hot reload
  — `docker compose stop web && npm run dev`).
- Avaliar tornar CNPJ obrigatório em representantes (atualmente só se preenchido).
- `roco-wordmark-white.png` (wordmark 3D) tem leve bleed; logo 2D é principal.
- `docs/documento` (~98 MB) versionado — avaliar LFS/storage externo.
- **xlsx via CDN tarball**: fora do npm audit — reauditar manualmente a cada atualização.
- E2E e component tests da UI do portal faltam (vitest cobre lógica pura).
- Audit logs export/retention policy indefinida.
- **Rótulos crus e copy antiga no portal** (2026-10-12, Baixo; a regra 1 do CLAUDE.md exige dicionário): "YouTube ID" fixo em
  `src/modules/portal/components/hero/hero-form-dialog.tsx`; "Upload (R2)" no dicionário (chave `upload`) é texto antigo, o
  storage é MinIO; "download" aparece cru na matriz de perfis quando falta a chave em `matrix.actionsLabels`
  (`roles-matrix-tab.tsx`).

## ✅ Métricas de uso da IA (2026-10-13)
- [x] Card "Uso da IA" no dashboard (conversas por IA, consultas por ferramenta, cliques em "Conectar ao Claude", links de
      orçamento abertos, orçamentos enviados com origem `assistente-ia`). Testado local: `/mcp` por curl, cliques, link de
      orçamento e o card no portal. Não mede instalações (ver decisionLog).

## ✅ Spec 003 — Site pronto para IA (2026-10-13, na `main`, não implantada)
- [x] `<html lang>` pela URL: header `x-roco-locale` no `src/proxy.ts` (`ROOT_ROUTES` = api, mcp; matcher exclui `mcp`).
- [x] canonical + hreflang (`pt-BR`, `en`, `x-default`) em todas as páginas públicas (`buildAlternates`).
- [x] Listagem: uma categoria indexável; busca e combinações `noindex, follow` (`listing-seo.ts`); `/orcamento` noindex.
- [x] `robots.ts`: robôs de IA liberados (D1); `Disallow` de `/api/`, portal, admin e orçamento.
- [x] Sitemap dinâmico com produtos publicados e categorias, `lastmod` real e alternates (1.518 URLs no banco local).
- [x] OG padrão 1200×630 (`public/images/og/roco-og.jpg`) e OG por produto com a capa.
- [x] JSON-LD: Organization (todo o site); WebSite + SearchAction e ItemList (home); Product sem `offers` + BreadcrumbList;
      ItemList (listagem); ContactPage; AboutPage. `serializeJsonLd` escapa `<`.
- [x] `/{locale}/sobre` (link no rodapé) com os fatos de `getSiteFacts`.
- [x] `/llms.txt` e `/llms-full.txt` em pt (cache 1 h).
- [x] MCP público `/mcp` (cinco ferramentas) + `/.well-known/mcp.json` e `/.well-known/mcp/server-card.json`.
- [x] WebMCP (`WebMcpTools` no layout `(site)`; seis ferramentas; origin trial por env).
- [x] Origens de lead `sobre` e `assistente-ia`.
- [x] IndexNow (`/indexnow.txt`; envio em `after()` em `products.update` e `setPublished`; desligado sem `INDEXNOW_KEY`).
- [x] `checkRateLimit` com opção `cost`; `public-products.ts` com `getPublicProductBySku`, `getPublicProductIndex` e `ean`.
- [x] Bugs achados pelos testes e corrigidos: `toInternationalPhone` tratava DDD 55 (RS) como DDI; regex de CEP sem limite de
      palavra.
- [x] Verificação: tsc ok; lint 0 erros; 2067 testes em 92 arquivos; `next build` verde; smoke no build de produção local.
- [x] Revisão do `security`: 0 crítico, 0 alto; 3 médios corrigidos no mesmo dia (limite do `/mcp` por mensagem e global,
      lote ≤ 10; cache só por slug/SKU do índice; slug com `encodeURIComponent` nas URLs de llms e MCP).

## ✅ Resolvido em 2026-10-12
- **Worker do ERP nunca subia na imagem standalone** (`9fae93d`): `instrumentation.ts` estava na RAIZ do repo (o `app/` mora
  em `src/app`). Movido para `src/instrumentation.ts`. Produção e homologação mostravam `workers: { running: false, reason:
  "not-initialized" }`: o webhook do ERP respondia 202 com a fila sem consumidor. Verificado: o arquivo existe em
  `.next/standalone/.next/server/` e o standalone local loga "[queue] Worker erp-sync registrado." (`workers.running: true`).
  Produção só recebe a correção no deploy de `9fae93d`.
- **Excluir representante deixava a conta com o perfil `representative`** (`febc6ab`): `representatives.delete` apagava só o
  cadastro. A pessoa seguia com as permissões de representante, e quem tinha sido desabilitado voltava a entrar (a trava
  `disabledAt` mora na linha apagada). Agora o perfil sai na mesma transação e o audit traz `roleRemoved`. Verificado contra o
  banco local. Produção só recebe a correção no deploy de `febc6ab`.

## ✅ Resolvido em 2026-08-25
- **Rastreio de origem do lead — CONCLUÍDO**: até aqui o lead que chegava ao RD Station só distinguia
  orçamento de contato geral e não carregava NENHUM sinal de qual seção do site o produziu. Agora leva
  origem interna (`cf_origem`, lista fechada de 10 seções) + campanha externa (`traffic_*`), quatro
  `conversion_identifier` por intenção de negócio, e `/catalogo` — que desde a saída do Mautic era
  download direto sem capturar nada — volta a ter formulário. Migration 0008 aplicada.
- **BUG GRAVE PRÉ-EXISTENTE: o middleware nunca rodou** (descoberto na verificação de fumaça, não na
  revisão). `proxy.ts` na raiz do repo enquanto `app/` mora em `src/app` → compilado, nunca registrado
  (`middleware-manifest.json` com `"middleware": {}`). Toda URL sem prefixo de locale dava 404
  (`/contato`, `/produtos`, `/portal`), `NEXT_LOCALE` nunca era gravado e o guard de sessão de
  `/portal`/`/admin` não executava. Movido para `src/proxy.ts` (com aviso no topo). Verificado:
  `/contato` → 307 `/pt/contato`, `/pt/portal` → 307 login, `/pt/portal/login` → 200, `/api/products` → 200.
- **Catálogo deixou de ser refém do Redis**: com o formulário novo, uma queda de Redis (rate limit
  fail-closed) matava o CTA de catálogo em todo o site. O painel de erro passa a exibir o link do PDF.
- **Flood de lixo não derruba mais lead legítimo**: o balde global era cobrado antes do parse e em
  paralelo ao de IP; 41 POSTs de corpo vazio de um IP bloqueavam todo mundo por 5 min. Ordem corrigida
  (IP → honeypot → schema → global) e teto 40 → 200. Reverificado contra o servidor real.
- **400 deixou de virar "tente novamente em instantes"**: `fields` agora vira erro por campo nos dois
  formulários; o regex de e-mail duplicado deu lugar a `contactSchema.shape.email`; e `message` aceita
  quebra de linha (era `<textarea>` que reprovava qualquer Enter).
- **UTM passou a sobreviver à navegação**: cookie `roco_utm` gravado pelo middleware no pouso e lido nas
  páginas de captura; o redirect de locale parou de descartar a querystring.

## ✅ Resolvido em 2026-08-24
- **Página `/contato` e recebimento de orçamento — CONCLUÍDA**: site não tinha nenhuma forma real de receber pedidos até hoje. 3 dos 6 itens do menu apontavam para `/contato` (404); botão de orçamento descartava contexto e mandava para PDF. Fluxo novo: formulário público envia lead a RD Station (CRM da ROCO) via Conversions API + e-mail para time comercial via Resend, ambos best-effort; lead SEMPRE gravado em `contact_submissions` primeiro (síncrono, sem fila). Envio paralelo com timeout 8s. Rate limit 8/10min IP + 40/5min global, ambos `productionSafe: true` (fail-closed). Contexto de produto preservado via `?produto=` query param. 139 testes, 0 regressão. Ver decisionLog 2026-08-24 (RD Station, Resend, consolidação menu, contact_submissions, fluxo síncrono).
- **Achado de segurança ALTO 1**: `materials.list` aceitava gate `materials:read` em vez de `materials:create` — representante conseguia ver rascunhos não publicados. CORRIGIDO: gate trocado para `permissionProcedure("materials","create")` (admin only).
- **Achado de segurança ALTO 2**: `r2Key` bruta vazava no payload JSON de `materials.list`/`listPublished` — combinado com bucket R2 público (r2.dev), permitia montar URL pública contornando link presignado. CORRIGIDO: `withDownloadUrl` agora omite `r2Key` do retorno (expõe só `downloadUrl`). Componentes consumidores (`MaterialRow`, form edição) ajustados para patch parcial (reenviam `r2Key` só se arquivo trocado, senão omitem).
- **Anti-header-injection em `/api/contact`**: CONTROL_CHARS regex (`[\r\n\0]`) bloqueia caracteres de controle em name/companyName/message/productSlug — previne injeção de cabeçalho de e-mail via Resend (mitiga risco teórico de header injection caso o backend do Resend não sanitize).

## ✅ Resolvido em 2026-08-23
- **Sidebar colapsável do portal**: toggle no AppBar com persistência localStorage por usuário (larguras 260/72px); padrão `next/navigation` decidiu estado inicial para evitar hydration mismatch.
- **Hero slideshow admin** (`/portal/hero`): 6 macro-famílias de marketing configuráveis (YouTube ou upload R2), copy bilíngue PT/EN, CTAs, janela de loop opcional, auto-advance opcional, agendamento, reorder. `HeroSlider` com auto-advance + crossfade + pause-on-hover. `/catalogo` virou download direto (lê `getCatalogPdfUrl()` com fallback DB → env → constante).
- **Mautic → RD Station**: 11 arquivos removidos, stub `RdStationTracking` off-by-default. CSP limpa do domínio Mautic; mantém `youtube-nocookie.com` (slides YouTube continuam possíveis).
- **LGPD stub**: `ConsentBanner` off-by-default via `NEXT_PUBLIC_CONSENT_ENABLED`; usa `useSyncExternalStore` (sem hydration mismatch, sem setState em effect). Body do dicionário fica em branco até jurídico preencher.
- **Hardening de segurança**: `proxy.ts` agora match exato de `/api` por segmento (era substring — qualquer `/portal/api-docs` futuro nasceria público). `rate-limit.ts` com `productionSafe` para fail-closed em rotas de auth.
- **`site_settings`**: tabela genérica chave-valor para configs 1-por-site (hoje: `catalog.pdf-url`). Edits via admin sem deploy.

## 🔐 Riscos de Segurança
- (Médio/LGPD, 2026-11-11) O Pixel da Meta carrega sem gate de consentimento. O banner do RD Cookie Control só controla os scripts
  do RD. Decisão de consentimento pendente com a ROCO e o jurídico.
- (Baixo, 2026-11-11) `META_CAPI_ACCESS_TOKEN` é segredo de runtime. Não entra em log nem em resposta. Revisão do `security` ainda não feita.
- (Baixo/LGPD, 2026-10-15) O link `wa.me` do lead leva nome, CNPJ, telefone e e-mail na query string. Fica no histórico do
  navegador do próprio visitante. Não há consentimento específico para esse envio além do checkbox do formulário.
- (Baixo/informativo, spec 003) Nome e descrição de produto vindos do ERP chegam ao MCP e ao `llms.txt` como texto não
  confiável. Risco de instrução injetada num agente só com dado de operador. As ferramentas não escrevem nada.
- (Baixo, spec 003) `llms-full.txt` sem paginação (~800 linhas hoje); cresce com o catálogo.
- (Baixo, spec 003) `/mcp` é fail-open sem Redis (leitura pública) e ainda fora da regra de rate limiting da Cloudflare.
- (Informativo, spec 003) MCP e WebMCP expõem só dado publicado (`published && active`); nenhum e-mail, telefone, lead,
  representante ou usuário. CNPJ não é publicado até a ROCO confirmar (D2).
- **Camada de segurança (2026-10-12) — itens ABERTOS**:
  - (Médio, operacional) **Turnstile desligado por omissão de env**: sem `TURNSTILE_SECRET_KEY` em produção, a verificação é
    pulada; formulários e login seguem sem captcha, além do aviso no log (uma vez por processo). O `/api/health` autenticado
    mostra `turnstile: { secret, siteKey }` (só booleanos): conferir os dois `true` no smoke de cada deploy.
  - (Médio, operacional) **Rota pública nova fora da regra da Cloudflare**: o plano Free tem uma única regra de rate limiting,
    e ela lista seis caminhos (contato, pré-cadastro, login pt/en, callback do login e `/api/account/*`). Uma rota nova de
    formulário fica só com o limite do Redis até entrar na expressão.
  - (Baixo, LGPD) **Turnstile envia sinais do navegador à Cloudflare**: entra na política de privacidade e na decisão de
    consentimento ainda pendente (`ConsentBanner` desligado).
  - (Médio, pendência da ROCO, fora deste projeto) **Subdomínios de `roco.com.br` fora do proxy da Cloudflare**: alguns
    respondem com o certificado padrão do Traefik, inválido. O HSTS com `includeSubDomains; preload` do site impede o
    "prosseguir assim mesmo" nesses endereços. Os hosts ficam fora do repositório (é público). Ação: pôr no proxy da
    Cloudflare ou desligar o que não é usado.
  - (Informativo) **Limite por IP só vale atrás da Cloudflare**: `viaCloudflare: false` com IP interno, num ambiente atrás da
    Cloudflare, significa que o IP de origem foi trocado entre a borda e o app; todos os visitantes dividiriam o mesmo limite.
    Conferir após cada deploy.
- **Revisão do fluxo de contas (2026-09-30) — itens ABERTOS** (os corrigidos estão no decisionLog):
  - (B2, aceito) `POST /api/representatives/register` responde `email_exists`/`cnpj_exists`: enumera
    cadastros (inclusive e-mails da equipe), mitigado pelos limites. Correção possível: 201 genérico + e-mail ao dono.
  - (B7, infra) **RESOLVIDO NO CÓDIGO em 2026-10-12**: `resolveClientIp` nunca usa o primeiro item do `X-Forwarded-For` e só
    aceita o `cf-connecting-ip` quando o par TCP é borda da Cloudflare. Falta conferir em produção e homologação
    (`client.viaCloudflare` no `/api/health`).
  - (B9) Quem recebe um link de confirmação de cadastro que não fez e clica, confirma a conta com a senha de
    outra pessoa (a página não mostra empresa/CNPJ). O e-mail já diz "se não foi você, ignore"; o dono do
    e-mail retoma a conta por "Esqueci minha senha".
  - (I1) A migration 0014 marcou como confirmadas TODAS as contas antigas, inclusive pré-cadastros antigos
    ainda em análise (o selo "E-mail não confirmado" não aparece para eles).
  - (I3) CSP de `/portal/*` herda `'unsafe-inline'` e os CDNs do RD Station do site; um XSS leria o
    `#token` antes do `replaceState`. Sugestão: CSP própria (nonce) para o portal.
  - (I4) Lista de senhas comuns curta (24); sem checagem contra senhas vazadas (HIBP k-anonymity).
  - (I6/I7) `AUTH_URL` precisa ser https em produção; staging com `NODE_ENV=production` (em
    desenvolvimento o e-mail inteiro, com o link, vai ao log). A tela de sucesso do cadastro diz "enviamos"
    mesmo sem SMTP configurado.
  - (I8) Sem MFA — o e-mail é a raiz de confiança também do admin; "sessões encerradas" leva até 5 min.
  - (I9) Pedidos de reset e reenvio não são auditados (só `account_tokens.created_at/requested_ip`).
  - (H5) Rastreio de clique do provedor SMTP reescreveria o link com o token: desligar nos transacionais.
- **Rate limiting implementado** (2026-08-10): login 5/5min + 30/5min global, webhook 60/min,
  /api/products 120/min, presigns 30/5min via Redis fixed-window (fail-open sem REDIS_URL com WARN).
  **Nota**: sem Redis em dev, rate limit não funciona (comportamento esperado, recomendação: testar em staging com Redis).
- **Claim GPTW — RESOLVIDO 2026-08-23**: stakeholder forneceu a arte oficial do selo com vigência
  ("Certificada FEV 2026 – FEV 2027, Brasil"). Processada para PNG transparente em
  `public/images/certifications/gptw-certificada-2026-2027.png` (original de referência em
  `docs/selo-gptw-fev2026-fev2027.jpeg`); rodapé exibe o selo oficial + vigência no lugar do
  badge textual. Ao RENOVAR a certificação (fev/2027), substituir o asset e as notas nos
  dicionários (`footer.certifications.items[0]`) — selo vencido volta a ser risco CDC.
- ~~**`getClientIp` confia em `X-Forwarded-For` sem validar topologia de proxy**~~ (2026-08-11) **RESOLVIDO NO CÓDIGO em
  2026-10-12** (`resolveClientIp`: a confiança passa pela borda da Cloudflare; ver techContext › Dados & Segurança). Falta
  conferir em produção.
- **`proxy.ts` usa `pathname.includes("/api")` não segmento exato** (2026-08-11): substring não seguro.
  Não explorável hoje (nenhuma rota interna contém "api" no path), item de hardening futuro.
- **LGPD Portal**: CNPJ/telefone/documentos de representantes (dados pessoais). Minimização ok,
  mas política retenção não definida. Audit log implementado.
- **Tracking Mautic sem consentimento**: `mtc.js` grava `mtc_id`/`mtc_sid`/`mautic_device_id`,
  identifica visitante, **sem banner opt-in**. Flag permite desligar; decisão pendente com jurídico.
- **CORS Mautic**: allowlist tem só `https://roco.com.br`; visitantes via `www` caem em pixel
  sem amarrar ao contato — corrigir CORS ou canonicalizar host.
- **Cópias em `public/vendor/`**: reextrair APENAS de servidor Mautic limpo (pós-ClickFix).
  Reinspecionar + SHA-256 em `public/vendor/README.md`. Devolver `mautic.roco.com.br` ao `script-src` reabriria vetor.
- **JWT + Drizzle**: validação staleness por callback a cada 5min; user.active booleano; desativação
  derruba sessão em ≤5min (ok). RBAC checado em tRPC procedures + Server Actions.
- **sx (Emotion) em Server Components**: não pode usar funções (revalidação em runtime); usar
  `rgba(var(--mui-palette-primary-mainChannel) / 0.16)` em vez disso.
- **Condição de corrida (TOCTOU) em `unassignUserRole`** (2026-08-24, Médio/backlog): leitura da contagem
  de admins ativos e o `DELETE` não estão na mesma transação/lock — duas remoções concorrentes de `admin`
  poderiam, em teoria, zerar os admins ativos mesmo com guarda `wouldRemoveLastAdmin`. Exige ator já
  privilegiado (`roles:manage`) e timing preciso. **Hardening futuro**: envolver em `db.transaction` com
  `SELECT ... FOR UPDATE`.
- **`roles:manage` é admin-equivalente** (2026-08-24, Médio/backlog): ator com só `roles:manage` pode
  criar perfil customizado, marcar TODAS permissões do catálogo nele e se auto-atribuir — obtendo poder
  operacional equivalente a admin sem tocar role `admin` (único caminho bloqueado por `canGrantRole`).
  Não é promessa quebrada do decisionLog, mas limite real do modelo de confiança. **Mitigação**: tratar
  `roles:manage` como nível "admin-equivalente"; hardening futuro: impedir concessão de permissão que
  o ator não possui.
- **Bucket R2 compartilhado com acesso público (r2.dev)** (2026-08-24, Alto/backlog): "privado" para
  materiais/documentos de representante é CONVENÇÃO DA APLICAÇÃO (nunca gerar URL pública), não controle
  de armazenamento — bucket inteiro tem acesso público desde 2026-08-23 para hero/produtos. Pré-existente
  (onboarding docs desde 2026-08-09), visível agora com conteúdo sensível novo (materiais comerciais)
  acessível a mais público (representantes vs admin). **Decisão pendente stakeholder**: bucket separado
  sem acesso público para conteúdo privado, antes de produção.
- ~~**Honeypot é única defesa anti-bot em `/api/contact`**~~ **RESOLVIDO 2026-10-12**: Turnstile (ver "Camada de
  segurança"). O honeypot segue como primeira barreira, antes do desafio.
- **`REDIS_URL` virou requisito duro de PRODUÇÃO para captar lead** (2026-08-25, Alto/operacional): os dois
  limites de `/api/contact` são `productionSafe: true` (fail-closed) e a rota é o único caminho de captura
  de `/contato` E `/catalogo`. Sem Redis a rota responde 503 e NENHUM lead entra (o PDF do catálogo continua
  acessível pelo link do painel de erro). A documentação antiga que dizia "sem REDIS_URL o rate limit
  desliga (fail-open)" NÃO vale mais para esta rota — vale só para as que continuam fail-open.
- **Guard de `/portal`/`/admin` dependeu só do `requireAuth()` das páginas até 2026-08-25** (histórico): o
  middleware nunca executou porque `proxy.ts` estava na raiz e o Next o procura no nível de `app/`
  (`src/app` aqui). Corrigido movendo para `src/proxy.ts`. Nenhuma exposição conhecida — as páginas do
  portal já validavam a sessão por conta própria —, mas a camada de defesa anunciada no systemPatterns
  estava ausente. Ao mexer nesse arquivo, conferir: `curl -I http://host/contato` tem que dar 307, não 404.
- **Cookie `roco_utm`** (2026-08-25, Baixo/LGPD): primeira parte, `httpOnly`, `SameSite=Lax`, 30 dias, sem
  dado pessoal (só o rótulo de campanha que o anunciante pôs na URL). Entra na mesma decisão de
  consentimento já pendente do `ConsentBanner`.
- **Sem política de retenção para `contact_submissions`** (2026-08-24, Médio/backlog): tabela contém `ip_address`/
  `userAgent` (dados pessoais). Minimização presente (gravaremos só para logs/auditoria), mas retenção indefinida
  é débito LGPD. Recomendação: definir prazo (ex.: 1 ano) e job de limpeza automática.
- ~~**`/api/contact` e `/api/representatives/register` sem `productionSafe: true` em paralelo**~~ **RESOLVIDO 2026-09-30** (5ª rodada: o register também passou a `productionSafe: true`, e o login também) (2026-08-24, Médio/backlog):
  `/api/contact` implementou com `productionSafe: true` (fail-closed), mas `/api/representatives/register` ainda
  tem `productionSafe: false` (fail-open). Recomendação: fast-follow para passar a flag também em register (foi
  mencionado como débito em 2026-08-23, ficou pendente).
- **`POST /api/contact` sem teto de tamanho de corpo** (2026-08-30, Médio/backlog): rota não aplica `checkContentLength`
  ou `readBodyTextWithLimit` de `src/server/lib/request-size.ts` (usados no webhook do ERP desde 2026-08-25).
  Pré-existente desde 2026-08-24 (endpoint de `/contato`), mas agora mais relevante com carrinho de até 20 itens
  (payload estruturalmente maior). Recomendação: aplicar o mesmo padrão de teto de 10 MB + leitura limitada.
- **Itens duplicados no carrinho não são mesclados no servidor** (2026-08-30, Baixo/qualidade): payload com dois
  objetos `{slug: "X", quantity: 2}` gera DUAS linhas em `contact_submission_items` em vez de somar. Não é risco
  de segurança (dados de negócio, não acesso), registrado como débito de qualidade. Mitigação client-side: `cart-store`
  já deduplica e soma antes de enviar.
- **Origem `"carrinho"` pode vazar para outros `subject`** (2026-08-30, Baixo/informativo): `LEAD_ORIGINS` foi expandido
  com `"carrinho"` (lista fechada), mas rota só força hardcode quando `subject === "cart"` — os outros 4 assuntos
  poderiam receber `?origem=carrinho` via URL. Não é brecha de segurança (origin/UTM são self-reported, não
  confiáveis por desenho), registrado por completude de documentação.
- **Presign sem assinatura de tipo/tamanho nos fluxos antigos** (2026-09-30, Médio/backlog): hero, produtos, materiais e representantes usam presign 2-step do R2 mas NÃO assinam `content-type` e `content-length` no PUT (só a home nova assina; foi redescoberto na revisão de segurança do spec 001). Risco: cliente pode mandar tipo/tamanho incorretos. Recomendação: replicar o padrão de `homeContent.presignImage` (tipo/tamanho ASSINADOS) para os outros fluxos e testar contra o R2 real.
- **`siteSettings.set` sem validação no servidor** (2026-09-30, Médio/backlog): o router aceita qualquer string ≤ 2000 em `social.links`, `contact.email` e `catalog.pdf-url`; só o formulário do portal valida. Exige admin (`users:manage`). Sem compensação: o `mailto:` do rodapé usa o e-mail cru e o getter do PDF devolve o valor salvo se `R2_PUBLIC_URL` faltar. Recomendação: validar no router.
- **CTA da fachada apontando para seção oculta** (2026-09-30, Baixo/UX — RESOLVIDO): o site esconde o botão (`targetsHiddenSection`) e o editor avisa o operador.
- **Hero: `youtubeId`, `r2Key` e `r2PosterKey` livres** (2026-09-30, Médio/backlog, pré-existente): create/update aceitam qualquer chave, e o delete do slide chama `deleteObject(slide.r2Key)` — um perfil com `hero_slides:update` pode apontar a chave para QUALQUER objeto do bucket (foto de produto, imagem da home) e ela é apagada quando alguém excluir o slide; `youtubeId` sem validação de formato. Recomendação: validar o prefixo `hero/` e o formato do ID.
- **`isSafeHref` aceita qualquer http(s) externo** (2026-09-30, Baixo/backlog): links editáveis podem apontar para qualquer URL externa. Recomendação: considerar allowlist de hosts conhecidos (parceiros, catálogo externo) se o stakeholder pedir.
- **`images.remotePatterns` com `pathname: "/**"` no R2** (2026-09-30, Médio/backlog): o `next.config.ts` libera qualquer arquivo do R2 via `next/image`. Recomendação: restringir a `/products/**`, `/site/home/**`, `/hero/**` para reduzir superfície (apenas caminhos mapeados).
- **Tracking RD Station em produção** (2026-09-30, informativo): ligado por padrão no build de produção; o consentimento vem do RD Cookie Control do próprio loader (o `ConsentBanner` do projeto segue desligado desde 2026-08-30). Builds locais agora passam `false`.
- **Débito técnico: `products.update` grava TODOS os campos no audit** (2026-09-30, Baixo): `changedFields` no `audit_logs` contém o payload inteiro (via `updateSchema`), não apenas os campos que mudaram. Recomendação: filtrar para `diff(antes, depois)` se um dia precisar de auditoria granular.
- **`representative` concedido no 1º login Google, antes da aprovação** (2026-09-30, **Alto, latente — bloqueia ligar o Google SSO**): `EXTERNAL_DEFAULT_ROLE = "representative"` em `src/core/auth/index.ts` (`events.createUser`) dá a role a QUALQUER conta Google no primeiro acesso, e `representatives.review` com `rejected` não a remove. Com ela vêm `products:read`, `materials:read` e, desde esta rodada, `product_images:download` — ou seja, baixar todos os originais sem aprovação. O pré-cadastro pelo site NÃO tem o problema (a role só entra na aprovação). Dormente enquanto `AUTH_GOOGLE_ID/SECRET` estiverem vazios. Correção antes de ligar o SSO: perfil de onboarding sem permissões até a aprovação (role `representative` só na aprovação) e reprovação removendo a role; como defesa extra, rotas de download exigindo cadastro `approved` para quem não é equipe interna.
- **`show_on_site = false` não é sigilo** (2026-09-30, Médio/informativo): a flag só filtra o que o SITE lista. O bucket é público: a URL de toda imagem (inclusive "só no portal") sai em `products.byId` para qualquer `products:read`, e uma imagem publicada e depois ocultada continua acessível pela URL (e no cache do otimizador). Se um dia "só no portal" precisar ser confidencial, os objetos ocultos têm de ir para bucket/prefixo privado — mesmo item do bucket R2 separado.
- **Representante baixa imagens de produtos NÃO publicados** (2026-09-30, decisão de produto pendente): o ZIP e o download avulso cobrem produtos ativos, publicados ou não — coerente com a listagem do portal, onde o representante já vê os despublicados. Se não for a intenção, filtrar `published = true` para quem não é equipe interna.
- **Download avulso de imagem sem audit e sem rate limit** (2026-09-30, Baixo): só o ZIP é auditado e limitado. Os bytes vêm direto do R2 (bucket público), então o custo de raspar pelo avulso é baixo; registrar se o time quiser rastreio por arquivo.
- **Rate limit do ZIP é fail-open** (2026-09-30, Baixo, decisão consciente): sem Redis, o teto de 20 ZIPs/10 min por usuário não vale — mas o teto de ZIPs SIMULTÂNEOS (2 por usuário, 5 por processo) vive em memória e continua protegendo o processo; fechar a rota sem Redis tiraria o download de todos.
- **GET do ZIP com efeito colateral** (2026-09-30, Baixo): gasta cota do rate limit e grava audit; uma navegação cross-site (link clicado em outro site, cookie `SameSite=Lax`) pode queimar a cota de 20/10 min da vítima. Mitigação possível: recusar `Sec-Fetch-Site: cross-site`.
- **Cliente S3 sem timeout de requisição** (2026-09-30, Baixo/pré-existente): o SDK usa `requestTimeout = 0`; um GET travado no R2 prende um socket. No ZIP, o limite de 2 min sem progresso encerra o download e devolve a vaga, mas o socket do GET travado só volta quando o R2 desistir. Vale para todo uso do R2 (upload, HEAD, exclusão).
- **`product_images(product_id)` sem índice** (2026-09-30, Baixo/operacional): irrelevante com ~620 linhas; criar se o acervo crescer muito.

## 📊 Métricas de Qualidade
- **Testes**: Vitest 4, 2067 testes em 92 arquivos em 2026-10-13 (spec 003: +183 testes e +8 arquivos sobre 1884/84 de 2026-10-12); 1884 em 84 em 2026-10-12 (camada de segurança: +123 testes e +7 arquivos; antes 1761 em
  77); 1744 em 75 na 5ª rodada (100% cobertura lógica pura); scripts test/test:watch/test:coverage.
  (+84 testes em 2026-09-30, 5ª rodada — 12 arquivos novos: `password-policy`, `account-tokens`, `app-url`, `smtp-config`, `account-emails`, `google`, `mailer`, `trpc-errors`, `pending-access`, `pending-access-render`, `territory`, `territory-picker-render`; casos novos em `representative-register`, `permissions` e `portal-chrome-render`.)
  (+50 testes em 2026-09-30, 4ª rodada — 7 arquivos novos: `pagination` 7, `product-images` 8, `zip-entry-names` 17, `file-size` 3, `product-images-zip` 7, `pull-stream` 5, `download-slots` 4.)
  (+39 testes em 2026-09-30, 3ª rodada: `listing-filters` 30 (novo), `site-settings-form` +8, `sql-like-match` +1.)
  (+473 testes em 2026-09-30 — spec 001 e revisão: lógica pura — safe-href, sql-like, paginação, memória da listagem, home-content, orçamento, embalagens, materiais, content-disposition, formulários do portal — e render SSR das telas do portal.)
  (+122 testes 2026-08-30 carrinho: `cart-store` 28, `product-card` 18, `cart-page` 44, `contact-submit`/cart-cases 32.)
  (+42 testes 2026-08-30 chrome de navegação: `locale-path`, `phone`, casos novos de `nav` e `resolveDestination`/`#ligamas`.)
  (+90 testes 2026-08-11 produtos explorer/detail; +6 testes 2026-08-12 `interpolate`;
  +6 testes 2026-08-23 `resolveCategoryCardHref`; +137 testes 2026-08-24 roles-guards + upload-limits;
  +139 testes 2026-08-24 contato: contact-submit + rd-station + contact-email;
  +224 testes 2026-08-25 rastreio de origem: lead-origin, catalog-form, site/nav, rd-station,
  contact-email, contact-submit; +87 testes 2026-08-25 capacidade: request-size, timing-safe,
  workers-enabled, event-loop-metrics/summarizeHistogram, pg-error).
- **Build**: verde. **Lint**: 0 erros (6 warnings pré-existentes em `src/server/trpc/routers/site-settings.ts`).
- **Segurança**: npm audit --omit=dev = 0 vulns (após Next 16.3.8 + source-map-js 1.2.2 em 2026-10-12; antes, Next 16.3.7 + sharp 0.35.5); revisão 2026-09-30 aplicada
  (nenhum crítico novo; 1 alto pré-existente corrigido; 3 médios — 2 corrigidos no diff, 1 mitigado).
- **Revisão adversarial multi-agente** (2026-08-12): 13 agentes (4 dimensões: corretude, i18n,
  segurança, regressão + verificação adversarial por achado) sobre o diff da feature WEG.
  8 achados confirmados / 1 refutado; 7 corrigidos no mesmo dia (resync URL↔estado do explorer
  via history.replaceState + adoção de props, revert de erro com banner, clamp de página no
  server, escape/teto/no-cache da busca livre, busca inclui nameEn, alt localizado altPt/altEn,
  copy do HomeAbout → dicionários). 1 movido para backlog (endurecer register). Regressão: zero.
- **Revisão adversarial multi-agente** (2026-08-23): 11 agentes (3 dimensões: corretude, i18n/a11y,
  design/segurança + verificação adversarial por achado) sobre o diff da vitrine PSD + selo GPTW.
  4 confirmados / 3 refutados; 4 corrigidos na hora (guard de URIError no resolveCategoryCardHref,
  scrim WCAG atrás do rótulo dos cards — contraste ~1:1 medido em 2 das 6 artes, alt decorativo ""
  nos cards — nome acessível do link ficava verboso, EN "Connections"→"Fittings" + description).
  Verificadores mediram contraste por pixel nas artes reais e reproduziram o URIError via tsx.
- **Revisão adversarial multi-agente** (2026-08-25): sobre o diff do rastreio de origem do lead.
  4 achados confirmados / 2 refutados (fail-closed sem Redis "novo neste diff" — o `productionSafe`
  vinha de 53dd8ea e o PDF segue servido de `public/`; painel de sucesso sem gestão de foco — padrão
  byte-idêntico ao `register-form.tsx` pré-existente, e a copy já instrui a usar o botão). Os 4
  confirmados corrigidos no mesmo dia + 1 achado EXTRA vindo da verificação de fumaça, mais grave que
  todos: o middleware nunca havia rodado (`proxy.ts` na raiz). Verificação feita contra servidor real
  (curl + Postgres + Redis), não por leitura: flood de 41 requisições, queda e volta do Redis,
  propagação de UTM entre páginas e isolamento entre visitantes.
- **Revisão de segurança** (2026-08-24): feature RBAC + materiais dinâmicos auditada internamente.
  2 achados ALTOS confirmados + corrigidos (gate `materials.list`, r2Key omitido do JSON).
  3 riscos Médio/backlog identificados (TOCTOU `unassignUserRole`, admin-equivalência de `roles:manage`,
  bucket R2 compartilhado com acesso público) — não bloqueantes, registrados em Riscos e Backlog.
- **i18n**: portal namespace (~156+24 chaves materiais) + home (~50 chaves) + footer (~20 chaves) —
  árvores pt/en idênticas. Dicionário estruturado por módulo (landing → home, representantes como
  namespace raiz). 408 chaves portal.* verificadas programaticamente (2026-08-24).
