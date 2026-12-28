/** The public site on Cloudflare: the finished pages, the texts changed in the admin page and the contact form. */
import templates from "../dist-worker/templates.json";
import { fillTemplate, withChanges } from "../src/content/changes";
import { readEnquiry } from "../src/content/enquiry";
import { texts, type Lang } from "../src/content/texts";
import { store, type StoreEnv } from "./store";

export { Store } from "./store";

interface Env extends StoreEnv {
  ASSETS: Fetcher;
}
const LONGEST = 20_000;
/** The first address in wrangler.jsonc. Visitors who come with www or without https are sent to it. */
const HOME = "https://uxora.pt";

/** The visitor's address. For IPv6 only the first half, because one connection has all the addresses that start with it. */
function senderOf(request: Request) {
  const address = request.headers.get("CF-Connecting-IP") ?? "";
  return address.includes(":") ? address.split("::")[0].split(":").slice(0, 4).join(":") : address;
}

async function addEnquiry(request: Request, env: Env, ctx: ExecutionContext) {
  const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403);
  const body = await request.text();
  if (body.length > LONGEST) return reply(413);
  let enquiry = null;
  try {
    enquiry = readEnquiry(JSON.parse(body));
  } catch {
    // Not JSON: refused below.
  }
  if (!enquiry) return reply(400);
  const data = store(env);
  if (!(await data.addEnquiry(enquiry, senderOf(request)))) return reply(429);
  // The visitor doesn't wait for the notices.
  ctx.waitUntil(data.sendNotices());
  return reply(201);
}

/** The page with the changed texts, or null when nothing was changed. */
async function changedPage(address: string, env: Env) {
  const page = (templates as Record<string, { lang: Lang; html: string }>)[address];
  if (!page) return null;
  const changes = (await store(env).texts())[page.lang];
  return Object.keys(changes).length ? fillTemplate(page.html, withChanges(texts[page.lang], changes)) : null;
}

export default {
  async fetch(request, env, ctx) {
    const { hostname, origin, pathname, search } = new URL(request.url);
    if (origin !== HOME && `https://${hostname.replace(/^www\./, "")}` === HOME) {
      return Response.redirect(HOME + pathname + search, 301);
    }
    if (pathname === "/api/enquiries") return addEnquiry(request, env, ctx);

    if (request.method === "GET") {
      try {
        const html = await changedPage(pathname, env);
        if (html) {
          // The finished page only lends its headers.
          const { headers } = await env.ASSETS.fetch(new URL(request.url));
          const changed = new Headers(headers);
          changed.delete("ETag");
          changed.delete("Content-Length");
          return new Response(html, { headers: changed });
        }
      } catch (error) {
        // Without the database the site still works, with the texts it was built with.
        console.error("Changed texts not loaded", error);
      }
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
