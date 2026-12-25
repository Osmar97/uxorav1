import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { legal, privacy } from "@/content/legal";
import { paths, type PageName } from "@/content/paths";
import { site } from "@/content/site";
import { texts, type Lang } from "@/content/texts";
import { Home } from "@/pages/Home";
import { LegalInformation, NotFound, Privacy } from "@/pages/Legal";

export { site };

interface Page {
  path: string;
  lang: Lang;
  /** Has the opening and the contact form, so it needs the script. */
  home?: boolean;
  /** The same page in each language. */
  versions?: Record<Lang, string>;
  title: string;
  description: string;
  element: ReactElement;
}

const page = (name: PageName, lang: Lang, title: string, description: string, element: ReactElement): Page => ({
  path: paths[name][lang],
  lang,
  home: name === "home",
  versions: paths[name],
  title,
  description,
  element,
});

export const pages: Page[] = [
  ...(["pt", "en"] as const).flatMap((lang) => [
    page("home", lang, texts[lang].search.title, texts[lang].search.description, <Home lang={lang} />),
    page("legal", lang, `${legal[lang].title} | UXORA`, `${legal[lang].intro} Caminhos Obstinados Lda.`, <LegalInformation lang={lang} />),
    page("privacy", lang, `${privacy[lang].title} | UXORA`, privacy[lang].intro, <Privacy lang={lang} />),
  ]),
  {
    path: "/404.html",
    lang: "pt",
    title: "Página não encontrada | UXORA",
    description: "Esta página não existe.",
    element: <NotFound />,
  },
];

export const render = (page: Page) => renderToStaticMarkup(page.element);
