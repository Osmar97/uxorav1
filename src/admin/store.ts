import { changesBetween, withChanges, type Changes } from "@/content/changes";
import type { Enquiry } from "@/content/enquiry";
import type { NoticeResult, Notices } from "@/content/notice";
import { texts, type Lang, type Texts } from "@/content/texts";

/** What the admin page needs. A call that fails throws. */
export interface Store {
  enquiries(): Promise<Enquiry[]>;
  setAnswered(id: string, answered: boolean): Promise<void>;
  remove(id: string): Promise<void>;
  texts(): Promise<Record<Lang, Texts>>;
  saveTexts(lang: Lang, value: Texts): Promise<void>;
  notices(): Promise<Notices>;
  testNotices(): Promise<NoticeResult>;
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

/** Invented enquiries, kept in memory. */
export function previewStore(): Store {
  let list: Enquiry[] = [
    {
      id: "1",
      received: hoursAgo(1),
      name: "Ana Lopes",
      email: "ana@example.com",
      phone: "+351 900 000 001",
      message: "O que procura? Loja online\nTenho uma loja de bairro e queria vender online. Podemos falar esta semana?",
      lang: "pt",
      answered: false,
    },
    {
      id: "2",
      received: hoursAgo(20),
      name: "Rui Matos",
      email: "rui@example.com",
      phone: "",
      message: "O que procura? Website\nO nosso site não funciona bem no telemóvel.",
      lang: "pt",
      answered: false,
    },
    {
      id: "3",
      received: hoursAgo(75),
      name: "Carla Nunes",
      email: "carla@example.com",
      phone: "+351 900 000 003",
      message: "",
      lang: "pt",
      answered: true,
    },
  ];
  const saved = structuredClone(texts);
  return {
    enquiries: async () => list,
    setAnswered: async (id, answered) => {
      list = list.map((e) => (e.id === id ? { ...e, answered } : e));
    },
    remove: async (id) => {
      list = list.filter((e) => e.id !== id);
    },
    texts: async () => structuredClone(saved),
    saveTexts: async (lang, value) => {
      saved[lang] = structuredClone(value);
    },
    notices: async () => ({ email: "on", telegram: "on" }),
    testNotices: async () => ({ email: "sent", telegram: "sent" }),
  };
}

/** Talks to worker/admin.ts, on the same address. */
export function serverStore(): Store {
  const call = async (method: string, address: string, body?: unknown) => {
    const response = await fetch(`/api/${address}`, {
      method,
      ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
    if (!response.ok) throw new Error(`${method} ${address}: ${response.status}`);
    return response;
  };
  const read = async (address: string) => (await call("GET", address)).json();
  return {
    enquiries: () => read("enquiries"),
    setAnswered: async (id, answered) => void (await call("PATCH", `enquiries/${id}`, { answered })),
    remove: async (id) => void (await call("DELETE", `enquiries/${id}`)),
    async texts() {
      const saved: Record<Lang, Changes> = await read("texts");
      return { pt: withChanges(texts.pt, saved.pt), en: withChanges(texts.en, saved.en) };
    },
    saveTexts: async (lang, value) => void (await call("PUT", `texts/${lang}`, changesBetween(texts[lang], value))),
    notices: () => read("notices"),
    testNotices: async () => (await call("POST", "notices")).json(),
  };
}
