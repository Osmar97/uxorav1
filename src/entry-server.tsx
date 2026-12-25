import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { withChanges, type Changes } from "@/content/changes";
import { database } from "@/content/database";
import { legal, privacy } from "@/content/legal";
import { paths, type PageName } from "@/content/paths";
import { site } from "@/content/site";
import { texts, type Lang } from "@/content/texts";
import { Home } from "@/pages/Home";
import { LegalInformation, NotFound, Privacy } from "@/pages/Legal";

export { database, site };

/** Puts the texts changed in the admin page in place. A failure stops the build, and the last version stays online. */
export async function loadSavedTexts() {
  if (!database.url) return;
  const response = await fetch(`${database.url}/rest/v1/site_texts?select=lang,changes`, { headers: { apikey: database.key } });
  if (!response.ok) throw new Error(`Texts not loaded: ${response.status}`);
  for (const row of (await response.json()) as { lang: Lang; changes: Changes }[]) {
    texts[row.lang] = withChanges(texts[row.lang], row.changes);
  }
}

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

/** Call after loadSavedTexts. */
export const pages = (): Page[] => [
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
