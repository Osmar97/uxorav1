import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { company, complaintsBook } from "@/content/site";

export const wrap = "mx-auto w-full max-w-[1280px] px-6";
export const twoColumns = "grid grid-cols-1 gap-x-[72px] md:grid-cols-2";

const sections = [
  { href: "/#servicos", label: "O que fazemos" },
  { href: "/#site", label: "Por onde começar" },
  { href: "/#como", label: "Como trabalhamos" },
  { href: "/#sobre", label: "Quem somos" },
];

/** `overStory` lays the header over the opening; src/story.ts then changes its colours. */
export function Layout({ children, overStory }: { children: ReactNode; overStory?: boolean }) {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Saltar para o conteúdo
      </a>
      <header className="site-header" data-tone={overStory ? "paper" : "page"}>
        <div className={`${wrap} flex items-center justify-between gap-6 py-2.5`}>
          <a href="/" className="shrink-0 py-[13px]">
            <Logo className="block h-5 w-auto md:h-[23px]" />
          </a>
          <nav aria-label="Principal" className="hidden gap-[30px] text-base md:flex">
            {sections.map((s) => (
              <a key={s.href} href={s.href} className="py-2.5 no-underline hover:underline">
                {s.label}
              </a>
            ))}
          </nav>
          <a href="/#contacto" className="whitespace-nowrap py-3 text-right font-semibold leading-tight no-underline hover:underline">
            Marcar conversa
          </a>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-ink text-white">
        <div className={`${wrap} ${twoColumns} gap-y-4 pb-9 pt-10 text-small text-band`}>
          <p>
            UXORA é uma marca usada por {company.name}
            {` Sede: ${company.office}. NIPC: ${company.taxNumber}.`}
            {company.registry && ` Matrícula: ${company.registry}.`}
            {company.shareCapital && ` Capital social: ${company.shareCapital}.`}
            <br />
            As fotografias são ilustrativas e não mostram clientes nem a equipa.
          </p>
          <nav aria-label="Informação legal" className="flex flex-wrap content-start items-start gap-x-6">
            <a href="/informacao-legal/" className="py-[11px]">
              Informação legal
            </a>
            <a href="/privacidade/" className="py-[11px]">
              Privacidade
            </a>
            <a href="/informacao-legal/#fotografias" className="py-[11px]">
              Créditos das fotografias
            </a>
            <a href={complaintsBook} rel="noopener" className="py-[11px]">
              Livro de Reclamações
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
