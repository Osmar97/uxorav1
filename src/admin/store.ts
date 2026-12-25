import type { SupabaseClient } from "@supabase/supabase-js";
import { changesBetween, withChanges } from "@/content/changes";
import { texts, type Lang, type Texts } from "@/content/texts";

export interface Enquiry {
  id: string;
  /** ISO date. */
  received: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  answered: boolean;
}

/** What the admin page needs. A call that fails throws. */
export interface Store {
  enquiries(): Promise<Enquiry[]>;
  setAnswered(id: string, answered: boolean): Promise<void>;
  remove(id: string): Promise<void>;
  texts(): Promise<Record<Lang, Texts>>;
  saveTexts(lang: Lang, value: Texts): Promise<void>;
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
      message: "Tenho uma loja de bairro e queria vender online. Podemos falar esta semana?",
      answered: false,
    },
    {
      id: "2",
      received: hoursAgo(20),
      name: "Rui Matos",
      email: "rui@example.com",
      phone: "",
      message: "O nosso site não funciona bem no telemóvel.",
      answered: false,
    },
    {
      id: "3",
      received: hoursAgo(75),
      name: "Carla Nunes",
      email: "carla@example.com",
      phone: "+351 900 000 003",
      message: "",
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
  };
}

export function databaseStore(client: SupabaseClient): Store {
  const enquiries = () => client.from("enquiries");
  return {
    async enquiries() {
      const { data } = await enquiries().select().order("received", { ascending: false }).throwOnError();
      return data as Enquiry[];
    },
    async setAnswered(id, answered) {
      await enquiries().update({ answered }).eq("id", id).throwOnError();
    },
    async remove(id) {
      await enquiries().delete().eq("id", id).throwOnError();
    },
    async texts() {
      const { data } = await client.from("site_texts").select("lang, changes").throwOnError();
      const saved = Object.fromEntries(data.map((row) => [row.lang, row.changes]));
      return { pt: withChanges(texts.pt, saved.pt ?? {}), en: withChanges(texts.en, saved.en ?? {}) };
    },
    async saveTexts(lang, value) {
      const row = { lang, changes: changesBetween(texts[lang], value), saved: new Date().toISOString() };
      await client.from("site_texts").upsert(row).throwOnError();
    },
  };
}
