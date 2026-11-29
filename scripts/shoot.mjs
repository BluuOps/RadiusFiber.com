// Screenshots pages from a running preview server using the local Edge install.
// Usage: node scripts/shoot.mjs <outDir> <path>[,<path>...] [widths=1440,390] [fullPage=1]
import { chromium } from "playwright-core";
const [outDir, paths = "/", widths = "1440,390", full = "1"] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" });
for (const w of widths.split(",").map(Number)) {
  const page = await browser.newPage({ viewport: { width: w, height: w > 800 ? 900 : 844 }, deviceScaleFactor: 1 });
  for (const p of paths.split(",")) {
    await page.goto(`http://localhost:${process.env.PORT || 4400}${p}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-visible")));
    await page.waitForTimeout(700);
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    if (scrollW > w) console.log(`OVERFLOW ${p} @${w}: scrollWidth ${scrollW}`);
    const name = `${outDir}/${(p.replace(/\//g, "_") || "_")}-${w}.png`;
    await page.screenshot({ path: name, fullPage: full === "1" });
    console.log(name);
  }
  await page.close();
}
await browser.close();
