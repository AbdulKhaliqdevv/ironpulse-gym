// Runs after `vite build` and `vite build --ssr`: renders the first screen to HTML and puts it into dist/index.html.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const htmlPath = path.join(root, "dist/index.html");
const serverDir = path.join(root, "dist-server");
const entry = fs.readdirSync(serverDir).find((f) => f.startsWith("entry-server") && f.endsWith(".js"));
const { render } = await import(pathToFileURL(path.join(serverDir, entry)).href);

const markup = render();
const html = fs.readFileSync(htmlPath, "utf8");
// the placeholder in index.html: <div id="root"> ... </div> followed by the <noscript> style block
const re = /<div id="root">[\s\S]*?<\/div>\s*(?=<noscript>)/;
if (!re.test(html)) throw new Error("prerender: root placeholder not found in dist/index.html");
fs.writeFileSync(htmlPath, html.replace(re, () => `<div id="root" data-prerendered>${markup}</div>\n    `));
fs.rmSync(serverDir, { recursive: true, force: true });
console.log(`prerendered ${markup.length} bytes of HTML into dist/index.html`);
