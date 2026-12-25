/**
 * Every fact and setting that has to be confirmed lives here.
 * The pages leave a `null` out, say that details are missing, and fail `npm run check:launch`.
 */
export const site = {
  /** Set to true at the final address, once nothing is missing. Until then search engines are told not to index. */
  launched: false,
  /** Address with no trailing slash, for link previews and search engines. Change to https://uxora.pt when that domain works. */
  url: "https://uxorav1.vercel.app" as string | null,
};

export const company = {
  name: "caminhos obestinados Lda.",
  office: "Rua Luís de Camões, n.º 106 E, 1.º Dto., 1300-360 Lisboa",
  /** NIPC. */
  taxNumber: "517 316 340",
  /** Registry office and registration number, for example "Conservatória do Registo Comercial de Lisboa, n.º 500 000 000". */
  registry: null as string | null,
  shareCapital: null as string | null,
};

export const contact = {
  phone: "+351 963 125 443",
  email: null as string | null,
  hours: "Dias úteis, das 9h às 18h",
};

export const privacy = {
  /** How long enquiries are kept, for example "12 meses". */
  retention: "12 meses",
  /** Hosting and email providers that handle the data. Add the email provider with the email address. */
  providers: "Vercel Inc., Estados Unidos (alojamento do site)",
  /** Date of the last change, written out in Portuguese. */
  updated: "25 de dezembro de 2026",
};

export const hasCompanyDetails = Object.values(company).every(Boolean);

/** Set to "/relatorio-demonstracao.pdf" and add that file to public/ once the demonstration report is approved. */
export const reportPath = null as string | null;

export const complaintsBook = "https://www.livroreclamacoes.pt/";

/**
 * Photographs in public/fotos, all CC BY 2.0: the licence requires the credits on the legal page.
 * `drawing` is the same photograph put through a pencil filter.
 * They are illustrative and must never be presented as clients or as the team.
 */
const photo = (name: string, alt: string, title: string, author: string, source: string) => ({
  src: `/fotos/${name}.webp`,
  drawing: `/fotos/${name}-lapis.webp`,
  alt,
  title,
  author,
  source,
});

export const photos = {
  portatil: photo(
    "portatil",
    "Portátil aberto para reparação",
    "Ram Upgrade 7",
    "Mark Skipper",
    "https://www.flickr.com/photos/bitterjug/488730151",
  ),
  aparelhos: photo(
    "aparelhos",
    "Portátil, tablet e telemóveis numa mesa de programação",
    "This is what a mobile developer's workspace looks like at the Great Urban Hack #hacknyc.",
    "Jennifer 8. Lee",
    "https://www.flickr.com/photos/jenny8lee/5152854505",
  ),
  tablet: photo(
    "tablet",
    "Mãos a testar uma interface num tablet, ao lado de um portátil",
    "Jaymis testing the interface mockup with TouchOSC on iPad",
    "Jaymis Loveday",
    "https://www.flickr.com/photos/jaymis/4813765783",
  ),
  monitor: photo(
    "monitor",
    "Secretária com um monitor grande, portátil, candeeiro e microfone",
    "Untitled",
    "Johan Larsson",
    "https://www.flickr.com/photos/johanl/8289365270",
  ),
  cartoes: photo(
    "cartoes",
    "Pessoa a organizar cartões numa mesa para planear um site",
    "A Card Sort in Progress",
    "Yandle",
    "https://www.flickr.com/photos/yandle/907946548",
  ),
};

export const team = [
  { name: "Osmar Graça", role: "Fundador, Portugal" },
  { name: "Ismael Gomes Queta", role: "Fundador, Portugal" },
  { name: "Didier Pieadade", role: "Análise de dados e marketing, Londres" },
];

/** Scope of the entry offer. Keep it the same as the written proposal. */
export const websiteOffer = {
  included: [
    "Cinco páginas em português, para telemóvel e computador",
    "Páginas legais, além das cinco",
    "Cada pedido registado numa lista e comunicado à sua equipa",
    "Confirmação automática a quem pediu",
    "Uma ronda de correções",
  ],
  excluded:
    "Pagamentos online, loja, marcações, logótipo, fotografia, publicidade e traduções. O domínio, o email e o alojamento são contratados em nome da sua empresa e pagos diretamente ao fornecedor.",
};

export const services = [
  {
    title: "Websites e Comércio Eletrónico",
    text: "Sites claros, que recebem e registam pedidos. Lojas online só depois de uma avaliação.",
    status: "Comece por aqui",
    href: "#site",
    photo: photos.aparelhos,
  },
  {
    title: "Automação Empresarial",
    text: "Menos tarefas repetidas nas áreas administrativa, operacional e comercial. Uma tarefa de cada vez.",
    status: "Por projeto",
    photo: photos.tablet,
  },
  {
    title: "Gestão e Informação",
    text: "Painéis e relatórios com os números de que precisa para decidir.",
    status: "Por projeto",
    photo: photos.monitor,
  },
  {
    title: "Crescimento Digital e Integração",
    text: "CRM, aplicações ligadas entre si e melhor seguimento comercial.",
    status: "Após avaliação",
    photo: photos.cartoes,
  },
];

export const steps = [
  { title: "Conversamos", text: "Sobre como chegam os clientes e onde se repete trabalho." },
  { title: "Medimos", text: "Escolhemos consigo um número que mostre o problema." },
  { title: "Combinamos", text: "O âmbito e o preço ficam por escrito antes de decidir." },
  { title: "Fazemos", text: "Um projeto pequeno, com um resultado que pode usar." },
  { title: "Voltamos a medir", text: "Comparamos com o início e decide se quer continuar." },
];

export const reasons = [
  {
    title: "Olhamos para o site e para o trabalho que está por trás",
    text: "Um pedido que entra pelo site também tem de ser respondido, faturado e acompanhado.",
  },
  {
    title: "Sabe o preço e o âmbito antes de decidir",
    text: "O que não está incluído também fica escrito.",
  },
  {
    title: "Dizemos quando não vale a pena",
    text: "Se uma ferramenta que já paga resolve o problema, é essa que recomendamos.",
  },
];

/** The opening: a phone is drawn, becomes a real site and receives an enquiry. The company and people are fictional. */
export const story = {
  steps: ["Primeiro, desenhamos consigo", "Depois, fazemos a sério", "Alguém faz um pedido", "E a sua empresa sabe logo"],
  client: {
    name: "Repara",
    title: "O seu portátil avariou?",
    text: "Recolhemos, reparamos e devolvemos em casa.",
    button: "Pedir reparação",
    sent: "Pedido enviado",
    foot: "Aberto até às 19h",
  },
  notice: {
    where: "No telemóvel da sua empresa",
    title: "Novo pedido do site",
    text: "Ana Lopes tem um portátil para reparar. A confirmação já foi enviada.",
  },
};
