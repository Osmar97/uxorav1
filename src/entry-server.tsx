import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { site } from "@/content/site";
import { Home } from "@/pages/Home";
import { LegalInformation, NotFound, Privacy } from "@/pages/Legal";

export { site };

interface Page {
  path: string;
  title: string;
  description: string;
  element: ReactElement;
}

export const pages: Page[] = [
  {
    path: "/",
    title: "UXORA | Soluções Digitais e Automação Empresarial",
    description:
      "Criamos websites, automatizamos tarefas e organizamos a informação de pequenas e médias empresas, na península de Setúbal e na Grande Lisboa.",
    element: <Home />,
  },
  {
    path: "/informacao-legal/",
    title: "Informação legal | UXORA",
    description: "Dados da empresa que usa a marca UXORA.",
    element: <LegalInformation />,
  },
  {
    path: "/privacidade/",
    title: "Privacidade | UXORA",
    description: "Como a UXORA trata os dados de quem a contacta.",
    element: <Privacy />,
  },
  {
    path: "/404.html",
    title: "Página não encontrada | UXORA",
    description: "Esta página não existe.",
    element: <NotFound />,
  },
];

export const render = (page: Page) => renderToStaticMarkup(page.element);
