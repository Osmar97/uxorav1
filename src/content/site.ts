import type { Lang } from "./texts";

/**
 * Every fact and setting that has to be confirmed lives here.
 * The pages leave a `null` out, and `npm run check:launch` fails while something is missing. Page texts are in texts.ts.
 */
export const site = {
  /** While false, search engines are told not to list the site. */
  launched: true,
  /** Address with no trailing slash, for link previews and search engines. Also in wrangler.jsonc and worker/site.ts. */
  url: "https://uxora.pt",
};

/** The spaces inside numbers are no-break spaces (\u00a0), so a number stays on one line. The word joiners (\u2060) do the same for the postcode. */
export const company = {
  name: "Caminhos Obstinados Lda.",
  office: "Rua Luís de Camões, n.º\u00a0106\u00a0E, 1.º\u00a0Dto., 1300\u2060-\u2060360\u00a0Lisboa",
  /** NIPC. */
  taxNumber: "517\u00a0316\u00a0340",
  registry: "Conservatória do Registo Comercial de Lisboa, n.º\u00a0517\u00a0316\u00a0340",
  shareCapital: { pt: "5.000\u00a0€", en: "€5,000" } satisfies Record<Lang, string>,
};

/** True only in `npm run build:preview`: the pages then also show what does not work yet, so it can be reviewed. */
export const preview = import.meta.env.VITE_PREVIEW === "1";

const mailbox = {
  address: "geral@uxora.pt",
  /** Set to true once the mailbox has received a test message. Until then the address is not published. */
  works: false,
};

export const contact = {
  phone: "+351 963 125 443",
  /** Opens WhatsApp with a first message written, which the visitor can change. */
  whatsapp: {
    pt: `https://wa.me/351963125443?text=${encodeURIComponent("Olá, vi o site da UXORA e gostava de falar sobre um projeto.")}`,
    en: `https://wa.me/351963125443?text=${encodeURIComponent("Hello, I saw the UXORA website and would like to talk about a project.")}`,
  } satisfies Record<Lang, string>,
  email: mailbox.works ? mailbox.address : null,
};

/** True only in `npm run build:cloudflare`. The form needs the Worker in worker/site.ts, which keeps the enquiries. */
export const showForm = preview || import.meta.env.VITE_CLOUDFLARE === "1";

export const complaintsBook = "https://www.livroreclamacoes.pt/";

/**
 * Photographs in public/fotos, all CC BY 2.0: the licence requires the credits on the legal page.
 * `drawing` is the same photograph put through a pencil filter.
 * They are illustrative and must never be presented as clients or as the team.
 */
const photo = (name: string, alt: Record<Lang, string>, title: string, author: string, source: string) => ({
  src: `/fotos/${name}.webp`,
  drawing: `/fotos/${name}-lapis.webp`,
  alt,
  title,
  author,
  source,
});

export const photos = {
  aparelhos: photo(
    "aparelhos",
    {
      pt: "Portátil, tablet e telemóveis numa mesa de programação",
      en: "Laptop, tablet and phones on a programmer's desk",
    },
    "This is what a mobile developer's workspace looks like at the Great Urban Hack #hacknyc.",
    "Jennifer 8. Lee",
    "https://www.flickr.com/photos/jenny8lee/5152854505",
  ),
  tablet: photo(
    "tablet",
    {
      pt: "Mãos a testar uma interface num tablet, ao lado de um portátil",
      en: "Hands testing an interface on a tablet, beside a laptop",
    },
    "Jaymis testing the interface mockup with TouchOSC on iPad",
    "Jaymis Loveday",
    "https://www.flickr.com/photos/jaymis/4813765783",
  ),
  monitor: photo(
    "monitor",
    {
      pt: "Secretária com um monitor grande, portátil, candeeiro e microfone",
      en: "Desk with a large monitor, laptop, lamp and microphone",
    },
    "Untitled",
    "Johan Larsson",
    "https://www.flickr.com/photos/johanl/8289365270",
  ),
  cartoes: photo(
    "cartoes",
    {
      pt: "Pessoa a organizar cartões numa mesa para planear um site",
      en: "Person sorting cards on a table to plan a website",
    },
    "A Card Sort in Progress",
    "Yandle",
    "https://www.flickr.com/photos/yandle/907946548",
  ),
};

/** In the order of `services.items` in texts.ts. */
export const servicePhotos = [photos.tablet, photos.monitor, photos.cartoes];

/** Real projects, in the order of `work.items` in texts.ts. The images are pictures of the sites themselves. */
export const projects = [
  { image: "/projetos/rcboxing.webp", url: "https://www.rcboxing.com" },
  { image: "/projetos/kingsncompany.webp", url: "https://www.kingsncompany.com" },
  { image: "/projetos/soulstouch.webp", url: "https://soul-s-touch-website.vercel.app" },
];

export const team = [
  { name: "Osmar Graça", role: "founder" },
  { name: "Ismael Gomes Queta", role: "founder" },
  { name: "Didier Pieadade", role: "data" },
] as const;
