/**
 * The admin page. Cloudflare Access asks for the sign-in before a request gets here.
 * `ctx.access` only exists after that sign-in, so while Access is off nobody gets in.
 */
import files from "../dist-worker/admin.json";
import { readChanges } from "../src/content/changes";
import { texts } from "../src/content/texts";
import { store, type StoreEnv } from "./store";

const headers = {
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
};
const reply = (status: number, message: string | null = null) => new Response(message, { status, headers });
const json = (value: unknown) => Response.json(value, { headers });

async function api(request: Request, env: StoreEnv, [kind, id]: string[]): Promise<Response> {
  const data = store(env);
  const action = `${request.method} ${kind}${id ? "/" : ""}`;
  if (action === "GET enquiries") return json(await data.enquiries());
  if (action === "GET texts") return json(await data.texts());
  if (action === "GET notices") return json(await data.notices());

  // Another site can't make a signed-in browser change anything.
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403);
  if (action === "DELETE enquiries/") {
    await data.removeEnquiry(id);
    return reply(204);
  }
  if (action === "POST notices") return json(await data.sendNotices("Aviso de teste do site uxora.pt"));
  const body: unknown = await request.json().catch(() => null);
  if (action === "PATCH enquiries/") {
    const answered = (body as { answered?: unknown } | null)?.answered;
    if (typeof answered !== "boolean") return reply(400);
    await data.setAnswered(id, answered);
    return reply(204);
  }
  if (action === "PUT texts/" && (id === "pt" || id === "en")) {
    const changes = readChanges(texts[id], body);
    if (!changes) return reply(400);
    await data.saveTexts(id, changes);
    return reply(204);
  }
  return reply(404);
}

export default {
  async fetch(request, env, ctx) {
    if (!ctx.access) return reply(403, "Esta página está fechada. Ligue o Cloudflare Access para poder entrar.");

    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/api/")) return api(request, env, pathname.slice(5).split("/"));

    const file = (files as Record<string, { type: string; body: string }>)[pathname];
    if (!file || request.method !== "GET") return reply(404);
    return new Response(Uint8Array.from(atob(file.body), (c) => c.charCodeAt(0)), { headers: { ...headers, "Content-Type": file.type } });
  },

  async scheduled(_, env) {
    await store(env).removeOldEnquiries();
  },
} satisfies ExportedHandler<StoreEnv>;
