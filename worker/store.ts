import { DurableObject } from "cloudflare:workers";
import type { Changes } from "../src/content/changes";
import type { Enquiry, NewEnquiry } from "../src/content/enquiry";
import type { Lang } from "../src/content/texts";

/** The privacy page promises 12 months. */
const KEEP = "-12 months";
/** A program that floods the form is stopped here. Visitors are then pointed to WhatsApp. */
const MOST_PER_HOUR = 30;

/**
 * The enquiries and the texts changed in the admin page, in a small database of its own inside Cloudflare.
 * The site and the admin page use the same one. Only the admin page may call the methods that read or change enquiries.
 */
export class Store extends DurableObject {
  private sql = this.ctx.storage.sql;

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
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
    `);
  }

  /** False when too many arrived in the last hour. */
  addEnquiry({ name, email, phone, message, lang }: NewEnquiry): boolean {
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
  }

  texts(): Record<Lang, Changes> {
    const rows = this.sql.exec<{ lang: string; changes: string }>("select lang, changes from site_texts").toArray();
    return { pt: {}, en: {}, ...Object.fromEntries(rows.map((row) => [row.lang, JSON.parse(row.changes)])) };
  }

  saveTexts(lang: Lang, changes: Changes) {
    this.sql.exec("insert or replace into site_texts (lang, changes) values (?, ?)", lang, JSON.stringify(changes));
  }
}

export interface StoreEnv {
  STORE: DurableObjectNamespace<Store>;
}

/** Everything is kept in the European Union. The place can't be changed later without moving the data. */
export const store = (env: StoreEnv) => env.STORE.jurisdiction("eu").getByName("uxora");
