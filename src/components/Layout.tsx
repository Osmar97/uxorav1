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
    sections: { servicos: "Serviços", como: "Como trabalhamos", "para-quem": "Para quem", sobre: "Sobre nós" },
    talk: "Fale connosco",
    brand: "UXORA é uma marca usada por",
    office: "Sede",
    number: "NIPC",
    registration: "Matrícula",
    capital: "Capital social",
    photos: "As fotografias são ilustrativas e não mostram clientes nem a equipa.",
    legalNav: "Informação legal",
    legal: "Informação legal",
    privacy: "Privacidade",
    credits: "Créditos das fotografias",
    complaints: "Livro de Reclamações",
  },
  en: {
    skip: "Skip to content",
    main: "Main",
    sections: { servicos: "Services", como: "How we work", "para-quem": "Who we help", sobre: "About us" },
    talk: "Talk to us",
    brand: "UXORA is a brand used by",
    office: "Registered office",
    number: "Company number (NIPC)",
    registration: "Registration",
    capital: "Share capital",
    photos: "The photographs are illustrative and do not show clients or the team.",
    legalNav: "Legal information",
    legal: "Legal information",
    privacy: "Privacy",
    credits: "Photo credits",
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
  return (
    <>
      <a href="#conteudo" className="skip-link">
        {w.skip}
      </a>
      <header className="site-header" data-tone={overStory ? "paper" : "page"}>
        <div className={`${wrap} flex items-center justify-between gap-2.5 py-2.5 sm:gap-4 md:gap-6`}>
          <a href={home} className="mr-auto shrink-0 py-[13px]">
            <Logo className="block h-5 w-auto md:h-[23px]" />
          </a>
          <nav aria-label={w.main} className="hidden gap-[30px] text-base md:flex">
            {Object.entries(w.sections).map(([id, label]) => (
              <a key={id} href={`${home}#${id}`} className="py-2.5 no-underline hover:underline">
                {label}
              </a>
            ))}
          </nav>
          <a
            href={paths[page][other]}
            lang={other === "pt" ? "pt-PT" : "en"}
            hrefLang={other === "pt" ? "pt-PT" : "en"}
            className="grid min-h-11 min-w-11 place-items-center text-base no-underline hover:underline"
          >
            {other === "pt" ? "PT" : "EN"}
            <span className="sr-only">{other === "pt" ? ", versão portuguesa" : ", English version"}</span>
          </a>
          <a href={`${home}#contacto`} className="whitespace-nowrap py-3 text-right font-semibold leading-tight no-underline hover:underline">
            {w.talk}
          </a>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-ink text-white">
        <div className={`${wrap} pb-9 pt-14`}>
          <p className="max-w-[16em] text-[clamp(26px,3vw,40px)] font-bold leading-[1.08] tracking-[-0.035em]">
            {texts[lang].tagline}
          </p>
          <div className={`${twoColumns} mt-10 gap-y-4 text-small text-band`}>
            <p>
              {w.brand} {company.name}
              {` ${w.office}: ${company.office}. ${w.number}: ${company.taxNumber}. ${w.registration}: ${company.registry}. ${w.capital}: ${company.shareCapital}.`}
              <br />
              {w.photos}
            </p>
            <nav aria-label={w.legalNav} className="flex flex-wrap content-start items-start gap-x-6">
              <a href={paths.legal[lang]} className="py-[11px]">
                {w.legal}
              </a>
              <a href={paths.privacy[lang]} className="py-[11px]">
                {w.privacy}
              </a>
              <a href={`${paths.legal[lang]}#fotografias`} className="py-[11px]">
                {w.credits}
              </a>
              <a href={complaintsBook} rel="noopener" className="py-[11px]">
                {w.complaints}
              </a>
              {preview && (
                <a href="./admin.html" className="py-[11px]" lang="pt-PT">
                  Administração (pré-visualização)
                </a>
              )}
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
