# UXORA website

One Portuguese page and two legal pages. React, TypeScript, Vite and Tailwind, written out as finished HTML at build time. Only the opening of the homepage uses JavaScript in the browser (about 3 KB, no React). There is no form, database or cookie.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs what the site needs |
| `npm run dev` | Starts Vite. The pages are written at build time, so use `npm run build` and `npm run preview` to see them |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run build:preview` | Same, with relative links that open from any folder |
| `npm run check:launch` | After a build, lists everything still missing before the final address |
| `npm run typecheck`, `npm run lint` | Code checks |

## Where things are

- `src/content/site.ts`: company details, contacts, team, services and example figures. The pages leave out a `null` value and say that details are missing.
- `src/pages/`: the pages. `src/components/InvoiceExample.tsx`: the invoice lines.
- `src/components/Story.tsx` and `src/story.ts`: the opening, where a drawn phone becomes a real site as the page scrolls. Without JavaScript, or when the visitor prefers less motion, it is a plain section with the finished phone.
- `public/fotos/`: photographs under CC BY 2.0 and their pencil versions. The credits in `src/content/site.ts` appear on the legal page and must stay there.
- `tailwind.config.ts` and `src/index.css`: colours and type.
- `vercel.json` and `public/_headers`: the same security headers, for Vercel and for Cloudflare. Change both.
- `supabase/`: functions and database rules of the 2025 site. The current site does not use them. Do not reuse them without the fixes in the security audit.

## Addresses

The site is live at `https://uxorav1.vercel.app`, a temporary address. Vercel publishes every push to `main`, and search engines are told not to list the site there. To go back to an earlier version, revert the commit on `main`.

The final address is `https://uxora.pt`, registered at dominios.pt. To move there:

1. In `src/content/site.ts`, fill in every `null`, add the email provider to `privacy.providers`, set `url` to `https://uxora.pt` and `launched` to `true`. `reportPath` can stay `null`: the site then has no link to the demonstration report.
2. `npm run build && npm run check:launch` must pass.
3. Connect the domain to the host. Vercel's free plan does not allow commercial use, so the proposed host is Cloudflare's free plan. It needs the domain's name servers to point to Cloudflare, because the site uses the address without `www`. At dominios.pt they are under Domínios, Gerir domínio, Gestão de Nameservers. If DNSSEC is on there, turn it off first. The mailbox is at dominios.pt, so copy its DNS records to Cloudflare first, as "DNS only". Otherwise email stops arriving.
4. Redirect `www.uxora.pt` and `uxorav1.vercel.app` to `https://uxora.pt`.
5. Check on the real address: the three pages, a wrong address (it must show the 404 page), the headers, the link preview, and that email still arrives.
