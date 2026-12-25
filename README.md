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
- `src/components/ContactForm.tsx` and `src/contact.ts`: the contact form. It stays off the site until `src/content/database.ts` is filled in.
- `src/admin/`: the admin page (enquiries and texts), at `/admin/` once there is a database. `store.ts` talks to the database, or keeps invented enquiries in memory in the preview.
- `src/content/changes.ts`: how texts changed in the admin page replace the ones in the code.
- `database/setup.sql`: the tables and access rules of the database.
- `src/components/Story.tsx` and `src/story.ts`: the opening, where a drawn phone becomes a real site as the page scrolls. Without JavaScript, or when the visitor prefers less motion, it is a plain section with the finished phone.
- `public/fotos/`: photographs under CC BY 2.0 and their pencil versions. The credits in `src/content/site.ts` appear on the legal page and must stay there.
- `tailwind.config.ts` and `src/index.css`: colours and type.
- `vercel.json` and `public/_headers`: the same security headers, for Vercel and for Cloudflare. Change both.
- `supabase/`: functions and database rules of the 2025 site, not of the current database. The current site does not use them. Do not reuse them without the fixes in the security audit.

## Database

The form and the admin page use a new Supabase project in the company's own account, never the one from 2025.

1. Create the project in an EU region. In Authentication, add one user (the administrator) and turn off new sign-ups.
2. Run `database/setup.sql` once in the SQL Editor.
3. Put the project address and the publishable key in `src/content/database.ts`, and add `connect-src` with the same address to `vercel.json` and `public/_headers`. The build stops if this is missing.
4. To show changed texts without a new push, create a deploy hook for `main` at the host and save its address with the `insert` at the end of `setup.sql`. The address works like a password, so keep it out of the code.

If the database can't be reached during a build, the build stops and the last version stays online. If it can't be reached by a visitor, the form says so and points to WhatsApp. Free Supabase projects pause after about a week without activity.

## Addresses

The site is live at `https://uxorav1.vercel.app`, a temporary address. Vercel publishes every push to `main`, and search engines are told not to list the site there. To go back to an earlier version, revert the commit on `main`.

The final address is `https://uxora.pt`, registered at dominios.pt. To move there:

1. In `src/content/site.ts`, fill in every `null`, set `mailbox.works` to `true` once geral@uxora.pt receives email, set `url` to `https://uxora.pt` and `launched` to `true`. The form needs the steps in "Database".
2. `npm run build && npm run check:launch` must pass.
3. Connect the domain to the host. Vercel's free plan does not allow commercial use, so the proposed host is Cloudflare's free plan. It needs the domain's name servers to point to Cloudflare, because the site uses the address without `www`. At dominios.pt they are under Domínios, Gerir domínio, Gestão de Nameservers. If DNSSEC is on there, turn it off first. The mailbox is at dominios.pt, so copy its DNS records to Cloudflare first, as "DNS only". Otherwise email stops arriving.
4. Redirect `www.uxora.pt` and `uxorav1.vercel.app` to `https://uxora.pt`.
5. Check on the real address: the pages in both languages, a wrong address (it must show the 404 page), the headers, the link preview, and that email still arrives.
