// Lab performance check (not real-user data): LCP, CLS, requests and transferred
// bytes per page under simulated slow 4G and 4x CPU slowdown, plus oversized images.
// Usage: npm run build && npx astro preview, then PORT=4321 node scripts/audit-perf.mjs
import { chromium } from "playwright-core";

const base = `http://localhost:${process.env.PORT || 4321}`;
const pages = ["/", "/platform", "/platform/infrastructure", "/contact"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });

for (const [label, vp] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 900 }]]) {
  for (const p of pages) {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    let bytes = 0, requests = 0;
    cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; requests++; });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0; window.__lcpEl = "";
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__lcp = e.startTime; const el = e.element; window.__lcpEl = el ? el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "") + " \"" + (el.textContent || "").trim().slice(0, 24) + "\"" : "?"; } }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(base + p, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => {
            const oversized = [...document.images].filter((i) => i.complete && i.naturalWidth && !i.src.endsWith(".svg"))
        .filter((i) => i.naturalWidth > i.clientWidth * devicePixelRatio * 2.2 && i.clientWidth > 0)
        .map((i) => `${i.src.split("/").pop()} ${i.naturalWidth}px shown at ${i.clientWidth}px`);
      return { lcp: Math.round(window.__lcp), cls: window.__cls.toFixed(3), lcpEl: window.__lcpEl, oversized };
    });
    console.log(`${label.padEnd(8)} ${p.padEnd(26)} LCP ${String(m.lcp).padStart(5)}ms (${m.lcpEl})  CLS ${m.cls}  ${requests} req  ${(bytes / 1024).toFixed(0)} KB`);
    m.oversized.forEach((o) => console.log(`   oversized image: ${o}`));
    await ctx.close();
  }
}
await browser.close();
