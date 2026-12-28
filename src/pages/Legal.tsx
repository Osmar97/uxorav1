import { Layout, wrap } from "@/components/Layout";
import { legal, privacy } from "@/content/legal";
import { company, complaintsBook, contact, photos } from "@/content/site";
import type { Lang } from "@/content/texts";

const page = `${wrap} prose-page pt-[clamp(18px,4vw,52px)]`;

export function LegalInformation({ lang }: { lang: Lang }) {
  const t = legal[lang];
  const values = [
    company.name,
    "UXORA",
    company.office,
    company.taxNumber,
    company.registry,
    company.shareCapital[lang],
    contact.email ? null : contact.phone,
    contact.email,
  ];
  return (
    <Layout lang={lang} page="legal">
      <article className={page} data-incomplete={contact.email ? undefined : ""}>
        <h1>{t.title}</h1>
        <p>
          {t.intro} {company.name}
        </p>
        <dl className="facts">
          {t.rows.map(
            (label, i) =>
              values[i] && (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd lang={values[i] === company.office || values[i] === company.registry ? "pt-PT" : undefined}>{values[i]}</dd>
                </div>
              ),
          )}
        </dl>
        <h2>{t.fictionTitle}</h2>
        <p>{t.fiction}</p>
        <h2 id="fotografias">{t.photosTitle}</h2>
        <p>
          {t.photos}{" "}
          <a href={`https://creativecommons.org/licenses/by/2.0/deed.${lang}`}>CC BY 2.0</a>. {t.photosEdit}
        </p>
        <ul className="max-w-[36em]">
          {Object.values(photos).map((p) => (
            <li key={p.source} className="py-1.5">
              {p.alt[lang]}: <a href={p.source}>{p.title}</a>, {t.by} {p.author}
            </li>
          ))}
        </ul>
        <h2>{t.complaintsTitle}</h2>
        <p>
          {t.complaints} <a href={complaintsBook}>{t.complaintsBook}</a>.
        </p>
      </article>
    </Layout>
  );
}

export function Privacy({ lang }: { lang: Lang }) {
  const t = privacy[lang];
  return (
    <Layout lang={lang} page="privacy">
      <article className={page}>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        {t.sections.map(([title, text]) => (
          <section key={title} className="flex max-w-[36em] flex-col gap-3.5">
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <h2>{t.rightsTitle}</h2>
        <p>
          {t.rights} <a href="https://www.cnpd.pt/">Comissão Nacional de Proteção de Dados</a>.
        </p>
        <p className="text-soft">{t.updated}</p>
      </article>
    </Layout>
  );
}

/** One page for both languages, because the host shows it for any wrong address. */
export function NotFound() {
  return (
    <Layout lang="pt">
      <article className={page}>
        <h1>Esta página não existe</h1>
        <p>
          O endereço pode ter mudado. <a href="/">Voltar à página inicial</a>.
        </p>
        <p lang="en">
          This page does not exist. <a href="/en/">Go to the English homepage</a>.
        </p>
      </article>
    </Layout>
  );
}
