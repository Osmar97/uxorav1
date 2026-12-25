import type { Lang } from "./texts";

/** The address of each page in each language. */
export const paths = {
  home: { pt: "/", en: "/en/" },
  legal: { pt: "/informacao-legal/", en: "/en/legal/" },
  privacy: { pt: "/privacidade/", en: "/en/privacy/" },
} satisfies Record<string, Record<Lang, string>>;

export type PageName = keyof typeof paths;
