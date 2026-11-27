"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { siteLinks } from "@/core/config/site";
import { cn } from "@/core/lib/utils";
import { formatCNPJ, isValidCNPJ } from "@/shared/components/contact-form/cnpj";
import { TurnstileField } from "@/shared/components/turnstile/turnstile-field";
import { useTurnstile } from "@/shared/components/turnstile/use-turnstile";
import {
  buildLeadWhatsappUrl,
  openLeadWhatsapp,
  type LeadWhatsappDictionary,
} from "@/shared/lib/lead-whatsapp";
import { isPlausiblePhoneBR, looksLikeGibberishName } from "@/shared/lib/lead-quality";
import { formatPhoneBR, isValidPhoneBR } from "@/shared/lib/phone";
import {
  CAPTCHA_ERROR,
  CAPTCHA_UNAVAILABLE_ERROR,
  contactTurnstileAction,
  TURNSTILE_TOKEN_FIELD,
} from "@/shared/lib/turnstile";
import { contactSchema, SELECTABLE_CONTACT_SUBJECTS } from "@/server/lib/contact-submit";
import type { ContactDictionary } from "@/modules/contact/lib/types";
import type { LeadOrigin } from "@/shared/lib/lead-origin";
import { META_WHATSAPP_EVENT, readLeadEventId, trackMeta, trackMetaLead } from "@/shared/lib/meta-pixel";
import type { Locale } from "@/i18n/config";

/**
 * O PRÓPRIO campo do schema do servidor, não um regex paralelo: um espelho
 * aproximado aceitava endereços que o zod reprova (`joao@empresa.c`), e o
 * visitante recebia 400 traduzido como "tente novamente em instantes".
 */
const emailField = contactSchema.shape.email;

/** Só os assuntos escolhíveis no dropdown — `catalog` é do form do catálogo. */
type ContactSubject = (typeof SELECTABLE_CONTACT_SUBJECTS)[number];

/** Campanha externa lida da URL pelo Server Component (`utm_*`). */
export type ContactUtm = { source?: string; medium?: string; campaign?: string };

type TextFieldName = "name" | "email" | "phone" | "companyName" | "cnpj" | "message";
type FieldName = TextFieldName | "subject";

type FormState = Record<TextFieldName, string> & { subject: ContactSubject };
type FormErrors = Partial<Record<FieldName, string>> & { consent?: string };

export type ContactProductContext = { slug: string; name: string; sku: string };

type ContactFormProps = {
  content: ContactDictionary;
  locale: Locale;
  /** Produto de origem, quando a pessoa chega pelo "Solicitar orçamento" de
   *  um produto (`?produto=slug`) — resolvido pelo Server Component
   *  (nome/SKU reais, nunca aceito cru do cliente). */
  productContext?: ContactProductContext | null;
  /** Assunto pré-selecionado (`?assunto=` resolvido pelo Server Component). */
  defaultSubject?: ContactSubject;
  /** Seção do site que originou o clique (`?origem=`), já validada contra a
   *  lista fechada pelo Server Component. */
  origin?: LeadOrigin;
  /** Campanha externa (`?utm_*=`), já sanitizada pelo Server Component. */
  utm?: ContactUtm;
  /** Textos da mensagem de WhatsApp aberta depois do envio (`leadWhatsapp`). */
  whatsappContent: LeadWhatsappDictionary;
};

function emptyForm(defaultSubject: ContactSubject): FormState {
  return {
    name: "",
    email: "",
    phone: "",
    companyName: "",
    cnpj: "",
    subject: defaultSubject,
    message: "",
  };
}

/**
 * Formulário de contato público (`/{locale}/contato`) — destino do clique
 * de maior intenção comercial do site ("Solicite um orçamento" no detalhe
 * do produto, e dos itens de nav "Contato"/"Ligamos pra você"). Mesmo
 * padrão do pré-cadastro de representantes (`register-form.tsx`): honeypot
 * invisível, validação client-side que espelha o schema do servidor
 * (`contactSchema` em `@/server/lib/contact-submit`), bloqueio de submit
 * inválido antes de qualquer fetch.
 *
 * Diferenças daquele form: o assunto
 * é um select com as 3 opções fixas do servidor
 * (`SELECTABLE_CONTACT_SUBJECTS`, mesma fonte usada pela validação — nunca
 * duplicado à mão; `catalog` fica de fora porque quem o define é o
 * formulário do catálogo, não o visitante); e o produto de
 * origem aparece como um chip somente-leitura acima do assunto, nunca um
 * campo editável (o nome/SKU exibidos vieram do servidor, resolvidos pelo
 * slug — o cliente não pode inventar um nome de produto).
 */
export function ContactForm({
  content,
  locale,
  productContext,
  defaultSubject,
  origin,
  utm,
  whatsappContent,
}: ContactFormProps) {
  const [form, setForm] = useState<FormState>(() => emptyForm(defaultSubject ?? "general"));
  const [errors, setErrors] = useState<FormErrors>({});
  const [consent, setConsent] = useState(false);
  const [context, setContext] = useState<ContactProductContext | null>(productContext ?? null);
  const [phase, setPhase] = useState<"idle" | "sending" | "success">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [whatsappHref, setWhatsappHref] = useState<string | null>(null);
  // Verificação anti-robô: o token vai no corpo e é de uso único.
  const turnstile = useTurnstile();

  const subjectLabels: Record<ContactSubject, string> = {
    call_back: content.form.subject.options.callBack,
    quote: content.form.subject.options.quote,
    general: content.form.subject.options.general,
  };

  function setField(name: TextFieldName) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let value = event.target.value;
      if (name === "cnpj") value = formatCNPJ(value);
      if (name === "phone") value = formatPhoneBR(value);
      setForm((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
      setServerError(null);
    };
  }

  function handleSubjectChange(event: ChangeEvent<HTMLSelectElement>) {
    setForm((current) => ({ ...current, subject: event.target.value as ContactSubject }));
    setServerError(null);
  }

  function handleConsentChange(event: ChangeEvent<HTMLInputElement>) {
    setConsent(event.target.checked);
    setErrors((current) => ({ ...current, consent: undefined }));
  }

  /**
   * Traduz o array `fields` de um 400 em erros POR CAMPO. Sem isto o `fields`
   * era descartado e qualquer reprovação do servidor virava "tente novamente
   * em instantes" — mensagem de falha transitória, sem marcar campo nenhum,
   * para um erro permanente que só o visitante podia corrigir.
   *
   * `name`/`companyName`/`message` caem numa mensagem de formato (`invalid`),
   * não em "campo obrigatório": quando o servidor os reprova, é por caractere
   * de controle ou tamanho, nunca por ausência.
   */
  function serverFieldErrors(fields: unknown): FormErrors {
    if (!Array.isArray(fields)) return {};
    const v = content.validation;
    const map: Record<string, [keyof FormErrors, string]> = {
      name: ["name", v.invalid],
      email: ["email", v.invalidEmail],
      phone: ["phone", v.invalidPhone],
      companyName: ["companyName", v.invalid],
      cnpj: ["cnpj", v.invalidCnpj],
      message: ["message", v.invalid],
      subject: ["subject", v.invalid],
      consent: ["consent", v.consentRequired],
    };

    const found: FormErrors = {};
    for (const raw of fields) {
      if (typeof raw !== "string") continue;
      const mapped = map[raw];
      if (mapped) found[mapped[0]] = mapped[1];
    }
    return found;
  }

  function validate(): FormErrors {
    const found: FormErrors = {};
    const v = content.validation;

    if (!form.name.trim()) found.name = v.required;
    else if (looksLikeGibberishName(form.name)) found.name = v.invalid;
    if (!form.email.trim()) found.email = v.required;
    else if (!emailField.safeParse(form.email.trim()).success) found.email = v.invalidEmail;
    if (!form.phone.trim()) found.phone = v.required;
    else if (!isValidPhoneBR(form.phone) || !isPlausiblePhoneBR(form.phone)) found.phone = v.invalidPhone;
    if (!form.cnpj.trim()) found.cnpj = v.required;
    else if (!isValidCNPJ(form.cnpj)) found.cnpj = v.invalidCnpj;
    if (!consent) found.consent = v.consentRequired;

    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (turnstile.pending) return;

    setPhase("sending");
    setServerError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone,
          companyName: form.companyName.trim() || undefined,
          cnpj: form.cnpj.trim(),
          subject: form.subject,
          message: form.message.trim() || undefined,
          ...(context ? { productSlug: context.slug } : {}),
          // Rastreio de aquisição: origem (seção do site) + campanha (UTM).
          // O servidor revalida os dois — aqui é só transporte.
          ...(origin ? { origin } : {}),
          ...(utm?.source ? { utmSource: utm.source } : {}),
          ...(utm?.medium ? { utmMedium: utm.medium } : {}),
          ...(utm?.campaign ? { utmCampaign: utm.campaign } : {}),
          locale,
          consent: true,
          website: honeypot,
          ...(turnstile.token ? { [TURNSTILE_TOKEN_FIELD]: turnstile.token } : {}),
        }),
      });

      if (response.ok) {
        trackMetaLead(form.subject, await readLeadEventId(response), context ? { content_ids: [context.sku], content_type: "product" } : undefined);
        // Depois do lead gravado, a pessoa segue para o WhatsApp com os dados
        // que acabou de preencher.
        const href = buildLeadWhatsappUrl(
          siteLinks.whatsapp,
          {
            subject: form.subject,
            name: form.name,
            companyName: form.companyName,
            cnpj: form.cnpj,
            phone: form.phone,
            email: form.email,
            product: context ? `${context.name} (SKU ${context.sku})` : undefined,
            message: form.message,
          },
          whatsappContent
        );
        setWhatsappHref(href);
        setPhase("success");
        openLeadWhatsapp(href);
        return;
      }

      const body = (await response.json().catch(() => null)) as
        | { error?: string; fields?: unknown }
        | null;

      if (body?.error === "validation") {
        const flagged = serverFieldErrors(body.fields);
        setErrors(flagged);
        // Banner só quando o servidor reprovou algo que este formulário nem
        // renderiza — senão a pessoa ficaria sem nenhuma pista.
        setServerError(
          Object.keys(flagged).length > 0 ? null : content.errors.validation
        );
        setPhase("idle");
        return;
      }

      const messages: Record<string, string> = {
        rate_limited: content.errors.rateLimited,
        // 503 do rate limiter fail-closed (Redis fora) — não é repetição da
        // pessoa; dizer que foi manda o suporte investigar a coisa errada.
        unavailable: content.errors.unavailable,
        [CAPTCHA_ERROR]: content.errors.captcha,
        [CAPTCHA_UNAVAILABLE_ERROR]: content.errors.captchaUnavailable,
      };
      setServerError(messages[body?.error ?? ""] ?? content.errors.generic);
      setPhase("idle");
    } catch {
      setServerError(content.errors.generic);
      setPhase("idle");
    } finally {
      // O token foi gasto nesta tentativa (deu certo ou não): pede outro.
      turnstile.reset();
    }
  }

  if (phase === "success") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-neon-cyan/40 bg-neon-cyan/10 p-6 text-center sm:p-8"
      >
        <CheckCircle2 className="mx-auto mb-3 size-10 text-neon-cyan-bright" aria-hidden />
        <h2 className="font-display text-h2 text-white">{content.success.title}</h2>
        <p className="mt-2 text-meta text-white/80">{content.success.message}</p>
        {whatsappHref ? (
          <>
            <p className="mt-4 text-micro text-white/70">{whatsappContent.opened}</p>
            <a
              href={whatsappHref}
              onClick={() => trackMeta(META_WHATSAPP_EVENT, undefined, undefined, true)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon btn-neon--amber mt-3 inline-flex"
            >
              {whatsappContent.button}
            </a>
          </>
        ) : null}
      </div>
    );
  }

  const fieldClass = "block";
  const errorClass = "mt-1 block text-micro text-[#ff9b9b]";

  function fieldProps(name: TextFieldName) {
    return {
      value: form[name],
      onChange: setField(name),
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    };
  }

  function fieldError(name: keyof FormErrors) {
    return errors[name] ? (
      <span id={`${name}-error`} role="alert" className={errorClass}>
        {errors[name]}
      </span>
    ) : null;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="form-neon relative rounded-2xl border border-white/10 bg-[#05070b]/70 p-4 shadow-[0_0_60px_rgba(53,217,255,0.10)] backdrop-blur-md sm:p-6"
    >
      <h2 className="mb-4 text-center font-display text-h2 text-white">{content.form.title}</h2>

      {/* Honeypot anti-bot: fora do fluxo visual e da ordem de tabulação. */}
      <div aria-hidden className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={cn(fieldClass, "sm:col-span-2")}>
          {content.form.name}
          <input type="text" autoComplete="name" required {...fieldProps("name")} />
          {fieldError("name")}
        </label>

        <label className={fieldClass}>
          {content.form.email}
          <input type="email" autoComplete="email" required {...fieldProps("email")} />
          {fieldError("email")}
        </label>

        <label className={fieldClass}>
          {content.form.phone}
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(00) 00000-0000"
            required
            {...fieldProps("phone")}
          />
          {fieldError("phone")}
        </label>

        <label className={fieldClass}>
          {content.form.companyName}
          <input type="text" autoComplete="organization" {...fieldProps("companyName")} />
          {fieldError("companyName")}
        </label>

        <label className={fieldClass}>
          {content.form.cnpj}
          <input
            type="text"
            inputMode="text"
            placeholder="00.000.000/0000-00"
            required
            {...fieldProps("cnpj")}
          />
          {fieldError("cnpj")}
        </label>

        {context ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-neon-cyan/30 bg-neon-cyan/10 px-4 py-3 sm:col-span-2">
            <div className="min-w-0">
              <p className="text-micro font-semibold uppercase tracking-wide text-neon-cyan-bright">
                {content.form.productContext.label}
              </p>
              <p className="truncate text-meta text-white/90">{context.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setContext(null)}
              className="shrink-0 rounded-full border border-white/20 px-3 py-1 text-micro text-white/70 transition hover:border-white/40 hover:text-white"
            >
              {content.form.productContext.clear}
            </button>
          </div>
        ) : null}

        <label className={cn(fieldClass, "sm:col-span-2")}>
          {content.form.subject.label}
          <select value={form.subject} onChange={handleSubjectChange}>
            {SELECTABLE_CONTACT_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subjectLabels[subject]}
              </option>
            ))}
          </select>
          {/* O select só oferece valores válidos, mas se o servidor reprovar
              o assunto a pessoa precisa ver ONDE — senão `serverFieldErrors`
              marcaria um campo mudo e ela ficaria sem pista nenhuma. */}
          {fieldError("subject")}
        </label>

        <label className={cn(fieldClass, "sm:col-span-2")}>
          {content.form.message}
          <textarea rows={4} {...fieldProps("message")} />
          {fieldError("message")}
        </label>
      </div>

      <label className="mt-3 flex items-start gap-2.5 text-micro text-white/70">
        <input
          type="checkbox"
          checked={consent}
          onChange={handleConsentChange}
          required
          className="mt-0.5 size-4 shrink-0 rounded border-white/30 bg-white/5 accent-neon-cyan-bright"
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "consent-error" : undefined}
        />
        <span>{content.form.consent}</span>
      </label>
      {fieldError("consent")}

      <TurnstileField
        turnstile={turnstile}
        action={contactTurnstileAction(form.subject)}
        locale={locale}
        messages={content.errors}
      />

      {serverError ? (
        <p role="alert" className="mt-3 rounded-xl border border-[#ff6b6b]/40 bg-[#ff6b6b]/10 p-3 text-meta text-[#ffc2c2]">
          {serverError}
        </p>
      ) : null}

      <button type="submit" disabled={phase === "sending" || turnstile.pending} className="btn-neon mt-4 w-full">
        {phase === "sending" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {content.form.sending}
          </>
        ) : (
          content.form.submit
        )}
      </button>
    </form>
  );
}
