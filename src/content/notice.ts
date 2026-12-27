/** How the team learns that an enquiry arrived. Used by the Workers and by the admin page. */
export interface Notices {
  email: "on" | "off";
  /** "start" means that the bot is known, but the person hasn't pressed Start in it yet. */
  telegram: "on" | "off" | "start" | "wrong token";
  /** Opens the bot in Telegram, for "start". */
  link?: string;
}

/** "sent", "off" or the reason why it failed. */
export type NoticeResult = Record<"email" | "telegram", string>;
