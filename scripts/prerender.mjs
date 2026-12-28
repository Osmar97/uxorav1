/**
 * Writes each page as finished HTML, so the text is readable before any script runs.
 * With PREVIEW=1 it writes flat files with relative links, which open from any folder.
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const ssr = path.resolve("dist-ssr");
const preview = process.env.PREVIEW === "1";
const { pages, render, renderTemplates, site } = await import(path.join(ssr, "entry-server.js"));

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

/** The whole document around the body of a page. */
function finish(page, body) {
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}">`,
    page.home ? handwriting + text : text,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="${page.lang === "pt" ? "pt_PT" : "en_GB"}">`,
    `<meta property="og:site_name" content="UXORA">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.share ?? page.description)}">`,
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

  let html = template.replace('lang="pt-PT"', `lang="${locale[page.lang]}"`).replace("<!--head-->", () => head.join("\n    ")).replace("<!--app-->", () => body);
  // Only the homepages need the script.
  if (!page.home) html = html.replace(/\s*<script type="module"[^>]*><\/script>/, "");

  if (!preview) return html.replace(/(href|src)="\.\//g, '$1="/');
  return html
    .replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (link, target, hash = "") =>
      pages.some((p) => p.path === target) ? `href="${target === page.path && hash ? hash : flat(target) + hash}"` : link,
    )
    .replace(/(href|src)="\/(?=\w)/g, '$1="./')
    .replace(/srcset="[^"]*"/gi, (sizes) => sizes.replace(/\/fotos\//g, "./fotos/"));
}

for (const page of pages) {
  const file = preview ? flat(page.path) : page.path.endsWith("/") ? `${page.path}index.html` : page.path;
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), finish(page, render(page)));
}
if (process.env.VITE_CLOUDFLARE === "1") {
  const templates = {};
  renderTemplates((page, body) => {
    if (page.versions) templates[page.path] = { lang: page.lang, html: finish(page, body) };
  });
  await mkdir("dist-worker", { recursive: true });
  await writeFile("dist-worker/templates.json", JSON.stringify(templates));
}
await rm(ssr, { recursive: true, force: true });
console.log(`Wrote ${pages.length} pages${preview ? " for preview" : ""}.`);
