# UXORA website

A homepage and two legal pages, in Portuguese (`/`) and English (`/en/`). React, TypeScript, Vite and Tailwind, written out as finished HTML at build time. Only the opening and the contact form of the homepage use JavaScript in the browser (about 5 KB, no React). There are no cookies.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs what the site needs |
| `npm run dev` | Starts Vite. The pages are written at build time, so use `npm run build` and `npm run preview` to see them |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run build:preview` | A private version that opens from any folder. It also shows the contact form, the email address and the admin page (`admin.html`), with nothing sent or saved |
| `npm run build:cloudflare` | The site for Cloudflare, with the contact form. `wrangler deploy` runs it by itself |
| `npm run build:admin` | The admin page for Cloudflare. `wrangler deploy -c wrangler.admin.jsonc` runs it by itself |
| `npm run check:launch` | After a build, lists everything still missing before the final address |
| `npm run typecheck`, `npm run lint` | Code checks |

## Where things are

- `src/content/texts.ts`: every text of the homepage, in both languages. `src/content/legal.ts`: the legal pages.
- `src/content/site.ts`: facts, not texts: company details, contacts, team and photographs. The pages leave out what is missing.
- `src/content/paths.ts`: the address of each page in each language.
- `src/pages/`: the pages.
- `src/components/ContactForm.tsx` and `src/contact.ts`: the contact form. It is only in the Cloudflare build and in the preview.
- `src/admin/`: the admin page (enquiries and texts). `store.ts` talks to `worker/admin.ts`, or keeps invented enquiries in memory in the preview.
- `src/content/changes.ts`: how texts changed in the admin page replace the ones in the code.
- `worker/`: what runs on Cloudflare. `site.ts` serves the site and receives enquiries, `admin.ts` serves the admin page, `store.ts` is the database.
- `wrangler.jsonc` and `wrangler.admin.jsonc`: the settings of those two Workers.
- `src/components/Story.tsx` and `src/story.ts`: the opening, where a drawn phone becomes a real site as the page scrolls. Without JavaScript, or when the visitor prefers less motion, it is a plain section with the finished phone.
- `public/fotos/`: photographs under CC BY 2.0 and their pencil versions. The credits in `src/content/site.ts` appear on the legal page and must stay there.
- `tailwind.config.ts` and `src/index.css`: colours and type.
- `vercel.json` and `public/_headers`: the security headers, for Vercel and for Cloudflare. Change both. Only Cloudflare's has `connect-src 'self'`, which the form needs.
- `supabase/`: functions and database rules of the 2025 site. The current site does not use them. Do not reuse them without the fixes in the security audit.

## Cloudflare: form and admin page

Two Workers come from this repository:

- `uxora` is the public site. It keeps enquiries and changed texts in a Durable Object, a small database that Cloudflare creates with the first deploy and stores in the European Union.
- `uxora-admin` is the admin page. It has no password of its own: Cloudflare Access must protect the whole Worker. Until Access is on, it answers 403 to everyone.

To set them up, in this order:

1. In Cloudflare, turn on Zero Trust with the free plan.
2. In Workers & Pages, create an application from this repository, named `uxora`. Keep the deploy command `npx wrangler deploy` and leave the build command empty.
3. Create a second one from the same repository, named `uxora-admin`, with the deploy command `npx wrangler deploy -c wrangler.admin.jsonc`.
4. In `uxora-admin`, open the Access tab, protect all traffic and allow only the administrator's email address or the members of the Cloudflare account.

After that, every push to `main` updates both. Good to know:

- Changed texts show on the site at once, without a new deploy. A text that is changed in the code later stays as the admin page has it, until it is changed there too.
- If the database fails, the site shows the texts from the code, and the form says it failed and points to WhatsApp.
- The form accepts at most 30 enquiries an hour. Enquiries are deleted after 12 months, every night.
- On the free plan, Cloudflare counts 100,000 requests a day for each kind of use and stops answering above that until midnight UTC.
- Never rename or remove the `Store` class or its migration. Cloudflare would delete the enquiries.
- `wrangler dev` needs `.jurisdiction("eu")` taken out of `worker/store.ts` while testing, because the local version doesn't support it.

The Vercel copy has no form, no admin page and none of the changed texts.

## Addresses

The site is live at `https://uxorav1.vercel.app`, a temporary address. Vercel publishes every push to `main`, and search engines are told not to list the site there. To go back to an earlier version, revert the commit on `main`.

The final address is `https://uxora.pt`, registered at dominios.pt. To move there:

1. In `src/content/site.ts`, fill in every `null`, set `mailbox.works` to `true` once geral@uxora.pt receives email, set `url` to `https://uxora.pt` and `launched` to `true`. 
2. `npm run build && npm run check:launch` must pass.
3. Connect the domain to the host. Vercel's free plan does not allow commercial use, so the proposed host is Cloudflare's free plan, on the `uxora` Worker. It needs the domain's name servers to point to Cloudflare, because the site uses the address without `www`. At dominios.pt they are under Domínios, Gerir domínio, Gestão de Nameservers. If DNSSEC is on there, turn it off first. The mailbox is at dominios.pt, so copy its DNS records to Cloudflare first, as "DNS only". Otherwise email stops arriving.
4. Redirect `www.uxora.pt` and `uxorav1.vercel.app` to `https://uxora.pt`.
5. Check on the real address: the pages in both languages, a wrong address (it must show the 404 page), the headers, the link preview, and that email still arrives.
