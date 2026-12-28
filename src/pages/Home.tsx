import { ContactForm } from "@/components/ContactForm";
import { Layout, twoColumns, wrap } from "@/components/Layout";
import { Story } from "@/components/Story";
import { buttonVariants } from "@/components/ui/button";
import { contact, projects, servicePhotos, showForm, team } from "@/content/site";
import { texts, type Lang } from "@/content/texts";
import { cn } from "@/lib/utils";

const section = "py-[clamp(80px,9vw,136px)]";
const lead = "max-w-[30em] text-lead text-soft";

/** A number in a hand-drawn ring. */
const StepNumber = ({ children }: { children: number }) => (
  <span className="step-number" aria-hidden="true">
    <svg viewBox="0 0 60 60">
      <path d="M33 5C14 3 4 16 5 31s14 25 29 23 23-15 21-29S42 5 25 7" />
    </svg>
    {children}
  </span>
);

export function Home({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const { integrations, care } = t.services;
  return (
    <Layout lang={lang} overStory>
      <Story opening={t.opening} example={t.example} />

      <section id="projetos" className={`${section} bg-mist`}>
        <div className={wrap}>
          <h2>{t.work.title}</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-3 sm:gap-x-6 md:mt-14 md:gap-x-8">
            {t.work.items.map((p, i) => (
              <li key={p.title} className="project">
                <img src={projects[i].image} alt="" width={780} height={1120} loading="lazy" className="h-auto w-full rounded-card" />
                <h3 className="mt-5">{p.title}</h3>
                <p className="max-w-[32em] text-soft">{p.text}</p>
                <a href={projects[i].url} rel="noopener" className="mt-2 inline-block py-2.5 font-semibold">
                  {t.work.link}
                  <span className="sr-only">: {p.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="porque" className={`${section} bg-paper`}>
        <div className={wrap}>
          <h2>{t.why.title}</h2>
          <ul className="mt-10 grid gap-x-[72px] md:mt-14 md:grid-cols-2">
            {t.why.items.map((r) => (
              <li key={r.title} className="border-t border-ink pb-10 pt-5 md:pb-14">
                <h3 className="!mb-3 max-w-[14em] !text-[clamp(28px,3vw,42px)] !leading-[1.04]">{r.title}</h3>
                <p className="max-w-[30em] text-lead text-soft">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="servicos" className={`${section} bg-mist`}>
        <div className={wrap}>
          <div className={`${twoColumns} items-end gap-y-6`}>
            <h2>{t.services.title}</h2>
            <p className={lead}>{t.services.text}</p>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-16 md:mt-14 md:grid-cols-3">
            {t.services.items.map((s, i) => (
              <li key={s.title} className="service">
                <div className="reveal">
                  <img src={servicePhotos[i].drawing} alt="" width={760} height={507} loading="lazy" />
                  <img src={servicePhotos[i].src} alt={servicePhotos[i].alt[lang]} width={1024} height={683} loading="lazy" />
                </div>
                <h3 className="mt-5">{s.title}</h3>
                <p className="max-w-[32em]">{s.text}</p>
                <div>
                  <h4>{t.services.when}</h4>
                  <p className="max-w-[32em] text-soft">{s.when}</p>
                </div>
                <details className="more mt-5 max-w-[32em]">
                  <summary>
                    <span>
                      {t.services.list}
                      <span className="sr-only">: {s.title}</span>
                    </span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3c-.6 6 .5 12 0 18M3 12c6 .6 12-.5 18 0" />
                    </svg>
                  </summary>
                  <ul className="pb-1">
                    {s.list.map((item) => (
                      <li key={item} className="border-t border-line py-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                </details>
                {s.note && <p className="mt-4 max-w-[32em] text-small text-soft">{s.note}</p>}
                <a href="#contacto" data-need={i} className="mt-3 inline-block self-start justify-self-start py-2.5 font-semibold md:row-start-7">
                  {s.link}
                </a>
              </li>
            ))}
          </ul>
          <div className={`${twoColumns} mt-16 gap-y-10 border-t border-line pt-10`}>
            <div>
              <h3 className="!text-[21px]">{integrations.title}</h3>
              <p className="max-w-[32em] text-soft">{integrations.text}</p>
              <ul className="mt-3 grid max-w-[36em] gap-x-6 gap-y-1 sm:grid-cols-2">
                {integrations.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-3 max-w-[32em] text-small text-soft">{integrations.note}</p>
            </div>
            <div>
              <h3 className="!text-[21px]">{care.title}</h3>
              <p className="max-w-[32em] text-soft">{care.text}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="setores" className={`${section} bg-paper`}>
        <div className={wrap}>
          <h2 className="max-w-[14em] !text-[clamp(34px,4.2vw,60px)]">{t.who.title}</h2>
          <ul className="mt-8 grid gap-x-[72px] md:mt-12 md:grid-cols-2">
            {t.who.items.map((w) => (
              <li key={w.title} className="grid gap-x-6 border-t border-line py-3.5 sm:grid-cols-[13em_1fr]">
                <h3 className="!mb-0 !text-[17px] !leading-[1.5] !tracking-normal">{w.title}</h3>
                <p className="text-soft">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="como" className={`${section} bg-ink text-white`}>
        <div className={wrap}>
          <h2>{t.how.title}</h2>
          <ol className="steps">
            {t.how.steps.map((s, i) => (
              <li key={s.title}>
                <StepNumber>{i + 1}</StepNumber>
                <div>
                  <h3>{s.title}</h3>
                  <p className="max-w-[26em] text-band">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="sobre" className={`${section} bg-paper`}>
        <div className={`${wrap} ${twoColumns} gap-y-10`}>
          <div>
            <h2>{t.about.title}</h2>
            <p className={`${lead} mt-6`}>{t.about.text}</p>
          </div>
          <ul className="self-end border-b border-line">
            {team.map((p) => (
              <li key={p.name} className="border-t border-line py-5">
                <p className="text-[26px] font-bold leading-tight tracking-[-0.03em]">{p.name}</p>
                <p className="mt-1 text-soft">{t.team[p.role]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="perguntas" className={`${section} bg-mist`}>
        <div className={`${wrap} ${twoColumns} items-start gap-y-8`}>
          <h2 className="max-w-[9em] !text-[clamp(34px,4.2vw,60px)]">{t.faq.title}</h2>
          <div>
            {t.faq.items.map((q) => (
              <details key={q.title} className="more -mt-px">
                <summary>
                  {q.title}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3c-.6 6 .5 12 0 18M3 12c6 .6 12-.5 18 0" />
                  </svg>
                </summary>
                <p className="max-w-[36em] pb-5">{q.text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contacto" className={`${section} bg-band`}>
        {/* On phones the form comes before the other contacts. */}
        <div className={`${wrap} ${twoColumns} items-start gap-y-10 md:grid-rows-[auto_1fr]`}>
          <div>
            <h2>{t.contact.title}</h2>
            <p className="mt-5 max-w-[27em] text-lead">{t.contact.text}</p>
            {showForm && (
              <a href={contact.whatsapp[lang]} rel="noopener" className="form-only mt-2 inline-block py-2.5 font-semibold md:hidden">
                {t.contact.whatsapp}
              </a>
            )}
          </div>
          {showForm && (
            <div className="md:col-start-2 md:row-span-2 md:row-start-1">
              <ContactForm t={t.contact} lang={lang} />
            </div>
          )}
          <div>
            <h3>{t.contact.direct}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={contact.whatsapp[lang]} rel="noopener" className={cn(buttonVariants({ variant: "outline" }), "border-[1.5px] border-ink")}>
                {t.contact.whatsapp}
              </a>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="py-2 text-[21px] font-bold no-underline hover:underline">
                {t.contact.call} {contact.phone}
              </a>
            </div>
            {contact.email && (
              <p className="mt-2">
                <a href={`mailto:${contact.email}`} className="inline-block py-2.5 font-semibold">
                  {contact.email}
                </a>
              </p>
            )}
            <p className="mt-4 max-w-[30em]">{t.contact.hours}</p>
            {/* On phones the thank-you message already says it. */}
            <h3 className="mt-10 max-md:hidden">{t.contact.next}</h3>
            <ol className="next-steps max-md:hidden">
              {t.contact.nextSteps.map((step, i) => (
                <li key={i}>
                  <StepNumber>{i + 1}</StepNumber>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </Layout>
  );
}
