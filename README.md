# UXORA website

A homepage and two legal pages, in Portuguese (`/`) and English (`/en/`). React, TypeScript, Vite and Tailwind, written out as finished HTML at build time. Only the opening and the contact form of the homepage use JavaScript in the browser (about 5 KB, no React). There are no cookies.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs what the site needs |
| `npm run dev` | Starts Vite. The pages are written at build time, so use `npm run build` and `npm run preview` to see them |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run build:preview` | A private version that opens from any folder. It also shows the contact form, the email address and the admin page (`admin.html`), with nothing sent or saved |
| `npm run check:launch` | After a build, lists everything still missing before the final address |
| `npm run typecheck`, `npm run lint` | Code checks |

## Where things are

- `src/content/texts.ts`: every text of the homepage, in both languages. `src/content/legal.ts`: the legal pages.
- `src/content/site.ts`: facts, not texts: company details, contacts, team and photographs. The pages leave out what is missing.
- `src/content/paths.ts`: the address of each page in each language.
- `src/pages/`: the pages.
- `src/components/ContactForm.tsx` and `src/contact.ts`: the contact form. It stays off the site until `enquiries` in `src/content/site.ts` has the address and public key of a Supabase project.
- `src/admin/`: the admin page (enquiries and texts). `store.ts` keeps everything in memory, so the page is only built for the preview. It needs a sign-in and a database before it can go on the site.
- `src/components/Story.tsx` and `src/story.ts`: the opening, where a drawn phone becomes a real site as the page scrolls. Without JavaScript, or when the visitor prefers less motion, it is a plain section with the finished phone.
- `public/fotos/`: photographs under CC BY 2.0 and their pencil versions. The credits in `src/content/site.ts` appear on the legal page and must stay there.
- `tailwind.config.ts` and `src/index.css`: colours and type.
- `vercel.json` and `public/_headers`: the same security headers, for Vercel and for Cloudflare. Change both.
- `supabase/`: functions and database rules of the 2025 site. The current site does not use them. Do not reuse them without the fixes in the security audit.

## Addresses

The site is live at `https://uxorav1.vercel.app`, a temporary address. Vercel publishes every push to `main`, and search engines are told not to list the site there. To go back to an earlier version, revert the commit on `main`.

The final address is `https://uxora.pt`, registered at dominios.pt. To move there:

1. In `src/content/site.ts`, fill in every `null`, set `mailbox.works` to `true` once geral@uxora.pt receives email, set `url` to `https://uxora.pt` and `launched` to `true`. With the form on, add the Supabase address to `connect-src` in both header files.
2. `npm run build && npm run check:launch` must pass.
3. Connect the domain to the host. Vercel's free plan does not allow commercial use, so the proposed host is Cloudflare's free plan. It needs the domain's name servers to point to Cloudflare, because the site uses the address without `www`. At dominios.pt they are under Domínios, Gerir domínio, Gestão de Nameservers. If DNSSEC is on there, turn it off first. The mailbox is at dominios.pt, so copy its DNS records to Cloudflare first, as "DNS only". Otherwise email stops arriving.
4. Redirect `www.uxora.pt` and `uxorav1.vercel.app` to `https://uxora.pt`.
5. Check on the real address: the pages in both languages, a wrong address (it must show the 404 page), the headers, the link preview, and that email still arrives.
