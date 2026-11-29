// Local stand-in for deploy/nginx/radiusfiber.com.conf, for testing only:
// gzip, clean URLs ($uri, $uri.html), ".html" and trailing "/" -> 301, /render/ -> 404, 404.html with status 404.
// Usage: npm run build && PORT=4420 node scripts/serve-dist.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const dist = path.resolve(import.meta.dirname, "../dist");
const port = Number(process.env.PORT || 4420);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "application/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };
const compressible = /\.(html|css|js|svg|xml|txt|webmanifest)$/;

const fileFor = (p) => {
  for (const c of [p, `${p}.html`, path.join(p, "index.html")]) {
    const f = path.join(dist, c);
    if (f.startsWith(dist) && fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
};

http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let p = decodeURIComponent(url.pathname);
  if (/\.html$/.test(p)) { res.writeHead(301, { Location: p.replace(/(\/index)?\.html$/, "") || "/" }); return res.end(); }
  if (p === "/index") { res.writeHead(301, { Location: "/" }); return res.end(); }
  if (p.length > 1 && p.endsWith("/")) { res.writeHead(301, { Location: p.replace(/\/+$/, "") }); return res.end(); }
  let status = 200;
  let file = p.startsWith("/render/") || p === "/404" ? null : fileFor(p === "/" ? "/index.html" : p);
  if (!file) { status = 404; file = path.join(dist, "404.html"); }
  const ext = path.extname(file);
  const headers = { "Content-Type": types[ext] || "application/octet-stream" };
  headers["Cache-Control"] = p.startsWith("/_astro/") ? "public, max-age=31536000, immutable" : ext === ".html" ? "no-cache" : "public, max-age=604800";
  let body = fs.readFileSync(file);
  if (compressible.test(file) && /gzip/.test(req.headers["accept-encoding"] || "")) { body = zlib.gzipSync(body, { level: 6 }); headers["Content-Encoding"] = "gzip"; headers["Vary"] = "Accept-Encoding"; }
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}).listen(port, () => console.log(`dist served at http://localhost:${port}`));
