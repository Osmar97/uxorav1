import { DurableObject } from "cloudflare:workers";
import { mergeChanges, type Changes } from "../src/content/changes";
import type { Enquiry, NewEnquiry } from "../src/content/enquiry";
import type { NoticeResult, Notices } from "../src/content/notice";
import type { Lang } from "../src/content/texts";
import type { NoticeKind } from "./email";
import { botName, chatThatStarted, sendEmail, sendTelegram, type NoticeEnv } from "./notice";

/** The privacy page promises 12 months. */
const KEEP = "-12 months";
/** A program that floods the form is stopped here. Visitors are then pointed to WhatsApp. */
const MOST_PER_HOUR = 30;
/** One address can't use up all of those. */
const MOST_PER_SENDER = 5;

/**
 * The enquiries and the texts changed in the admin page, in a small database of its own inside Cloudflare.
 * The site and the admin page use the same one. Only the admin page may call the methods that read or change enquiries.
 */
export class Store extends DurableObject<NoticeEnv> {
  private sql = this.ctx.storage.sql;

  constructor(ctx: DurableObjectState, env: NoticeEnv) {
    super(ctx, env);
    this.sql.exec(`
      create table if not exists enquiries (
        id text primary key,
        received text not null default (strftime('%Y-%m-%dT%H:%M:%SZ')),
        name text not null,
        email text not null,
        phone text not null,
        message text not null,
        lang text not null,
        answered integer not null default 0
      );
      create index if not exists enquiries_received on enquiries (received);
      create table if not exists site_texts (lang text primary key, changes text not null);
      create table if not exists settings (key text primary key, value text not null);
      create table if not exists senders (address text not null, sent text not null default (strftime('%Y-%m-%dT%H:%M:%SZ')));
    `);
  }

  /** False when too many arrived in the last hour, from this sender or in total. */
  addEnquiry({ name, email, phone, message, lang }: NewEnquiry, sender: string): boolean {
    this.sql.exec("delete from senders where sent <= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')");
    const { sent } = this.sql.exec<{ sent: number }>("select count(*) as sent from senders where address = ?", sender).one();
    if (sent >= MOST_PER_SENDER) return false;
    const { recent } = this.sql
      .exec<{ recent: number }>("select count(*) as recent from enquiries where received > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')")
      .one();
    if (recent >= MOST_PER_HOUR) return false;
    this.sql.exec(
      "insert into enquiries (id, name, email, phone, message, lang) values (?, ?, ?, ?, ?, ?)",
      crypto.randomUUID(),
      name,
      email,
      phone,
      message,
      lang,
    );
    this.sql.exec("insert into senders (address) values (?)", sender);
    return true;
  }

  enquiries(): Enquiry[] {
    const rows = this.sql.exec("select * from enquiries order by received desc, rowid desc").toArray();
    return rows.map((row) => ({ ...row, answered: Boolean(row.answered) }) as unknown as Enquiry);
  }

  setAnswered(id: string, answered: boolean) {
    this.sql.exec("update enquiries set answered = ? where id = ?", Number(answered), id);
  }

  removeEnquiry(id: string) {
    this.sql.exec("delete from enquiries where id = ?", id);
  }

  removeOldEnquiries() {
    this.sql.exec("delete from enquiries where received < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)", KEEP);
    // The privacy page promises that addresses are kept for one day at most.
    this.sql.exec("delete from senders");
  }

  texts(): Record<Lang, Changes> {
    const rows = this.sql.exec<{ lang: string; changes: string }>("select lang, changes from site_texts").toArray();
    return { pt: {}, en: {}, ...Object.fromEntries(rows.map((row) => [row.lang, JSON.parse(row.changes)])) };
  }

  mergeTexts(lang: Lang, edits: Changes) {
    const changes = mergeChanges(this.texts()[lang], edits);
    this.sql.exec("insert or replace into site_texts (lang, changes) values (?, ?)", lang, JSON.stringify(changes));
  }

  private setting(key: string): string | undefined {
    return this.sql.exec<{ value: string }>("select value from settings where key = ?", key).toArray()[0]?.value;
  }

  private saveSetting(key: string, value: string) {
    this.sql.exec("insert or replace into settings (key, value) values (?, ?)", key, value);
  }

  /** Where the chat is saved. A new bot has another number, so it has to be started again. */
  private chatKey = (token: string) => `telegram chat of bot ${token.split(":")[0]}`;

  /** What is set up. While Telegram waits for Start, this is also what finds the chat. */
  async notices(): Promise<Notices> {
    const { EMAIL, NOTICE_EMAIL, TELEGRAM_TOKEN: token } = this.env;
    const email = EMAIL && NOTICE_EMAIL ? "on" : "off";
    if (!token) return { email, telegram: "off" };
    if (this.setting(this.chatKey(token))) return { email, telegram: "on" };
    const code = this.setting("telegram code") ?? crypto.randomUUID();
    this.saveSetting("telegram code", code);
    try {
      const chat = await chatThatStarted(token, code);
      if (!chat) return { email, telegram: "start", link: `https://t.me/${await botName(token)}?start=${code}` };
      this.saveSetting(this.chatKey(token), chat);
      return { email, telegram: "on" };
    } catch (error) {
      console.error("Telegram bot not reached", (error as Error).message);
      return { email, telegram: "wrong token" };
    }
  }

  /** Tells the team that an enquiry arrived. If one notice fails, the other is still sent, and the enquiry is already saved. */
  async sendNotices(kind: NoticeKind = "enquiry"): Promise<NoticeResult> {
    const { EMAIL, NOTICE_EMAIL, TELEGRAM_TOKEN: token } = this.env;
    const chat = token && this.setting(this.chatKey(token));
    const attempt = async (name: string, send: () => Promise<unknown>) => {
      try {
        await send();
        return "sent";
      } catch (error) {
        const { code, message } = error as Error & { code?: string };
        console.error(`Notice by ${name} not sent`, code, message);
        return code ?? message;
      }
    };
    const [email, telegram] = await Promise.all([
      EMAIL && NOTICE_EMAIL ? attempt("email", () => sendEmail(this.env, kind)) : "off",
      token && chat ? attempt("Telegram", () => sendTelegram(token, chat, kind)) : "off",
    ]);
    return { email, telegram };
  }
}

export interface StoreEnv {
  STORE: DurableObjectNamespace<Store>;
}

/** Everything is kept in the European Union. The place can't be changed later without moving the data. */
export const store = (env: StoreEnv) => env.STORE.jurisdiction("eu").getByName("uxora");
