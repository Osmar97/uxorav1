/** Sends the notices. They never carry anything about the visitor: that stays in the admin page. */
export interface NoticeEnv {
  /** Cloudflare Email Sending. The test copies of branches don't have it. */
  EMAIL?: SendEmail;
  /** Both are secrets of the `uxorav1` Worker, set in the Cloudflare dashboard. A notice without its secret is off. */
  NOTICE_EMAIL?: string;
  TELEGRAM_TOKEN?: string;
}

const ADMIN = "https://uxora-admin.wt6d46fdmf.workers.dev/";

export async function sendEmail(env: NoticeEnv, title: string) {
  await env.EMAIL!.send({
    from: { email: "avisos@uxora.pt", name: "Site UXORA" },
    to: env.NOTICE_EMAIL!,
    subject: title,
    text: `${title}.\n\nVeja na página de administração:\n${ADMIN}\n`,
  });
}

/** Calls the Telegram Bot API. The address has the token in it, so it must never be written in a log or an error. */
async function telegram<T>(token: string, method: string, body: object = {}): Promise<T> {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const answer = await response.json<{ ok: boolean; result: T; description?: string }>();
  if (!answer.ok) throw new Error(answer.description ?? `Telegram answered ${response.status}`);
  return answer.result;
}

export const sendTelegram = (token: string, chat: string, title: string) =>
  telegram(token, "sendMessage", { chat_id: chat, text: `${title}.\n${ADMIN}`, link_preview_options: { is_disabled: true } });

export const botName = async (token: string) => (await telegram<{ username: string }>(token, "getMe")).username;

/** The private chat where someone pressed Start in the link with this code, or null. Nobody else can receive the notices. */
export async function chatThatStarted(token: string, code: string) {
  const updates = await telegram<{ message?: { text?: string; chat: { id: number; type: string } } }[]>(token, "getUpdates", {
    allowed_updates: ["message"],
  });
  const found = updates.find(({ message }) => message?.chat.type === "private" && message.text === `/start ${code}`);
  return found ? String(found.message!.chat.id) : null;
}
