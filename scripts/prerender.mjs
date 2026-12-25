/**
 * Writes each page as finished HTML, so the text is readable before any script runs.
 * With PREVIEW=1 it writes flat files with relative links, which open from any folder.
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const ssr = path.resolve("dist-ssr");
const preview = process.env.PREVIEW === "1";
const { pages, render, site } = await import(path.join(ssr, "entry-server.js"));

const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const template = await readFile(path.join(dist, "index.html"), "utf8");
const assets = await readdir(path.join(dist, "assets"));
const font = (pattern) => {
  const file = assets.find((f) => pattern.test(f));
  if (!file) throw new Error(`Font file not found in dist/assets: ${pattern}`);
  return `<link rel="preload" href="./assets/${file}" as="font" type="font/woff2" crossorigin>`;
};
const text = font(/^schibsted-grotesk-latin-wght-normal.*\.woff2$/);
// The homepage opens with a handwritten heading.
const handwriting = font(/^shantell-sans-latin-500-normal.*\.woff2$/);

for (const page of pages) {
  const head = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}">`,
    page.path === "/" ? handwriting + text : text,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="pt_PT">`,
    `<meta property="og:site_name" content="UXORA">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.description)}">`,
  ];
  if (site.url) {
    head.push(
      `<link rel="canonical" href="${site.url}${page.path}">`,
      `<meta property="og:url" content="${site.url}${page.path}">`,
      `<meta property="og:image" content="${site.url}/og.png">`,
      `<meta name="twitter:card" content="summary_large_image">`,
    );
  }
  if (!site.launched || page.path === "/404.html") head.push(`<meta name="robots" content="noindex">`);

  let html = template.replace("<!--head-->", () => head.join("\n    ")).replace("<!--app-->", () => render(page));
  // Only the homepage needs the script.
  if (page.path !== "/") html = html.replace(/\s*<script type="module"[^>]*><\/script>/, "");

  let file = page.path.endsWith("/") ? `${page.path}index.html` : page.path;
  if (preview) {
    file = page.path === "/" ? "/index.html" : `${page.path.replace(/\/$|\.html$/g, "")}.html`;
    html = html
      .replace(/href="\/#/g, page.path === "/" ? 'href="#' : 'href="index.html#')
      .replace(/href="\/"/g, 'href="index.html"')
      .replace(/href="\/([\w-]+)\/(#[\w-]+)?"/g, 'href="$1.html$2"')
      .replace(/(href|src)="\/(?=\w)/g, '$1="./');
  } else {
    html = html.replace(/(href|src)="\.\//g, '$1="/');
  }
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), html);
}
await rm(ssr, { recursive: true, force: true });
console.log(`Wrote ${pages.length} pages${preview ? " for preview" : ""}.`);
