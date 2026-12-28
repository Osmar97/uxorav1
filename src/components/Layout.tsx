import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { paths, type PageName } from "@/content/paths";
import { company, complaintsBook, preview } from "@/content/site";
import { texts, type Lang } from "@/content/texts";

export const wrap = "mx-auto w-full max-w-[1280px] px-6";
export const twoColumns = "grid grid-cols-1 gap-x-[72px] md:grid-cols-2";

const words = {
  pt: {
    skip: "Saltar para o conteúdo",
    main: "Principal",
    sections: { projetos: "Projetos", servicos: "Serviços", setores: "Setores", como: "Como trabalhamos", sobre: "Sobre nós" },
    talk: "Contacto",
    brand: "UXORA é uma marca da",
    office: "Sede",
    number: "NIPC",
    registration: "Matrícula",
    capital: "Capital social",
    photos: "Tirando as imagens dos projetos, as fotografias são ilustrativas e não mostram clientes nem a equipa.",
    legalNav: "Ligações legais",
    legal: "Informação legal",
    privacy: "Privacidade",
    complaints: "Livro de reclamações",
  },
  en: {
    skip: "Skip to content",
    main: "Main",
    sections: { projetos: "Projects", servicos: "Services", setores: "Industries", como: "How we work", sobre: "About" },
    talk: "Contact",
    brand: "UXORA is a brand of",
    office: "Registered office",
    number: "Company number (NIPC)",
    registration: "Registration",
    capital: "Share capital",
    photos: "Apart from the project images, the photographs are illustrative and do not show clients or the team.",
    legalNav: "Legal links",
    legal: "Legal information",
    privacy: "Privacy",
    complaints: "Complaints book",
  },
} satisfies Record<Lang, unknown>;

interface Props {
  lang: Lang;
  /** The page being shown, so the language link leads to the same page. */
  page?: PageName;
  /** Lays the header over the opening; src/story.ts then changes its colours. */
  overStory?: boolean;
  children: ReactNode;
}

export function Layout({ lang, page = "home", overStory, children }: Props) {
  const w = words[lang];
  const other = lang === "pt" ? "en" : "pt";
  const home = paths.home[lang];
  const language = { lang: other === "pt" ? "pt-PT" : "en", hrefLang: other === "pt" ? "pt-PT" : "en" };
  const sections = Object.entries(w.sections).map(([id, label]) => (
    <a key={id} href={`${home}#${id}`} className="py-2.5 no-underline hover:underline">
      {label}
    </a>
  ));
  const facts: [label: string, value: string, portuguese?: boolean][] = [
    [w.office, company.office, true],
    [w.number, company.taxNumber],
    [w.registration, company.registry, true],
    [w.capital, company.shareCapital[lang]],
  ];
  const legalLink = "py-[11px] aria-[current=page]:text-white aria-[current=page]:no-underline";
  return (
    <>
      <a href="#conteudo" className="skip-link">
        {w.skip}
      </a>
      <header className="site-header" data-tone={overStory ? "paper" : "page"}>
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-1 py-2.5 sm:gap-4 md:gap-6`}>
          <a href={home} className="mr-auto shrink-0 py-[13px]">
            <Logo className="block h-5 w-auto md:h-[23px]" />
          </a>
          <nav aria-label={w.main} className="hidden gap-5 text-base md:flex lg:gap-[30px]">
            {sections}
          </nav>
          <a href={paths[page][other]} {...language} className="grid min-h-11 min-w-9 place-items-center text-base sm:min-w-11 no-underline hover:underline max-[389px]:hidden">
            {other === "pt" ? "PT" : "EN"}
            <span className="sr-only">{other === "pt" ? ", versão portuguesa" : ", English version"}</span>
          </a>
          {/* Works without a script. src/entry-client.ts only closes it after a choice. */}
          <details className="menu md:hidden">
            <summary>
              Menu
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3c-.6 6 .5 12 0 18M3 12c6 .6 12-.5 18 0" />
              </svg>
            </summary>
            <nav aria-label={w.main}>
              {sections}
              <a href={paths[page][other]} {...language} className="no-underline hover:underline">
                {other === "pt" ? "Português" : "English"}
              </a>
            </nav>
          </details>
          <a href={`${home}#contacto`} className="header-talk">
            {w.talk}
          </a>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-ink text-white">
        <div className={`${wrap} pb-9 pt-14`}>
          <p className="max-w-[19em] text-[clamp(24px,2.5vw,34px)] font-bold leading-[1.12] tracking-[-0.035em] [text-wrap:balance]">
            {texts[lang].tagline}
          </p>
          <div className={`${twoColumns} mt-10 gap-y-4 text-small text-band`}>
            <div>
              <p className="text-base font-semibold text-white">
                {w.brand} {company.name}
              </p>
              <dl className="mt-3 grid gap-y-1 sm:grid-cols-[auto_1fr] sm:gap-x-6">
                {facts.map(([label, value, portuguese]) => (
                  <div key={label} className="sm:contents">
                    <dt className="inline">
                      {label}
                      <span className="sm:hidden">: </span>
                    </dt>
                    <dd className="inline" lang={portuguese ? "pt-PT" : undefined}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {/* From md on, moved up by its own padding, so the first link sits on the line of the company name. */}
            <nav aria-label={w.legalNav} className="flex flex-col items-start gap-x-6 sm:flex-row md:-mt-[9.5px] md:flex-col">
              <a href={paths.legal[lang]} aria-current={page === "legal" ? "page" : undefined} className={legalLink}>
                {w.legal}
              </a>
              <a href={paths.privacy[lang]} aria-current={page === "privacy" ? "page" : undefined} className={legalLink}>
                {w.privacy}
              </a>
              <a href={complaintsBook} rel="noopener" className={legalLink}>
                {w.complaints}
              </a>
              {preview && (
                <a href="./admin.html" className="py-[11px]" lang="pt-PT">
                  Administração (pré-visualização)
                </a>
              )}
            </nav>
          </div>
          {/* The other pages show no photographs. */}
          {page === "home" && <p className="mt-8 max-w-[36em] text-small text-band">{w.photos}</p>}
        </div>
      </footer>
    </>
  );
}
