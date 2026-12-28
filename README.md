# UXORA

**Websites, E-commerce & Digital Business Solutions**

UXORA is a digital services company. We create, improve and maintain websites, online stores and booking systems for small and medium-sized businesses in Portugal.

Our mission is to help those businesses grow through technology, without unnecessary technical complexity.

[uxora.pt](https://uxora.pt) (Português) · [uxora.pt/en](https://uxora.pt/en/) (English)

## What we do

- **Website development and redesign:** clear, fast websites that are easy to use on a phone, from a landing page to a full company site.
- **E-commerce and online stores:** a catalogue, basket and online payments, simple to buy from and to manage.
- **Online bookings and reservations:** customers choose the service, day and time without needing to call.
- **Essential integrations:** forms, payments, maps, email, shipping and other services, as part of a website, store or booking project.
- **Website care (optional):** monthly checks, updates, backups and small changes after launch.

## How we work

1. **Talk:** we learn about the business, its customers and the goal.
2. **Propose:** the client receives the scope, timing and price in writing.
3. **Design:** we show the direction before building.
4. **Build and test:** the client tries everything in a private version, on phone and computer.
5. **Launch and support:** we hand over access, explain how it works and fix faults for 30 days.

When an existing platform solves the problem well, we use it. The domain, hosting and accounts belong to the client.

To talk about a project, use the [contact form](https://uxora.pt/en/#contacto).

## About this repository

This is the code of the UXORA website: a homepage and two legal pages, in Portuguese (`/`) and English (`/en/`). React, TypeScript, Vite and Tailwind, written out as finished HTML at build time. Only the opening, the phone menu and the contact form of the homepage use JavaScript in the browser (about 6 KB, no React). There are no cookies.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Installs what the site needs |
| `npm run dev` | Starts Vite. The pages are written at build time, so use `npm run build` and `npm run preview` to see them |
| `npm run build` | Writes the finished site to `dist/` |
| `npm run build:preview` | A private version that opens from any folder. It also shows the contact form and the admin page (`admin.html`), with nothing sent or saved |
| `npm run build:cloudflare` | The site for Cloudflare, with the contact form. `wrangler deploy` runs it by itself |
| `npm run build:admin` | The admin page for Cloudflare. `wrangler deploy -c wrangler.admin.jsonc` runs it by itself |
| `npm run check:launch` | After a build, lists everything still missing before the final address |
| `npm run check` | Type check and tests. Both Cloudflare builds run it first, so a failure stops the deploy |
| `npm run lint` | Code style |

## Where things are

- `src/content/texts.ts`: every text of the homepage, in both languages. `src/content/legal.ts`: the legal pages.
- `src/content/site.ts`: facts, not texts: company details, contacts, team and photographs. The pages leave out what is missing.
- `src/content/paths.ts`: the address of each page in each language.
- `src/pages/`: the pages.
- `src/components/ContactForm.tsx` and `src/contact.ts`: the contact form. It is only in the Cloudflare build and in the preview.
- `src/admin/`: the admin page (enquiries, texts and notices). `store.ts` talks to `worker/admin.ts`, or keeps invented enquiries in memory in the preview.
- `src/content/changes.ts`: how texts changed in the admin page replace the ones in the code.
- `worker/`: what runs on Cloudflare. `site.ts` serves the site and receives enquiries, `admin.ts` serves the admin page, `store.ts` is the database, `notice.ts` sends the notices and `email.ts` has their words and the look of the email.
- `wrangler.jsonc` and `wrangler.admin.jsonc`: the settings of those two Workers.
- `src/components/Story.tsx` and `src/story.ts`: the opening, where a drawn phone becomes a real site as the page scrolls. Without JavaScript, or when the visitor prefers less motion, it is a plain section with the finished phone.
- `public/fotos/`: photographs under CC BY 2.0 and their pencil versions. The credits in `src/content/site.ts` appear on the legal page and must stay there.
- `public/projetos/`: pictures of the projects shown on the homepage, listed in `src/content/site.ts`.
- `tailwind.config.ts` and `src/index.css`: colours and type.
- `public/_headers`: the security headers. `vercel.json` only sends visitors of the old address to `https://uxora.pt`.
- `tests/`: checks of the rules that are easy to break: enquiries, changed texts and WhatsApp numbers.

## Cloudflare: form and admin page

Two Workers come from this repository:

- `uxorav1` is the public site. It keeps enquiries and changed texts in a Durable Object, a small database that Cloudflare creates with the first deploy and stores in the European Union.
- `uxora-admin` is the admin page. It has no password of its own: Cloudflare Access must protect the whole Worker. Until Access is on, it answers 403 to everyone.

To set them up, in this order:

1. In Cloudflare, turn on Zero Trust with the free plan.
2. In Workers & Pages, create an application from this repository, named `uxorav1`. Keep the commands it suggests.
3. Create a second one from the same repository, named `uxora-admin`, with the deploy command `npx wrangler deploy -c wrangler.admin.jsonc`.
4. In `uxora-admin`, open the Security tab, press Enable access, protect all traffic and allow only the administrator's email address or the members of the Cloudflare account.

After that, every push to `main` updates both. Good to know:

- Changed texts show on the site at once, without a new deploy. A text that is changed or moved in the code later replaces the one from the admin page. Texts saved before 28 December 2026 stay as they are until they are saved again.
- If the database fails, the site shows the texts from the code, and the form says it failed and points to WhatsApp.
- The form accepts at most 30 enquiries an hour, and 5 from the same address. Enquiries are deleted after 12 months, every night.
- On the free plan, Cloudflare counts 100,000 requests a day for each kind of use and stops answering above that until midnight UTC.
- Never rename or remove the `Store` class or its migration. Cloudflare would delete the enquiries.
- `wrangler dev` needs `.jurisdiction("eu")` taken out of `worker/store.ts` while testing, because the local version doesn't support it. Also take out `routes` in `wrangler.jsonc`, or every page is sent to the real address.

### Notices of new enquiries

The site can tell the team by email and by Telegram that an enquiry arrived. The notice has no visitor details, only a link to the admin page. Each one is off until its secret exists. The state and a test button are in the admin page, under Avisos.

- Email: in Cloudflare, under Compute, Email Service, onboard `uxora.pt` for Email Sending and add the receiving address as a verified destination address. Then add that address to the `uxorav1` Worker as the secret `NOTICE_EMAIL`. Do not turn on Email Routing for the domain: it takes over the incoming mail.
- Telegram: create a bot with @BotFather and add its token to the `uxorav1` Worker as the secret `TELEGRAM_TOKEN`. Then open the bot from the link in Avisos and press Start. Only the account that used that link receives the notices.
- Email Sending creates a DMARC record that rejects mail without a valid signature. Before the mailbox geral@uxora.pt sends mail from another provider, set up its SPF and DKIM records.

## Addresses

The site is live at `https://uxora.pt`, on the `uxorav1` Worker. Every push to `main` changes it. To go back to an earlier version, revert the commit on `main`. Search engines are told not to list it yet.

- `wrangler.jsonc` connects `uxora.pt` and `www.uxora.pt`. Cloudflare then creates their DNS records and certificates by itself. `worker/site.ts` sends `www` and plain `http` to `https://uxora.pt`.
- The domain is registered at dominios.pt and uses Cloudflare's name servers, which are set there under Domínios, Gerir domínio, Gestão de Nameservers. All other DNS records are kept in Cloudflare.
- `uxorav1.vercel.app` is the first address, from before the move. Vercel now only sends its visitors to the same page on `https://uxora.pt` (`redirects` in `vercel.json`).

Still to do:

1. Create the mailbox geral@uxora.pt, add its DNS records in Cloudflare as "DNS only", and test that email arrives and leaves. Then set `mailbox.works` to `true` in `src/content/site.ts`.
2. Set `launched` to `true` there, so that search engines can list the site.
3. `npm run build:cloudflare && npm run check:launch` must pass.
