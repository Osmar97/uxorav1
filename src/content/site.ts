import type { Lang } from "./texts";

/**
 * Every fact and setting that has to be confirmed lives here.
 * The pages leave a `null` out, and `npm run check:launch` fails while something is missing. Page texts are in texts.ts.
 */
export const site = {
  /** Set to true at the final address, once nothing is missing. Until then search engines are told not to index. */
  launched: false,
  /** Address with no trailing slash, for link previews and search engines. Change to https://uxora.pt when that domain works. */
  url: "https://uxorav1.vercel.app" as string | null,
};

/** The spaces inside numbers are no-break spaces (\u00a0), so a number stays on one line. */
export const company = {
  name: "Caminhos Obstinados Lda.",
  office: "Rua Luís de Camões, n.º\u00a0106\u00a0E, 1.º\u00a0Dto., 1300-360 Lisboa",
  /** NIPC. */
  taxNumber: "517\u00a0316\u00a0340",
  registry: "Conservatória do Registo Comercial de Lisboa, n.º\u00a0517\u00a0316\u00a0340",
  shareCapital: "5.000\u00a0€",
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
  whatsapp: "https://wa.me/351963125443",
  email: mailbox.works || preview ? mailbox.address : null,
};

/** The database that keeps the enquiries. Both values are public by design; the access rules protect the data. */
export const enquiries = {
  url: null as string | null,
  key: null as string | null,
};
/** The form is only shown where an enquiry can be kept, or in the preview. */
export const showForm = preview || Boolean(enquiries.url && enquiries.key);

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

export const team = [
  { name: "Osmar Graça", role: "founder" },
  { name: "Ismael Gomes Queta", role: "founder" },
  { name: "Didier Pieadade", role: "data" },
] as const;
