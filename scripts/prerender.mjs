/**
 * Writes each page as finished HTML, so the text is readable before any script runs.
 * With PREVIEW=1 it writes flat files with relative links, which open from any folder.
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const ssr = path.resolve("dist-ssr");
const preview = process.env.PREVIEW === "1";
const { database, loadSavedTexts, pages: listPages, render, site } = await import(path.join(ssr, "entry-server.js"));
if (!preview) await loadSavedTexts();
const pages = listPages();

const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const template = await readFile(path.join(dist, "index.html"), "utf8");
const assets = await readdir(path.join(dist, "assets"));
const font = (pattern) => {
  const file = assets.find((f) => pattern.test(f));
  if (!file) throw new Error(`Font file not found in dist/assets: ${pattern}`);
  return `<link rel="preload" href="./assets/${file}" as="font" type="font/woff2" crossorigin>`;
};
const text = font(/^schibsted-grotesk-latin-wght-normal.*\.woff2$/);
// The homepages open with a handwritten heading.
const handwriting = font(/^shantell-sans-latin-500-normal.*\.woff2$/);

/** The file name of a page in the preview: "/en/legal/" is "en-legal.html". */
const flat = (address) => `${address.replace(/^\/|\/$|\.html$/g, "").replace(/\//g, "-") || "index"}.html`;
const locale = { pt: "pt-PT", en: "en" };

for (const page of pages) {
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}">`,
    page.home ? handwriting + text : text,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="${page.lang === "pt" ? "pt_PT" : "en_GB"}">`,
    `<meta property="og:site_name" content="UXORA">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.description)}">`,
  ];
  if (site.url) {
    head.push(
      `<link rel="canonical" href="${site.url}${page.path}">`,
      `<meta property="og:url" content="${site.url}${page.path}">`,
      `<meta property="og:image" content="${site.url}/og${page.lang === "en" ? "-en" : ""}.png">`,
      `<meta name="twitter:card" content="summary_large_image">`,
    );
  }
  if (site.url && page.versions) {
    for (const [lang, address] of Object.entries(page.versions)) {
      head.push(`<link rel="alternate" hreflang="${locale[lang]}" href="${site.url}${address}">`);
    }
  }
  if (!site.launched || page.path === "/404.html") head.push(`<meta name="robots" content="noindex">`);

  let html = template.replace('lang="pt-PT"', `lang="${locale[page.lang]}"`).replace("<!--head-->", () => head.join("\n    ")).replace("<!--app-->", () => render(page));
  // Only the homepages need the script.
  if (!page.home) html = html.replace(/\s*<script type="module"[^>]*><\/script>/, "");

  let file = page.path.endsWith("/") ? `${page.path}index.html` : page.path;
  if (preview) {
    file = flat(page.path);
    html = html
      .replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (link, target, hash = "") =>
        pages.some((p) => p.path === target) ? `href="${target === page.path && hash ? hash : flat(target) + hash}"` : link,
      )
      .replace(/(href|src)="\/(?=\w)/g, '$1="./');
  } else {
    html = html.replace(/(href|src)="\.\//g, '$1="/');
  }
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), html);
}
if (database.url && !preview) {
  for (const file of ["vercel.json", "public/_headers"]) {
    if (!(await readFile(file, "utf8")).includes(`connect-src ${database.url}`)) throw new Error(`Add "connect-src ${database.url}" to ${file}`);
  }
  // The admin page is an app, not a finished page. It moves to /admin/, and nothing on the site links to it.
  await mkdir(path.join(dist, "admin"), { recursive: true });
  await writeFile(path.join(dist, "admin/index.html"), (await readFile(path.join(dist, "admin.html"), "utf8")).replace(/(href|src)="\.\//g, '$1="/'));
  await rm(path.join(dist, "admin.html"));
}
await rm(ssr, { recursive: true, force: true });
console.log(`Wrote ${pages.length} pages${preview ? " for preview" : ""}.`);
