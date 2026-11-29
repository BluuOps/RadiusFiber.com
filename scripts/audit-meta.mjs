// Pre-launch audit of built pages: title/description length and uniqueness,
// canonical URL, robots, Open Graph image, internal link targets and image alt text.
// Usage: npm run build && node scripts/audit-meta.mjs
import fs from "node:fs";
import path from "node:path";

const dist = path.resolve(import.meta.dirname, "../dist");
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "render") walk(p); }
    else if (f.endsWith(".html")) files.push(p);
  }
})(dist);

const rel = (f) => "/" + path.relative(dist, f).split(path.sep).join("/");
const routeExists = (href) => {
  const p = href.split(/[?#]/)[0];
  if (p === "/" || p === "") return true;
  const clean = p.replace(/\/$/, "");
  return [clean, `${clean}.html`, `${clean}/index.html`].some((c) => fs.existsSync(path.join(dist, c)));
};

const titles = {}, descs = {};
let problems = 0;
const warn = (msg) => { problems++; console.log("  ! " + msg); };

for (const f of files.sort()) {
  const h = fs.readFileSync(f, "utf8");
  const get = (re) => (h.match(re) || [])[1];
  const t = get(/<title>([^<]*)<\/title>/) ?? "";
  const d = get(/<meta name="description" content="([^"]*)"/) ?? "";
  const canon = get(/<link rel="canonical" href="([^"]*)"/) ?? "";
  const og = get(/<meta property="og:image" content="([^"]*)"/) ?? "";
  const noindex = /name="robots" content="noindex/.test(h);
  console.log(`${rel(f)}  [title ${t.length}, desc ${d.length}${noindex ? ", noindex" : ""}]\n    ${t}\n    ${canon}`);
  (titles[t] ??= []).push(rel(f));
  (descs[d] ??= []).push(rel(f));
  if (t.length > 65) warn(`title longer than 65 chars`);
  if (d.length < 70 || d.length > 160) warn(`description ${d.length} chars (aim 70-160)`);
  if (!canon.startsWith("https://radiusfiber.com")) warn(`canonical not on https://radiusfiber.com`);
  if (!og.startsWith("https://radiusfiber.com/")) warn(`og:image not absolute`);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) warn(`expected exactly one <h1>`);

  for (const [, href] of h.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (href.startsWith("/") && !href.startsWith("//") && !routeExists(href)) warn(`broken internal link ${href}`);
    if (href.startsWith("http://")) warn(`insecure link ${href}`);
  }
  for (const [tag] of h.matchAll(/<img [^>]*>/g)) {
    if (!/\salt="/.test(tag)) warn(`img without alt: ${tag.slice(0, 80)}`);
    if (!/\swidth="/.test(tag) || !/\sheight="/.test(tag)) warn(`img without dimensions: ${tag.slice(0, 80)}`);
  }
  for (const [, src] of h.matchAll(/(?:src|href)="(http:\/\/[^"]+)"/g)) warn(`mixed content ${src}`);
}
for (const [label, map] of [["title", titles], ["description", descs]])
  for (const [v, pages] of Object.entries(map)) if (pages.length > 1) warn(`duplicate ${label} on ${pages.join(", ")}: ${v.slice(0, 60)}`);

console.log(problems ? `\n${problems} issue(s)` : "\nNo issues");
