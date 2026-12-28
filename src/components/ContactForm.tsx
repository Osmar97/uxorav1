import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { paths } from "@/content/paths";
import { contact, preview } from "@/content/site";
import type { Lang, Texts } from "@/content/texts";
import { cn } from "@/lib/utils";

const field = "mt-1.5 block w-full rounded-control border-[1.5px] border-soft bg-white px-4 py-3 text-[17px] leading-normal aria-[invalid=true]:border-ink aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_theme(colors.ink.DEFAULT)]";

function Field({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="font-semibold">
        {label}
      </label>
      {children}
      <p id={`${name}-error`} className="mt-1.5 flex gap-2 text-small font-semibold" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-px size-5 shrink-0 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round">
          <path d="M12 3C6 3.2 3 7 3 12s3.5 9 9 9 9-4 9-9-3.5-9.2-9-9M12 7.5v5.5M12 16.6v.1" />
        </svg>
        <span />
      </p>
    </div>
  );
}

/** Checked and sent by src/contact.ts. Without JavaScript it is hidden, and the direct contacts remain. */
export function ContactForm({ t, lang }: { t: Texts["contact"]; lang: Lang }) {
  return (
    <div className="contact-form rounded-panel bg-paper p-[clamp(20px,2.6vw,36px)]">
      <form
        noValidate
        data-lang={lang}
        data-name-error={t.nameError}
        data-email-error={t.emailError}
        data-phone-error={t.phoneError}
        data-sending={t.sending}
        className="flex flex-col gap-5"
      >
        <Field name="name" label={t.name}>
          <input id="name" name="name" autoComplete="name" required maxLength={100} aria-describedby="name-error" className={field} />
        </Field>
        <Field name="email" label={t.email}>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} aria-describedby="email-error" className={field} />
        </Field>
        <Field name="phone" label={t.phone}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} aria-describedby="phone-error" className={field} />
        </Field>
        <fieldset>
          <legend className="font-semibold">{t.need}</legend>
          <div className="mt-1.5 grid gap-x-5 sm:grid-cols-2">
            {t.needs.map((need) => (
              <label key={need} className="flex min-h-11 items-center gap-3">
                <input type="radio" name="need" value={need} className="size-5 shrink-0 accent-ink" />
                {need}
              </label>
            ))}
          </div>
        </fieldset>
        <Field name="message" label={t.message}>
          <textarea id="message" name="message" rows={3} maxLength={1900} className={cn(field, "resize-y")} />
        </Field>
        {/* People don't see this field. Programs that fill in everything give themselves away. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <button type="submit" className={cn(buttonVariants(), "w-full")}>
          {t.button}
        </button>
        <div role="alert" className="empty:hidden">
          <p className="form-failed font-semibold" hidden>
            {t.failed}{" "}
            <a href={contact.whatsapp[lang]} rel="noopener" className="inline-block py-2">
              {t.whatsapp}
            </a>
          </p>
        </div>
        <p className="text-small text-soft">
          {t.privacy} <a href={paths.privacy[lang]}>{t.privacyLink}</a>
        </p>
      </form>
      <div className="form-sent outline-offset-[12px]" role="status" tabIndex={-1} hidden>
        <p className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em]">{t.sentTitle}</p>
        <p className="mt-3 text-lead">{t.sentText}</p>
        <p className="sent-to mt-1 text-lead font-bold [overflow-wrap:anywhere]" />
        <p className="mt-3">{t.sentNext}</p>
        {preview && (
          <p className="mt-5 text-small text-soft" lang="pt-PT">
            Pré-visualização: este pedido não foi enviado nem guardado.
          </p>
        )}
      </div>
    </div>
  );
}
