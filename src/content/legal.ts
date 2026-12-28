import { company, contact, showForm } from "./site";
import type { Lang } from "./texts";

const reach = {
  pt: contact.email ? `por email: ${contact.email}` : `por telefone: ${contact.phone}`,
  en: contact.email ? `by email: ${contact.email}` : `by phone: ${contact.phone}`,
};

/** Privacy page, as heading and paragraph. Add the mailbox provider when it starts being used. */
export const privacy = {
  pt: {
    title: "Privacidade",
    intro: `Este site não usa cookies e não faz análise de visitas. Só tratamos os dados que nos enviar${showForm ? " pelo formulário," : ""} por ${contact.email ? "email" : "telefone"} ou por WhatsApp.`,
    sections: [
      ["Quem trata os dados", `O responsável pelo tratamento é ${company.name} Pode contactar-nos ${reach.pt}.`],
      [
        "Que dados e para quê",
        "Usamos o seu nome, os contactos e o que nos escrever para responder ao seu pedido e, se o quiser, preparar uma proposta. Fazemo-lo a seu pedido, antes de um contrato, ou pelo interesse legítimo em responder a quem nos contacta.",
      ],
      [
        "Durante quanto tempo",
        `Guardamos os pedidos de contacto durante 12 meses. Se houver contrato, aplicam-se os prazos nele indicados e os prazos legais.${showForm ? " Enquanto preenche o formulário, o que escreve fica guardado só no seu browser, até enviar ou fechar o separador. Para evitar abusos do formulário, guardamos também o endereço IP de quem o envia, no máximo durante um dia." : ""}`,
      ],
      [
        "Quem mais tem acesso",
        `Estes prestadores tratam dados por nossa conta: ${showForm ? "Cloudflare, Inc., Estados Unidos (alojamento do site e pedidos do formulário, guardados na União Europeia)" : "Vercel Inc., Estados Unidos (alojamento do site)"}. O alojamento regista dados técnicos, como o endereço IP, para entregar as páginas e proteger o serviço. Se nos escrever por WhatsApp, aplicam-se também as regras de privacidade do WhatsApp. Não vendemos dados.`,
      ],
    ],
    rightsTitle: "Os seus direitos",
    rights:
      "Pode pedir acesso, correção, apagamento, limitação ou portabilidade dos seus dados e opor-se ao tratamento. Também pode apresentar queixa à",
    updated: "Última atualização: 28 de dezembro de 2026.",
  },
  en: {
    title: "Privacy",
    intro: `This site uses no cookies and does not track visits. We only process the data you send us${showForm ? " by form," : ""} by ${contact.email ? "email" : "phone"} or by WhatsApp.`,
    sections: [
      ["Who is responsible", `${company.name} is responsible for your data. You can contact us ${reach.en}.`],
      [
        "What data and why",
        "We use your name, contact details and what you write to answer your enquiry and, if you wish, to prepare a proposal. We do this at your request before a contract, or in our legitimate interest in answering people who contact us.",
      ],
      [
        "For how long",
        `We keep enquiries for 12 months. If there is a contract, the periods stated in it and the legal periods apply.${showForm ? " While you fill in the form, what you write is kept only in your browser, until you send it or close the tab. To prevent abuse of the form, we also keep the IP address it is sent from, for one day at most." : ""}`,
      ],
      [
        "Who else has access",
        `These providers process data for us: ${showForm ? "Cloudflare, Inc., United States (website hosting and form enquiries, kept in the European Union)" : "Vercel Inc., United States (website hosting)"}. The hosting records technical data, such as the IP address, to deliver the pages and protect the service. If you write to us on WhatsApp, its own privacy rules also apply. We do not sell data.`,
      ],
    ],
    rightsTitle: "Your rights",
    rights:
      "You can ask for access, correction, deletion, restriction or portability of your data, and object to its processing. You can also complain to the",
    updated: "Last updated: 28 December 2026.",
  },
};

export const legal = {
  pt: {
    title: "Informação legal",
    intro: "Este site apresenta os serviços da UXORA, uma marca usada por",
    rows: ["Denominação", "Marca", "Sede", "NIPC", "Matrícula", "Capital social", "Telefone", "Email"],
    fictionTitle: "Exemplos fictícios",
    fiction:
      "As empresas, as pessoas e os pedidos mostrados nas demonstrações são fictícios. Não representam clientes nem resultados obtidos.",
    photosTitle: "Fotografias",
    photos: "As imagens dos projetos mostram os próprios sites. As outras fotografias são ilustrativas e não mostram clientes nem a equipa da UXORA. São usadas com a licença",
    photosEdit: "Foram recortadas, e os desenhos a lápis são as mesmas fotografias com um filtro.",
    by: "de",
    complaintsTitle: "Reclamações",
    complaints: "Pode apresentar uma reclamação no",
    complaintsBook: "Livro de Reclamações eletrónico",
  },
  en: {
    title: "Legal information",
    intro: "This site presents the services of UXORA, a brand used by",
    rows: ["Company name", "Brand", "Registered office", "Company number (NIPC)", "Registration", "Share capital", "Phone", "Email"],
    fictionTitle: "Fictional examples",
    fiction:
      "The businesses, people and enquiries shown in the demonstrations are fictional. They do not represent clients or results achieved.",
    photosTitle: "Photographs",
    photos: "The project images show the websites themselves. The other photographs are illustrative and do not show clients or the UXORA team. They are used under the licence",
    photosEdit: "They were cropped, and the pencil drawings are the same photographs with a filter.",
    by: "by",
    complaintsTitle: "Complaints",
    complaints: "You can submit a complaint in the",
    complaintsBook: "official online complaints book",
  },
} satisfies Record<Lang, unknown>;
