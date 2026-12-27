import { ContactForm } from "@/components/ContactForm";
import { Layout, twoColumns, wrap } from "@/components/Layout";
import { Story } from "@/components/Story";
import { contact, servicePhotos, showForm, team } from "@/content/site";
import { texts, type Lang } from "@/content/texts";

const section = "py-[clamp(80px,9vw,136px)]";
const lead = "max-w-[30em] text-lead text-soft";

export function Home({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const { integrations, care } = t.services;
  return (
    <Layout lang={lang} overStory>
      <Story opening={t.opening} example={t.example} />

      <section id="sobre" className={`${section} bg-paper`}>
        <div className={wrap}>
          <h2 className="max-w-[13em]">{t.about.title}</h2>
          <p className={`${lead} mt-6 !max-w-[36em]`}>{t.about.text}</p>
          <ul className="mt-14 grid gap-x-8 gap-y-9 md:grid-cols-2">
            {t.about.points.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p className="max-w-[34em] text-soft">{p.text}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-14">{t.team.title}</h3>
          <ul className="mt-5 grid gap-x-8 border-y border-line md:grid-cols-3">
            {team.map((p) => (
              <li key={p.name} className="border-line py-5 max-md:border-b max-md:last:border-0 md:py-7">
                <p className="text-[21px] font-bold leading-tight tracking-[-0.02em]">{p.name}</p>
                <p className="mt-1 text-soft">{t.team[p.role]}</p>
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
              <li key={s.title} className="flex flex-col">
                <div className="reveal">
                  <img src={servicePhotos[i].drawing} alt="" width={760} height={507} loading="lazy" />
                  <img src={servicePhotos[i].src} alt={servicePhotos[i].alt[lang]} width={1024} height={683} loading="lazy" />
                </div>
                <h3 className="mt-5">{s.title}</h3>
                <p className="max-w-[32em]">{s.text}</p>
                <h4>{t.services.when}</h4>
                <p className="max-w-[32em] text-soft">{s.when}</p>
                <details className="more mt-5 max-w-[32em]">
                  <summary>
                    {t.services.list}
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
                <a href="#contacto" className="mt-3 inline-block self-start py-2.5 font-semibold">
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
        <div className={`${wrap} ${twoColumns} gap-y-10`}>
          <h2>{t.who.title}</h2>
          <ul className="border-t border-line">
            {t.who.items.map((w) => (
              <li key={w.title} className="border-b border-line py-5">
                <h3>{w.title}</h3>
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
                <span aria-hidden="true">
                  <svg viewBox="0 0 60 60">
                    <path d="M33 5C14 3 4 16 5 31s14 25 29 23 23-15 21-29S42 5 25 7" />
                  </svg>
                  {i + 1}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="max-w-[26em] text-band">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${section} bg-mist`}>
        <div className={wrap}>
          <h2>{t.why.title}</h2>
          <ul className="mt-12 grid gap-x-8 gap-y-9 md:grid-cols-3">
            {t.why.items.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <p className="max-w-[28em] text-soft">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contacto" className={`${section} bg-band`}>
        <div className={`${wrap} ${twoColumns} items-start gap-y-10`}>
          <div>
            <h2>{t.contact.title}</h2>
            <p className="mt-5 max-w-[27em] text-lead">{t.contact.text}</p>
          </div>
          <div>
            {showForm && <ContactForm t={t.contact} lang={lang} />}
            <div className={showForm ? "mt-9" : ""}>
              {showForm && <h3>{t.contact.direct}</h3>}
              <ul className="contact">
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                <li>
                  <a href={contact.whatsapp} rel="noopener">
                    {t.contact.whatsapp}
                  </a>
                </li>
              </ul>
              <p className="mt-3 max-w-[30em]">{t.contact.hours}</p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
