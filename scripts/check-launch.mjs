/** Run after a build. Fails while the site is not ready for its final address. */
import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const problems = [];
const files = (await readdir("dist", { recursive: true })).filter((f) => f.endsWith(".html") && !f.startsWith("admin"));
for (const file of files) {
  const html = await readFile(path.join("dist", file), "utf8");
  if (html.includes("data-incomplete")) problems.push(`${file}: the email address is missing`);
  if (html.includes('id="contacto"') && !html.includes("contact-form")) problems.push(`${file}: the contact form is not connected`);
  if (file !== "404.html" && html.includes('content="noindex"')) problems.push(`${file}: hidden from search engines`);
  if (!html.includes('rel="canonical" href="https://uxora.pt/')) problems.push(`${file}: final address not set`);
  for (const [, pdf] of html.matchAll(/href="(\/[^"]+\.pdf)"/g)) {
    await access(path.join("dist", pdf)).catch(() => problems.push(`${file}: ${pdf} is missing`));
  }
}

if (problems.length) {
  console.error(`Not ready to launch:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Ready to launch.");
