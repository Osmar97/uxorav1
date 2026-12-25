/** Puts the files of the admin page in one, which its Worker carries inside. Nothing of it can be reached without the sign-in. */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const files = {};
const add = async (address, file) => {
  const type = types[path.extname(file)];
  if (type) files[address] = { type, body: (await readFile(file)).toString("base64") };
};
await add("/", "dist-admin/admin.html");
await add("/favicon.svg", "public/favicon.svg");
for (const file of await readdir("dist-admin/assets")) await add(`/assets/${file}`, `dist-admin/assets/${file}`);
await mkdir("dist-worker", { recursive: true });
await writeFile("dist-worker/admin.json", JSON.stringify(files));
console.log(`Packed ${Object.keys(files).length} files of the admin page.`);
