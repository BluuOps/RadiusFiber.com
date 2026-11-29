// Pre-launch audit: cookies, web storage and third-party requests per page.
// Usage: PORT=4321 node scripts/audit-privacy.mjs
import { chromium } from "playwright-core";
const base = `http://localhost:${process.env.PORT || 4321}`;
const pages = ["/", "/platform", "/platform/radius-aaa", "/contact", "/does-not-exist"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });
const ctx = await browser.newContext();
const external = new Set();
ctx.on("request", (r) => { const u = new URL(r.url()); if (!["localhost", "127.0.0.1"].includes(u.hostname) && u.protocol.startsWith("http")) external.add(u.origin); });
const page = await ctx.newPage();
for (const p of pages) {
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.mouse.wheel(0, 20000); await page.waitForTimeout(400);
  const storage = await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), docCookie: document.cookie }));
  console.log(p, JSON.stringify(storage));
}
console.log("cookies:", JSON.stringify(await ctx.cookies()));
console.log("third-party origins:", [...external].join(", ") || "none");
await browser.close();
